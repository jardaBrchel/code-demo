export type SyncTaskFnProps = {
    force?: boolean;
};

export type SyncTaskFn = (props: SyncTaskFnProps) => Promise<void>;

export type SyncTask = {
    key: string;
    fn: SyncTaskFn;
};

export enum SyncTaskKey {
    SYNC_AI_SUMMARIES = "syncAiSummaries",
    SYNC_BIOMARKERS = "syncBiomarkers",
    SYNC_CURRENT_USER = "syncCurrentUser",
    SYNC_USERS_FLAGS = "syncUsersFlags",
    SYNC_BIOMARKER_RECORDS = "syncBiomarkerRecords",
    SYNC_INTERVENTIONS = "syncInterventions",
    SYNC_INTERVENTION_PLANS = "syncInterventionPlans",
    SYNC_INTERVENTION_ACTIVITIES = "syncInterventionActivities",
    SYNC_INTERVENTION_NOTIFICATIONS = "syncInterventionNotifications",
    SYNC_DISCLAIMERS = "syncDisclaimers",
    SYNC_DISCLAIMER_ACCEPTANCES = "syncDisclaimerAcceptances",
    SYNC_XP_SUMMARY = "syncXpSummary"
}
