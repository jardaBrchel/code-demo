import { SyncTaskKey } from "./db-sync-types";

type Listener = () => void;

let worker: Worker | null = null;

let onStartedListeners: Listener[] = [];
let onFinishedListeners: Listener[] = [];

type InitWorkerProps = {
    onStarted?: Listener;
    onFinished?: Listener;
};

export const initWorker = ({ onStarted, onFinished }: InitWorkerProps = {}) => {
    if (worker) {
        return;
    }

    // Create worker
    worker = new Worker(new URL("./db-sync.worker.ts", import.meta.url));

    // @ts-expect-error -- window.worker is a global variable
    window.worker = worker;

    worker?.postMessage({
        type: "start-interval-sync",
        interval: 1 * 60 * 1000 // 1 minute
    });

    worker?.addEventListener("message", (event) => {
        const onFinishedInternal = () => {
            onFinished?.();

            // we need to copy and clear the listeners before calling them to avoid infinite loops
            const onFinishedListenersCopy = [...onFinishedListeners];
            onFinishedListeners = [];

            onFinishedListenersCopy.forEach((listener) => listener());
        };

        const onStartedInternal = () => {
            onStarted?.();

            // we need to copy and clear the listeners before calling them to avoid infinite loops
            const onStartedListenersCopy = [...onStartedListeners];
            onStartedListeners = [];

            onStartedListenersCopy.forEach((listener) => listener());
        };

        switch (event.data.type) {
            case "started":
                onStartedInternal();
                break;
            case "finished":
                onFinishedInternal();
                // one time listeners
                break;
        }
    });
};

export const terminateWorker = () => {
    if (worker) {
        worker.postMessage({ type: "stop-interval-sync" });
        worker.terminate();
        worker = null;
    }
};

type SyncDbProps = {
    taskKeys?: SyncTaskKey[];
    onStarted?: () => void;
    onFinished?: () => void;
    force?: boolean;
};

/**
 * Force a sync of the database ignoring the last sync at time
 * @param taskKeys - The keys of the tasks to sync
 */
export const forceSyncDb = ({
    taskKeys,
    onStarted,
    onFinished
}: Omit<SyncDbProps, "force"> = {}) => {
    syncDb({ taskKeys, onStarted, onFinished, force: true });
};

/**
 * Sync the database using the last sync at time
 * @param taskKeys - The keys of the tasks to sync
 */
export const syncDb = ({
    taskKeys,
    onStarted,
    onFinished,
    force = false
}: SyncDbProps = {}) => {
    if (!worker) {
        return;
    }

    if (onStarted) {
        onStartedListeners.push(onStarted);
    }

    if (onFinished) {
        onFinishedListeners.push(onFinished);
    }

    worker.postMessage({ type: force ? "force-sync" : "sync", taskKeys });
};
