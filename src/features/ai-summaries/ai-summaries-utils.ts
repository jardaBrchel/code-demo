import { db } from "../../db/db";
import { ERROR_CODE } from "../events/events-types";
import { trackError } from "../events/events-utils";
import {
    AiSummaryModel,
    aiSummaryModelSchema
} from "./ai-summaries-db-schemas";

export const parseAiSummary = (item: unknown) => {
    const parseResult = aiSummaryModelSchema
        .omit({
            syncStatus: true
        })
        .safeParse(item);

    if (!parseResult.success) {
        trackError({
            code: ERROR_CODE.AI_SUMMARY_PARSE_FAILED,
            payload: {
                error: parseResult.error.issues,
                item
            }
        });

        return null;
    }

    return parseResult.data;
};

export const removeOldAiSummaries = async () => {
    // After pulling, keep only the latest summary per type per user
    // This ensures we don't store historical data on the client
    const summaries = await db.aiSummaries.toArray();
    const latestByTypeAndUser = new Map<string, AiSummaryModel>();

    summaries.forEach((summary) => {
        const key = `${summary.userId}-${summary.type}`;
        const existing = latestByTypeAndUser.get(key);

        if (
            !existing ||
            new Date(summary.updatedAt) > new Date(existing.updatedAt)
        ) {
            latestByTypeAndUser.set(key, summary);
        }
    });

    // Delete all summaries that are not the latest for each type/user combination
    const summariesToDelete = summaries.filter(
        (summary) =>
            latestByTypeAndUser.get(`${summary.userId}-${summary.type}`)?.id !==
            summary.id
    );

    if (summariesToDelete.length > 0) {
        await db.aiSummaries.bulkDelete(summariesToDelete.map((s) => s.id));
    }
};

/**
 * Checks if an AI summary is "new" (unread or updated since last read)
 * @param summary - The AI summary model or null
 * @param readAt - The timestamp when the summary was last read, or null if never read
 * @returns true if the summary is new (never read OR updated since last read)
 */
export const isNewSummary = (
    summary: AiSummaryModel | null,
    readAt: Date | undefined
): boolean => {
    if (!summary) {
        return false;
    }

    // If never read, it's new
    if (!readAt) {
        return true;
    }

    try {
        // If summary was updated after last read, it's new
        return new Date(summary.updatedAt) > new Date(readAt);
    } catch {
        return false;
    }
};
