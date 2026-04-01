import { z } from "zod";
import { syncableDbModelSchema } from "../../db/db-schemas";

export const interventionI18nItemSchema = z.object({
    name: z.string(),
    description: z.string(),
    instructions: z.string()
});

export type InterventionI18nItem = z.infer<typeof interventionI18nItemSchema>;

export const interventionI18nSchema = z.record(
    z.string(),
    interventionI18nItemSchema
);

export type InterventionI18n = z.infer<typeof interventionI18nSchema>;

export const interventionSchema = syncableDbModelSchema.extend({
    id: z.string(),
    name: z.string(),
    i18n: z.unknown().nullish(),
    config: z.unknown().nullish(),
    category: z.string(),
    icon: z.string().nullish(),
    isActive: z.boolean().default(true),
    recordBiomarkerId: z.string().nullish(),
    interventionsToBiomarkers: z
        .array(
            z.object({
                interventionId: z.string(),
                biomarkerId: z.string()
            })
        )
        .nullish()
});

export type InterventionModel = z.infer<typeof interventionSchema>;

export const interventionPlanSchema = syncableDbModelSchema.extend({
    id: z.string(),
    interventionId: z.string(),
    userId: z.string(),
    status: z.string(),
    frequencyCount: z.number(),
    frequencyPeriod: z.string(),
    userConfig: z.unknown().nullish(),
    startedAt: z.string().nullish(),
    finishedAt: z.string().nullish(),
    createdAt: z.string(),
    updatedAt: z.string()
});

export type InterventionPlanModel = z.infer<typeof interventionPlanSchema>;

export const interventionActivitySchema = syncableDbModelSchema.extend({
    id: z.string(),
    interventionsPlanId: z.string(),
    completedAt: z.string().nullish(),
    createdAt: z.string(),
    updatedAt: z.string()
});

export const interventionNotificationSchema = syncableDbModelSchema.extend({
    id: z.string(),
    interventionsPlanId: z.string(),
    time: z.string(),
    date: z.string().nullish(),
    dayOfWeek: z.string().nullish(),
    isActive: z.boolean().default(true),
    createdAt: z.string(),
    updatedAt: z.string()
});

export type InterventionActivityModel = z.infer<
    typeof interventionActivitySchema
>;

export type InterventionNotificationModel = z.infer<
    typeof interventionNotificationSchema
>;

export const createInterventionActivityInputSchema =
    interventionActivitySchema.partial({
        id: true,
        syncStatus: true,
        isArchived: true,
        createdAt: true,
        updatedAt: true
    });

export const createInterventionPlanInputSchema = interventionPlanSchema.partial(
    {
        id: true,
        syncStatus: true,
        isArchived: true,
        createdAt: true,
        updatedAt: true
    }
);

export const createInterventionNotificationInputSchema =
    interventionNotificationSchema.partial({
        id: true,
        syncStatus: true,
        isArchived: true,
        createdAt: true,
        updatedAt: true
    });

export type CreateInterventionActivityInput = z.infer<
    typeof createInterventionActivityInputSchema
>;

export const subscribedInterventionSchema = interventionSchema.extend({
    plan: interventionPlanSchema,
    activities: z.array(interventionActivitySchema)
});

export type SubscribedInterventionModel = z.infer<
    typeof subscribedInterventionSchema
>;

export const updateInterventionPlanInputSchema = interventionPlanSchema
    .partial()
    .required({ id: true });

export type UpdateInterventionPlanInput = z.infer<
    typeof updateInterventionPlanInputSchema
>;

// Update schema for InterventionNotification
export const updateInterventionNotificationInputSchema =
    interventionNotificationSchema.partial().required({ id: true });

export type UpdateInterventionNotificationInput = z.infer<
    typeof updateInterventionNotificationInputSchema
>;
