import { z } from "zod";
import {
    genderSchema,
    heightUnitSchema,
    syncableDbModelSchema,
    weightUnitSchema
} from "../../db/db-schemas";

export const userSchema = syncableDbModelSchema.extend({
    id: z.string(),
    name: z.string().max(100),
    weight: z.coerce.number(),
    weightUnits: weightUnitSchema,
    height: z.coerce.number(),
    heightUnits: heightUnitSchema,
    gender: genderSchema,
    birthDate: z.string().max(16),
    firebaseId: z.string().nullish(),
    registrationType: z.string().nullish(),
    language: z.string().max(16).nullish(),
    iosHealthSyncEnabled: z.boolean().nullish(),
    weekStart: z.coerce.number().int().min(0).max(6).default(1),
    country: z.string().max(2).nullish(),
    healthConnectSyncEnabled: z.boolean().nullish(),
    avatarUrl: z.string().url().max(2048).nullish()
});

export type UserModel = z.infer<typeof userSchema>;

export const upsertCurrentUserInputSchema = userSchema.partial();
export type UpsertCurrentUserInput = z.infer<
    typeof upsertCurrentUserInputSchema
>;

export const editableUserFieldsSchema = userSchema
    .pick({
        name: true,
        weight: true,
        weightUnits: true,
        height: true,
        heightUnits: true,
        gender: true,
        birthDate: true,
        language: true,
        iosHealthSyncEnabled: true,
        weekStart: true,
        country: true,
        healthConnectSyncEnabled: true,
        avatarUrl: true
    })
    .partial();
