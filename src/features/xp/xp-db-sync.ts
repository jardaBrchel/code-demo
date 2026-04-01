import { getAuthId } from "../../db/db-queries";
import { SyncTaskFn } from "../../db/db-sync/db-sync-types";
import { getXpSummary } from "./xp-api";
import { upsertXpSummary } from "./xp-db-queries";

export const pullXpSummary: SyncTaskFn = async () => {
    const userId = await getAuthId();
    if (!userId) return;

    const summary = await getXpSummary();
    const now = new Date().toISOString();

    await upsertXpSummary({
        id: userId,
        level: summary.level,
        totalXp: summary.totalXp,
        nextLevelXp: summary.nextLevelXp,
        updatedAt: now
    });
};
