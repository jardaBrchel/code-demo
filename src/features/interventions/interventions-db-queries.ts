import { v4 as uuidv4 } from "uuid";
import { z } from "zod";
import { db } from "../../db/db";
import { syncStatusSchema } from "../../db/db-schemas";
import { query } from "../../db/db-utils";
import { getISOString } from "../../utils/date";
import {
    createInterventionActivityInputSchema,
    createInterventionNotificationInputSchema,
    createInterventionPlanInputSchema,
    InterventionActivityModel,
    interventionActivitySchema,
    InterventionModel,
    interventionNotificationSchema,
    interventionPlanSchema,
    interventionSchema,
    SubscribedInterventionModel,
    subscribedInterventionSchema,
    updateInterventionNotificationInputSchema,
    updateInterventionPlanInputSchema
} from "./interventions-db-schemas";
import { InterventionPlanStatus } from "./interventions-types";

export const getInterventionById = query({
    inputSchema: z.string(),
    outputSchema: interventionSchema,
    handler: async ({ input: id }) => db.interventions.get(id)
});

export const getAllInterventions = query({
    inputSchema: z.void(),
    outputSchema: z.array(interventionSchema),
    handler: async () => {
        const interventions = await db.interventions
            .filter((intervention) => intervention.isActive)
            .toArray();

        return interventions || [];
    }
});

export const getInterventionsByCategory = query({
    inputSchema: z.string(),
    outputSchema: z.array(interventionSchema),
    handler: async ({ input: category }) => {
        const interventions = await db.interventions
            .filter(
                (intervention) =>
                    intervention.category === category && intervention.isActive
            )
            .toArray();

        return interventions || [];
    }
});

export const getInterventionsByIds = query({
    inputSchema: z.array(z.string()),
    outputSchema: z.array(interventionSchema),
    handler: async ({ input: ids }) => {
        if (!ids || !ids.length) {
            return [];
        }

        const idSet = new Set(ids);

        const interventions = await db.interventions
            .filter(
                (intervention) =>
                    idSet.has(intervention.id) && intervention.isActive
            )
            .toArray();

        return interventions || [];
    }
});

export const getInterventionPlanById = query({
    inputSchema: z.string(),
    outputSchema: interventionPlanSchema,
    handler: async ({ input: id }) => db.interventionPlans.get(id)
});

export const getActivePlanByInterventionId = query({
    inputSchema: z.string(),
    outputSchema: interventionPlanSchema,
    handler: async ({ input: interventionId }) => {
        const plans = await db.interventionPlans
            .filter(
                (plan) =>
                    plan.interventionId === interventionId &&
                    plan.status === InterventionPlanStatus.Active
            )
            .sortBy("createdAt");

        return plans[plans.length - 1];
    }
});

export const getSubscribedInterventions = query({
    inputSchema: z.string(),
    outputSchema: z.array(subscribedInterventionSchema),
    handler: async ({
        input: userId
    }): Promise<SubscribedInterventionModel[]> => {
        // Get all active intervention plans for the user
        const userPlans = await db.interventionPlans
            .filter(
                (plan) =>
                    plan.userId === userId &&
                    plan.status === InterventionPlanStatus.Active
            )
            .toArray();

        if (!userPlans.length) {
            return [];
        }

        const userPlanIds = new Set(userPlans.map((plan) => plan.id));

        const activities = await db.interventionActivities
            .filter((activity) => userPlanIds.has(activity.interventionsPlanId))
            .toArray();

        const activitiesByPlanId = activities.reduce(
            (acc, activity) => {
                acc[activity.interventionsPlanId] = [
                    ...(acc[activity.interventionsPlanId] || []),
                    activity
                ];
                return acc;
            },
            {} as Record<string, InterventionActivityModel[]>
        );

        const interventionIds = new Set(
            userPlans.map((plan) => plan.interventionId)
        );

        // Get the interventions for these plans
        const interventions = await db.interventions
            .filter(
                (intervention) =>
                    interventionIds.has(intervention.id) &&
                    intervention.isActive
            )
            .toArray();

        const interventionsById = interventions.reduce(
            (acc, intervention) => {
                acc[intervention.id] = intervention;
                return acc;
            },
            {} as Record<string, InterventionModel>
        );

        return userPlans.reduce((acc, nextPlan) => {
            const intervention = interventionsById[nextPlan.interventionId];

            if (!intervention) {
                return acc;
            }

            acc.push({
                ...intervention,
                plan: nextPlan,
                activities: activitiesByPlanId[nextPlan.id] || []
            });

            return acc;
        }, [] as SubscribedInterventionModel[]);
    }
});

export const getNotSubscribedInterventions = query({
    inputSchema: z.string(),
    outputSchema: z.array(interventionSchema),
    handler: async ({ input: userId }) => {
        // Get all active intervention plans for the user
        const userPlans = await db.interventionPlans
            .filter(
                (plan) =>
                    plan.userId === userId &&
                    plan.status === InterventionPlanStatus.Active
            )
            .toArray();

        const subscribedIds = new Set(
            userPlans.map((plan) => plan.interventionId)
        );

        // Return active interventions the user is NOT subscribed to
        const interventions = await db.interventions
            .filter(
                (intervention) =>
                    intervention.isActive && !subscribedIds.has(intervention.id)
            )
            .toArray();

        return interventions || [];
    }
});

export const createInterventionActivity = query({
    inputSchema: createInterventionActivityInputSchema,
    outputSchema: z.string(),
    handler: async ({ input }) => {
        const now = new Date().toISOString();
        return db.interventionActivities.put({
            ...input,
            completedAt: input.completedAt ?? now,
            id: input.id ?? uuidv4(),
            syncStatus: syncStatusSchema.enum.pending,
            isArchived: false,
            createdAt: getISOString(input.createdAt ?? now) ?? now,
            updatedAt: now
        });
    }
});

export const getInterventionPlanActivities = query({
    inputSchema: z.string(),
    outputSchema: z.array(interventionActivitySchema),
    handler: async ({ input: planId }) => {
        return db.interventionActivities
            .filter((activity) => activity.interventionsPlanId === planId)
            .toArray();
    }
});

export const getInterventionPlanNotifications = query({
    inputSchema: z.string(),
    outputSchema: z.array(interventionNotificationSchema),
    handler: async ({ input: planId }) => {
        return db.interventionNotifications
            .filter(
                (notification) =>
                    notification.interventionsPlanId === planId &&
                    notification.isActive === true
            )
            .toArray();
    }
});

export const updateInterventionPlan = query({
    inputSchema: updateInterventionPlanInputSchema,
    outputSchema: z.string(),
    handler: async ({ input }) => {
        const existingPlan = await getInterventionPlanById(input.id);

        if (!existingPlan) {
            throw new Error("Plan not found");
        }

        await db.interventionPlans.put({
            ...existingPlan,
            ...input,
            syncStatus: syncStatusSchema.enum.pending,
            updatedAt: new Date().toISOString()
        });

        return input.id;
    }
});

export const updateInterventionNotification = query({
    inputSchema: updateInterventionNotificationInputSchema,
    outputSchema: z.string(),
    handler: async ({ input }) => {
        const existingNotification = await db.interventionNotifications.get(
            input.id
        );

        if (!existingNotification) {
            throw new Error("Notification not found");
        }

        await db.interventionNotifications.put({
            ...existingNotification,
            ...input,
            syncStatus: syncStatusSchema.enum.pending,
            updatedAt: new Date().toISOString()
        });

        return input.id;
    }
});

export const createInterventionPlan = query({
    inputSchema: createInterventionPlanInputSchema,
    outputSchema: z.string(),
    handler: async ({ input }) => {
        const now = new Date().toISOString();
        return db.interventionPlans.put({
            ...input,
            id: input.id ?? uuidv4(),
            syncStatus: syncStatusSchema.enum.pending,
            isArchived: false,
            createdAt: getISOString(input.createdAt ?? now) ?? now,
            updatedAt: now
        });
    }
});

export const createInterventionNotification = query({
    inputSchema: createInterventionNotificationInputSchema,
    outputSchema: z.string(),
    handler: async ({ input }) => {
        const now = new Date().toISOString();
        return db.interventionNotifications.put({
            ...input,
            id: input.id ?? uuidv4(),
            syncStatus: syncStatusSchema.enum.pending,
            isArchived: false,
            createdAt: getISOString(input.createdAt ?? now) ?? now,
            updatedAt: now
        });
    }
});
