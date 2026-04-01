import { db } from "../../db/db";
import { forceSyncDb } from "../../db/db-sync/db-sync";
import { SyncTaskFn, SyncTaskKey } from "../../db/db-sync/db-sync-types";
import { pullInBatches } from "../../db/db-sync/db-sync-utils";
import {
    fetchApiGet,
    fetchApiPost,
    getPaginatedResponse
} from "../../server/api";
import { ERROR_CODE } from "../events/events-types";
import { trackError } from "../events/events-utils";
import { AiSummaryModel, SummaryType } from "./ai-summaries-db-schemas";
import { parseAiSummary, removeOldAiSummaries } from "./ai-summaries-utils";

export const pullAiSummaries: SyncTaskFn = async ({ force = false }) => {
    await pullInBatches({
        table: db.aiSummaries,
        getItemId: (item) => item.id,
        getItemUpdatedAt: (item) => item.updatedAt,
        pullBatch: async ({ offset, limit, since }) => {
            const response = await fetchApiGet("/ai-summaries/pull", {
                queryParams: {
                    since: force ? undefined : since,
                    offset,
                    limit
                }
            });

            const { items, hasMore } = getPaginatedResponse(response);

            return {
                items: items
                    .map(parseAiSummary)
                    .filter(Boolean) as AiSummaryModel[],
                hasMore
            };
        },
        batchSize: 50
    });

    await removeOldAiSummaries();
};

/**
 * Refresh a specific AI summary type by calling the server endpoint
 * and updating the local database
 */
export const refreshAiSummaryByType = async (
    summaryType: SummaryType
): Promise<void> => {
    try {
        forceSyncDb({
            taskKeys: [
                SyncTaskKey.SYNC_BIOMARKER_RECORDS,
                SyncTaskKey.SYNC_INTERVENTION_ACTIVITIES
            ],
            onFinished: async () => {
                // Call server endpoint to refresh the specific summary type
                try {
                    const response = await fetchApiPost(
                        "/ai-summaries/refresh",
                        {
                            body: JSON.stringify({ type: summaryType })
                        }
                    );

                    if (response.success) {
                        forceSyncDb({
                            taskKeys: [SyncTaskKey.SYNC_AI_SUMMARIES]
                        });
                    }
                } catch (err) {
                    trackError({
                        code: ERROR_CODE.AI_SUMMARY_REFRESH_FAILED,
                        payload: err
                    });
                }
            }
        });
    } catch (error) {
        trackError({
            code: ERROR_CODE.AI_SUMMARY_REFRESH_FAILED,
            payload: error
        });
    }
};
