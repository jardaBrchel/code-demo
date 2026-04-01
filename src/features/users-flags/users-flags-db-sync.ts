import { db } from "../../db/db";
import { SyncTaskFn } from "../../db/db-sync/db-sync-types";
import { pullInBatches, pushInBatches } from "../../db/db-sync/db-sync-utils";
import {
    fetchApiGet,
    fetchApiPost,
    getPaginatedResponse
} from "../../server/api";
import { parseItemFactory } from "../common/utils/parseItemFactory";
import { UserFlagModel, userFlagSchema } from "./users-flags-db-schemas";

export const pushUsersFlags: SyncTaskFn = async () =>
    pushInBatches({
        table: db.usersFlags,
        getItemId: (item) => item.id,
        pushBatch: async (batch) => {
            const response = await fetchApiPost("/users-flags/push", {
                body: JSON.stringify({ items: batch })
            });

            return {
                accepted: response.accepted || [],
                rejected: response.rejected || []
            };
        }
    });

export const pullUsersFlags: SyncTaskFn = async ({ force = false }) =>
    pullInBatches({
        table: db.usersFlags,
        getItemId: (item) => item.id,
        getItemUpdatedAt: (item) => item.updatedAt,
        pullBatch: async ({ offset, limit, since }) => {
            const response = await fetchApiGet("/users-flags/pull", {
                queryParams: {
                    since: force ? undefined : since,
                    offset,
                    limit
                }
            });

            const { items, hasMore } = getPaginatedResponse(response);

            return {
                items: items
                    .map(parseItemFactory(userFlagSchema))
                    .filter(Boolean) as UserFlagModel[],
                hasMore
            };
        }
    });
