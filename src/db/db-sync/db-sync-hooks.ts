import { useEffect } from "react";
import { useUpdatingRef } from "../../hooks/useUpdatingRef";
import { useCachedLiveQuery } from "../db-cache/useCachedLiveQuery";
import { initWorker, terminateWorker } from "./db-sync";
import { tableInfoFactory } from "./db-sync-utils";

export type SyncStatus = {
    status: number;
    statusText: string;
    url?: string;
};

type UseDbSyncProps = {
    isEnabled?: boolean;
    onStarted?: () => void;
    onFinished?: () => void;
};

export const useDbSync = ({
    isEnabled = true,
    onStarted,
    onFinished
}: UseDbSyncProps = {}) => {
    const onStartedRef = useUpdatingRef(onStarted);
    const onFinishedRef = useUpdatingRef(onFinished);

    useEffect(() => {
        if (!isEnabled) {
            return;
        }

        initWorker({
            onStarted: onStartedRef.current,
            onFinished: onFinishedRef.current
        });

        return () => {
            terminateWorker();
        };
    }, [isEnabled, onFinishedRef, onStartedRef]);
};

/**
 * This hook is used to get the last pull at for a given table
 * @param tableId - The id of the table to get the last pull at for
 * @returns The last pull at for the given table
 */
export const useLastPullAt = (tableId: string) => {
    const tableInfo = tableInfoFactory(tableId);
    const lastPullAt = useCachedLiveQuery(
        () => tableInfo.getLastPullAt(),
        ["useLastPullAt", tableId],
        "LOADING"
    );

    return {
        lastPullAt: lastPullAt === "LOADING" ? undefined : lastPullAt,
        isReady: lastPullAt !== "LOADING"
    };
};
