import { z } from "zod";
import { syncableDbModelSchema } from "../../db/db-schemas";

export const disclaimerTypeEnum = z.enum([
    "privacy_policy",
    "terms_of_service",
    "breathwork_safety"
]);

export type DisclaimerType = z.infer<typeof disclaimerTypeEnum>;

export const disclaimerI18nSchema = z.record(
    z.object({
        title: z.string(),
        description: z.string(),
        checkbox: z.string()
    })
);

export type DisclaimerI18n = z.infer<typeof disclaimerI18nSchema>;

export const disclaimerSchema = syncableDbModelSchema.extend({
    id: z.string(),
    name: z.string(),
    i18n: disclaimerI18nSchema.nullish(),
    type: z.string()
});

export type DisclaimerModel = z.infer<typeof disclaimerSchema>;

export const disclaimerAcceptanceSchema = syncableDbModelSchema.extend({
    id: z.string(),
    disclaimerId: z.string(),
    userId: z.string(),
    acceptedAt: z.string().nullish()
});

export type DisclaimerAcceptanceModel = z.infer<
    typeof disclaimerAcceptanceSchema
>;

export const createDisclaimerAcceptanceInputSchema =
    disclaimerAcceptanceSchema.partial({
        id: true,
        userId: true,
        syncStatus: true,
        isArchived: true,
        createdAt: true,
        updatedAt: true
    });

export type CreateDisclaimerAcceptanceInput = z.infer<
    typeof createDisclaimerAcceptanceInputSchema
>;

export const updateDisclaimerAcceptanceInputSchema = disclaimerAcceptanceSchema
    .partial()
    .required({ id: true });

export type UpdateDisclaimerAcceptanceInput = z.infer<
    typeof updateDisclaimerAcceptanceInputSchema
>;
