import { db } from "../../db/db";
import { SyncTaskFn } from "../../db/db-sync/db-sync-types";
import { pullInBatches, pushInBatches } from "../../db/db-sync/db-sync-utils";
import {
    fetchApiGet,
    fetchApiPost,
    getPaginatedResponse
} from "../../server/api";
import {
    InterventionActivityModel,
    InterventionModel,
    InterventionNotificationModel,
    InterventionPlanModel
} from "./interventions-db-schemas";
import {
    parseIntervention,
    parseInterventionActivity,
    parseInterventionNotification,
    parseInterventionPlan
} from "./interventions-utils";

/**
 * Pull interventions from the server
 */
export const pullInterventions: SyncTaskFn = async ({ force = false }) =>
    pullInBatches({
        table: db.interventions,
        getItemId: (item) => item.id,
        getItemUpdatedAt: (item) => item.updatedAt,
        pullBatch: async ({ offset, limit, since }) => {
            const response = await fetchApiGet("/interventions/pull", {
                queryParams: {
                    since: force ? undefined : since,
                    offset,
                    limit
                }
            });

            const { items, hasMore } = getPaginatedResponse(response);

            return {
                items: items
                    .map(parseIntervention)
                    .filter(Boolean) as InterventionModel[],
                hasMore
            };
        }
    });

export const pullInterventionsPlans: SyncTaskFn = async ({ force = false }) =>
    pullInBatches({
        table: db.interventionPlans,
        getItemId: (item) => item.id,
        getItemUpdatedAt: (item) => item.updatedAt,
        pullBatch: async ({ offset, limit, since }) => {
            const response = await fetchApiGet("/interventions/plans/pull", {
                queryParams: {
                    since: force ? undefined : since,
                    offset,
                    limit
                }
            });

            const { items, hasMore } = getPaginatedResponse(response);

            return {
                items: items
                    .map(parseInterventionPlan)
                    .filter(Boolean) as InterventionPlanModel[],
                hasMore
            };
        }
    });

export const pushInterventionsPlans: SyncTaskFn = async () =>
    pushInBatches({
        table: db.interventionPlans,
        getItemId: (item) => item.id,
        pushBatch: async (batch) => {
            const response = await fetchApiPost("/interventions/plans/push", {
                body: JSON.stringify({ items: batch })
            });

            return {
                accepted: response.accepted || [],
                rejected: response.rejected || []
            };
        }
    });

export const pullInterventionsActivities: SyncTaskFn = async ({
    force = false
}) =>
    pullInBatches({
        table: db.interventionActivities,
        getItemId: (item) => item.id,
        getItemUpdatedAt: (item) => item.updatedAt,
        pullBatch: async ({ offset, limit, since }) => {
            const response = await fetchApiGet(
                "/interventions/activities/pull",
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
                    .map(parseInterventionActivity)
                    .filter(Boolean) as InterventionActivityModel[],
                hasMore
            };
        }
    });

export const pushInterventionsActivities: SyncTaskFn = async () =>
    pushInBatches({
        table: db.interventionActivities,
        getItemId: (item) => item.id,
        pushBatch: async (batch) => {
            const response = await fetchApiPost(
                "/interventions/activities/push",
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

export const pullInterventionsNotifications: SyncTaskFn = async ({
    force = false
}) =>
    pullInBatches({
        table: db.interventionNotifications,
        getItemId: (item) => item.id,
        getItemUpdatedAt: (item) => item.updatedAt,
        pullBatch: async ({ offset, limit, since }) => {
            const response = await fetchApiGet(
                "/interventions/notifications/pull",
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
                    .map(parseInterventionNotification)
                    .filter(Boolean) as InterventionNotificationModel[],
                hasMore
            };
        }
    });

export const pushInterventionsNotifications: SyncTaskFn = async () =>
    pushInBatches({
        table: db.interventionNotifications,
        getItemId: (item) => item.id,
        pushBatch: async (batch) => {
            const response = await fetchApiPost(
                "/interventions/notifications/push",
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
