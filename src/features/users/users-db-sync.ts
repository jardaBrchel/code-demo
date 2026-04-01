import { db } from "../../db/db";
import { SyncTaskFn } from "../../db/db-sync/db-sync-types";
import { pullInBatches, pushInBatches } from "../../db/db-sync/db-sync-utils";
import { fetchApiGet, fetchApiPost } from "../../server/api";
import { getCurrentUser } from "./users-db-queries";
import { UserModel, userSchema } from "./users-db-schemas";

export const pushCurrentUser: SyncTaskFn = async () =>
    pushInBatches({
        table: db.users,
        getItemId: (item) => item.id,
        pushBatch: async (batch) => {
            const currentUser = await getCurrentUser();

            const itemToPush = batch.find(
                (item) => item.id === currentUser?.id
            );

            if (!itemToPush) {
                return {
                    accepted: [],
                    rejected: []
                };
            }

            const response = await fetchApiPost("/users/push-current", {
                body: JSON.stringify(itemToPush)
            });

            return {
                accepted: response.accepted || [],
                rejected: response.rejected || []
            };
        }
    });

export const pullCurrentUser: SyncTaskFn = async ({ force = false }) =>
    pullInBatches({
        table: db.users,
        getItemId: (item) => item.id,
        getItemUpdatedAt: (item) => item.updatedAt,
        pullBatch: async ({ since }) => {
            const getResult = (item: UserModel | null) => {
                return {
                    items: item ? [item] : [],
                    hasMore: false
                };
            };

            const response = await fetchApiGet("/users/pull-current", {
                queryParams: {
                    since: force ? undefined : since
                }
            });

            const parsedResponse = userSchema
                .omit({
                    syncStatus: true
                })
                .safeParse(response);

            if (!parsedResponse.success) {
                return getResult(null);
            }

            const currentUser = await getCurrentUser();

            if (parsedResponse.data.id !== currentUser?.id) {
                return getResult(null);
            }

            return getResult(parsedResponse.data as UserModel);
        }
    });
