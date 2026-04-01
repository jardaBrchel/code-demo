/**
 * Health Sync Database Queries
 * Local DB state management for health sync
 */

import { db } from "../../db/db";
import { HealthPlatform } from "./health-sync-types";

/**
 * Get the last health sync timestamp for a platform
 */
export const getLastHealthSyncTimestamp = async (
    platform: HealthPlatform
): Promise<Date | null> => {
    const key = `last_health_sync_${platform}`;

    const ctx = await db.__ctx.get(key);

    if (!ctx || !ctx.value) {
        return null;
    }

    try {
        const timestamp = ctx.value as string;
        return new Date(timestamp);
    } catch {
        return null;
    }
};

/**
 * Set the last health sync timestamp for a platform
 */
export const setLastHealthSyncTimestamp = async (
    platform: HealthPlatform,
    timestamp: Date
): Promise<void> => {
    const key = `last_health_sync_${platform}`;

    await db.__ctx.put({
        id: key,
        value: timestamp.toISOString()
    });
};

/**
 * Clear the last health sync timestamp for a platform
 */
export const clearLastHealthSyncTimestamp = async (
    platform: HealthPlatform
): Promise<void> => {
    const key = `last_health_sync_${platform}`;
    await db.__ctx.delete(key);
};
