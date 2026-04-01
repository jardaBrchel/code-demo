import { db } from "../../db/db";
import { SyncTaskFn } from "../../db/db-sync/db-sync-types";
import { pullInBatches, pushInBatches } from "../../db/db-sync/db-sync-utils";
import {
    fetchApiGet,
    fetchApiPost,
    getPaginatedResponse
} from "../../server/api";
import { parseItemFactory } from "../common/utils/parseItemFactory";
import {
    DisclaimerModel,
    DisclaimerAcceptanceModel,
    disclaimerSchema,
    disclaimerAcceptanceSchema
} from "./disclaimers-db-schemas";

/**
 * Pull disclaimers from the server
 */
export const pullDisclaimers: SyncTaskFn = async ({ force = false }) =>
    pullInBatches({
        table: db.disclaimers,
        getItemId: (item) => item.id,
        getItemUpdatedAt: (item) => item.updatedAt,
        pullBatch: async ({ offset, limit, since }) => {
            const response = await fetchApiGet("/disclaimers/pull", {
                queryParams: {
                    since: force ? undefined : since,
                    offset,
                    limit
                }
            });

            const { items, hasMore } = getPaginatedResponse(response);

            return {
                items: items
                    .map(parseItemFactory(disclaimerSchema))
                    .filter(Boolean) as DisclaimerModel[],
                hasMore
            };
        }
    });

/**
 * Push disclaimer acceptances to the server
 */
export const pushDisclaimerAcceptances: SyncTaskFn = async () =>
    pushInBatches({
        table: db.disclaimerAcceptances,
        getItemId: (item) => item.id,
        pushBatch: async (batch) => {
            const response = await fetchApiPost(
                "/disclaimers/acceptances/push",
                {
                    body: JSON.stringify({ items: batch })
                }
            );
            return {
                accepted: response.accepted || [],
                rejected: response.rejected || []
            };
        }
    });

/**
 * Pull disclaimer acceptances from the server
 */
export const pullDisclaimerAcceptances: SyncTaskFn = async ({
    force = false
}) =>
    pullInBatches({
        table: db.disclaimerAcceptances,
        getItemId: (item) => item.id,
        getItemUpdatedAt: (item) => item.updatedAt,
        pullBatch: async ({ offset, limit, since }) => {
            const response = await fetchApiGet(
                "/disclaimers/acceptances/pull",
                {
                    queryParams: {
                        since: force ? undefined : since,
                        offset,
                        limit
                    }
                }
            );

            const { items, hasMore } = getPaginatedResponse(response);

            return {
                items: items
                    .map(parseItemFactory(disclaimerAcceptanceSchema))
                    .filter(Boolean) as DisclaimerAcceptanceModel[],
                hasMore
            };
        }
    });
