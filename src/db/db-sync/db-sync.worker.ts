/// <reference lib="webworker" />
import { pullAiSummaries } from "../../features/ai-summaries/ai-summaries-db-sync";
import { getValidAuthToken } from "../../features/auth/auth-utils";
import {
    pullBiomarkerRecords,
    pullBiomarkers,
    pushBiomarkerRecords
} from "../../features/biomarkers/biomarkers-db-sync";
import {
    pullDisclaimerAcceptances,
    pullDisclaimers,
    pushDisclaimerAcceptances
} from "../../features/disclaimers/disclaimers-db-sync";
import {
    pullInterventions,
    pullInterventionsActivities,
    pullInterventionsNotifications,
    pullInterventionsPlans,
    pushInterventionsActivities,
    pushInterventionsNotifications,
    pushInterventionsPlans
} from "../../features/interventions/interventions-db-sync";
import {
    pullUsersFlags,
    pushUsersFlags
} from "../../features/users-flags/users-flags-db-sync";
import { pullXpSummary } from "../../features/xp/xp-db-sync";
import {
    pullCurrentUser,
    pushCurrentUser
} from "../../features/users/users-db-sync";
import { getPremium, setAuthToken } from "../db-queries";
import { SyncTask, SyncTaskFn, SyncTaskKey } from "./db-sync-types";
import { synchronize } from "./db-sync-utils";

declare const self: DedicatedWorkerGlobalScope;

const INTERVAL_MS = 60 * 1000; // 1 minute in milliseconds
let interval: ReturnType<typeof setInterval> | undefined;

// base tasks are performed even when user has no account yet
const GUEST_TASKS: SyncTask[] = [
    { key: SyncTaskKey.SYNC_BIOMARKERS, fn: (props) => pullBiomarkers(props) },
    {
        key: SyncTaskKey.SYNC_INTERVENTIONS,
        fn: (props) => pullInterventions(props)
    },
    {
        key: SyncTaskKey.SYNC_DISCLAIMERS,
        fn: (props) => pullDisclaimers(props)
    }
    // pullMembershipProducts
];

// users tasks are perfomed only when user has already active account
const USER_TASKS: SyncTask[] = [
    {
        key: SyncTaskKey.SYNC_AI_SUMMARIES,
        fn: (props) => pullAiSummaries(props)
    },
    {
        key: SyncTaskKey.SYNC_CURRENT_USER,
        fn: (props) =>
            pullCurrentUser(props).finally(() => pushCurrentUser(props))
    },
    {
        key: SyncTaskKey.SYNC_USERS_FLAGS,
        fn: (props) =>
            pullUsersFlags(props).finally(() => pushUsersFlags(props))
    },
    {
        key: SyncTaskKey.SYNC_BIOMARKER_RECORDS,
        // Push first so the server can persist records and compute durability (and
        // any other derived rows) before we pull; pull-then-push would leave new
        // server-side records unseen until the next interval sync.
        fn: (props) =>
            pullBiomarkerRecords(props).finally(() =>
                pushBiomarkerRecords(props)
            )
    },
    {
        key: SyncTaskKey.SYNC_INTERVENTION_PLANS,
        fn: (props) =>
            pullInterventionsPlans(props).finally(() =>
                pushInterventionsPlans(props)
            )
    },
    {
        key: SyncTaskKey.SYNC_INTERVENTION_ACTIVITIES,
        fn: (props) =>
            pullInterventionsActivities(props).finally(() =>
                pushInterventionsActivities(props)
            )
    },
    {
        key: SyncTaskKey.SYNC_INTERVENTION_NOTIFICATIONS,
        fn: (props) =>
            pullInterventionsNotifications(props).finally(() =>
                pushInterventionsNotifications(props)
            )
    },
    {
        key: SyncTaskKey.SYNC_DISCLAIMER_ACCEPTANCES,
        fn: (props) =>
            pullDisclaimerAcceptances(props).finally(() =>
                pushDisclaimerAcceptances(props)
            )
    },
    {
        key: SyncTaskKey.SYNC_XP_SUMMARY,
        fn: (props) => pullXpSummary(props)
    }
];

// premium tasks are prerformed only when user has active subscription
const PREMIUM_USER_TASKS: SyncTask[] = [
    // somePremiumMethod,
];

type PostSyncEvent = {
    when: SyncTaskKey[];
    notWhen: SyncTaskKey[];
    run: SyncTaskFn;
};

const POST_SYNC_EVENTS: PostSyncEvent[] = [
    {
        // pull xp summary after any biomarker record or intervention activity
        when: [
            SyncTaskKey.SYNC_BIOMARKER_RECORDS,
            SyncTaskKey.SYNC_INTERVENTION_ACTIVITIES
        ],
        // don't pull xp summary if it's already been pulled
        notWhen: [SyncTaskKey.SYNC_XP_SUMMARY],
        run: (props) => pullXpSummary(props)
    }
];

const determineForceFlag = (
    type: "start" | "interval" | "force" | "sync",
    taskKey: string
) => {
    // we need to force sync critical data even on start
    if (
        taskKey === SyncTaskKey.SYNC_CURRENT_USER ||
        taskKey === SyncTaskKey.SYNC_BIOMARKERS ||
        taskKey === SyncTaskKey.SYNC_INTERVENTIONS ||
        taskKey === SyncTaskKey.SYNC_DISCLAIMERS
    ) {
        return type === "force" || type === "start";
    }

    return type === "force";
};

type InvokeProps = {
    type: "start" | "interval" | "force" | "sync";
    taskKeys?: string[];
};

let inProgress = false;

async function invoke({ type, taskKeys }: InvokeProps) {
    if (inProgress) {
        return;
    }

    inProgress = true;
    self.postMessage({ type: "started" });

    try {
        const tasks = [...GUEST_TASKS];

        const authToken = await getValidAuthToken();

        if (authToken) {
            setAuthToken(authToken);
        }

        if (authToken && authToken.idToken) {
            tasks.push(...USER_TASKS);

            const premium = await getPremium();

            if (premium) {
                tasks.push(...PREMIUM_USER_TASKS);
            }
        }

        const currentTasks = tasks.filter(
            (task) => !taskKeys || taskKeys.includes(task.key)
        );

        await synchronize({
            tasks: currentTasks.map(
                (task) => () =>
                    task.fn({
                        force: determineForceFlag(type, task.key)
                    })
            )
        });

        const executedTasksKeys = new Set<string>(
            currentTasks.map((task) => task.key)
        );

        for (const event of POST_SYNC_EVENTS) {
            if (
                event.when.some((key) => executedTasksKeys.has(key)) &&
                !event.notWhen.some((key) => executedTasksKeys.has(key))
            ) {
                await event.run({ force: type === "force" });
            }
        }
    } catch (error: unknown) {
        self.postMessage({
            type: "error",
            error:
                error instanceof Error
                    ? error.message
                    : "Unknown error occurred"
        });
    } finally {
        self.postMessage({ type: "finished" });
        inProgress = false;
    }
}

self.onmessage = (event) => {
    switch (event.data.type) {
        case "start-interval-sync":
            if (interval) {
                clearInterval(interval);
            }
            interval = setInterval(
                () => invoke({ type: "interval" }),
                INTERVAL_MS
            );
            invoke({ type: "start" }); // initial sync
            break;
        case "stop-interval-sync":
            if (interval) {
                clearInterval(interval);
                interval = undefined;
            }
            break;
        case "force-sync":
            invoke({ type: "force", taskKeys: event.data.taskKeys });
            break;
        case "sync":
            invoke({ type: "sync", taskKeys: event.data.taskKeys });
            break;
    }
};

// Make this file a module
export {};
