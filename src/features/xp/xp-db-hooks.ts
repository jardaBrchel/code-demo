import { useEffect } from "react";
import { useAuthId } from "../../db/db-hooks";
import { useLoadingLiveQuery } from "../../db/db-cache/useLoadingLiveQuery";
import { forceSyncDb } from "../../db/db-sync/db-sync";
import { SyncTaskKey } from "../../db/db-sync/db-sync-types";
import { getXpSummaryByUserId } from "./xp-db-queries";
import type { XpSummaryDbModel } from "./xp-db-schemas";
import type { XpSummary } from "./xp-api";

export type UseXpSummaryOptions = {
    refresh?: boolean;
};

export type UseXpSummaryResult = {
    data: XpSummary | null;
    isLoading: boolean;
};

function mapDbToSummary(row: XpSummaryDbModel | null): XpSummary | null {
    if (!row) return null;
    return {
        level: row.level,
        totalXp: row.totalXp,
        nextLevelXp: row.nextLevelXp
    };
}

export function useXpSummary(
    options: UseXpSummaryOptions = {}
): UseXpSummaryResult {
    const { refresh = false } = options;
    const { authId } = useAuthId();

    const { data: raw, isLoading } =
        useLoadingLiveQuery<XpSummaryDbModel | null>(async () => {
            if (!authId) return null;
            const row = await getXpSummaryByUserId(authId);
            return row ?? null;
        }, [authId]);

    useEffect(() => {
        if (!refresh || !authId) return;
        forceSyncDb({ taskKeys: [SyncTaskKey.SYNC_XP_SUMMARY] });
    }, [refresh, authId]);

    return {
        data: mapDbToSummary(raw ?? null),
        isLoading
    };
}
