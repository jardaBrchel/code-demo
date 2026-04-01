import { z } from "zod";
import { syncableDbModelSchema } from "../../db/db-schemas";

export const biomarkerI18nSchema = z.record(
    z.object({
        title: z.string().nullish(),
        altNames: z.array(z.string()).nullish(),
        about: z.string().optional(),
        ranges: z.string().optional(),
        recommendations: z.string().optional()
    })
);

export type BiomarkerI18n = z.infer<typeof biomarkerI18nSchema>;

export type BiomarkerI18nModel = z.infer<typeof biomarkerI18nSchema>;

export const biomarkerLimitsSchema = z.object({
    biomarkerId: z.string(),
    unitId: z.string(),
    sex: z.enum(["male", "female"]),
    age: z.object({
        min: z.number(),
        max: z.number()
    }),
    min: z.number(),
    max: z.number()
});

export type BiomarkerLimitsModel = z.infer<typeof biomarkerLimitsSchema>;

export const biomarkerUserLimitsSchema = z.record(
    z.object({
        min: z.number(),
        max: z.number()
    })
);

export type BiomarkerUserLimitsModel = z.infer<
    typeof biomarkerUserLimitsSchema
>;

export const biomarkerUnitSchema = syncableDbModelSchema.extend({
    id: z.string(),
    name: z.string(),
    alt_names: z.array(z.string()).nullish()
});

export type BiomarkerUnitModel = z.infer<typeof biomarkerUnitSchema>;

export const biomarkerSchema = syncableDbModelSchema.extend({
    id: z.string(),
    name: z.string(),
    i18n: z.unknown().nullish(),
    category: z.string().default("unknown"),
    units: z.array(biomarkerUnitSchema),
    limits: z.array(biomarkerLimitsSchema),
    userLimits: biomarkerUserLimitsSchema.nullish(),
    isAddable: z.boolean().optional().default(true),
    isEditable: z.boolean().optional().default(true),
    isVisible: z.boolean().optional().default(true),
    isFavourite: z.boolean().optional().default(false),
    iosHealthIdentifier: z.string().nullish(),
    healthConnectIdentifier: z.string().nullish(),
    interventionsToBiomarkers: z
        .array(
            z.object({
                interventionId: z.string(),
                biomarkerId: z.string()
            })
        )
        .nullish()
});

export const updateBiomarkerInputSchema = biomarkerSchema.pick({
    id: true,
    isFavourite: true
});

export type UpdateBiomarkerInput = z.infer<typeof updateBiomarkerInputSchema>;

export type BiomarkerModel = z.infer<typeof biomarkerSchema>;

export const biomarkerRecordSchema = syncableDbModelSchema.extend({
    id: z.string(),
    unitId: z.string(),
    biomarkerId: z.string(),
    value: z.coerce.number().transform((val) => Number(val)),
    valueOperator: z.enum([">", "<", "="]).default("=").optional(),
    healthSourceId: z.string().nullish(),
    sourcePlatform: z.string().default("manual").optional()
});

export type BiomarkerRecordModel = z.infer<typeof biomarkerRecordSchema>;

export const createBiomarkerRecordInputSchema = biomarkerRecordSchema.partial({
    id: true,
    syncStatus: true,
    isArchived: true,
    createdAt: true,
    updatedAt: true
});

export type CreateBiomarkerRecordInput = z.infer<
    typeof createBiomarkerRecordInputSchema
>;

export const updateBiomarkerRecordInputSchema = biomarkerRecordSchema
    .partial()
    .required({ id: true });

export type UpdateBiomarkerRecordInput = z.infer<
    typeof updateBiomarkerRecordInputSchema
>;
