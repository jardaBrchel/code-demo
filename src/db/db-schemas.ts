import { z } from "zod";

export const syncStatusSchema = z.enum([
    "pending",
    "pushed",
    "pulled",
    "error"
]);

export const dbModelSchema = z.object({
    createdAt: z.string().default(new Date().toISOString()),
    updatedAt: z.string().default(new Date().toISOString())
});

export const syncableDbModelSchema = dbModelSchema.extend({
    syncStatus: syncStatusSchema.default("pending"),
    isArchived: z.boolean().default(false)
});

export type DbModel = z.infer<typeof syncableDbModelSchema>;

export const weightUnitSchema = z.enum(["kg", "lbs"]);
export const heightUnitSchema = z.enum(["cm", "ft"]);
export const genderSchema = z.enum(["male", "female", "other"]);

export type WeightUnitEnum = z.infer<typeof weightUnitSchema>;
export type HeightUnitEnum = z.infer<typeof heightUnitSchema>;
export type GenderEnum = z.infer<typeof genderSchema>;

export const authTokenSchema = z.object({
    type: z.enum(["google", "apple", "email"]),
    idToken: z.string(),
    refreshToken: z.string(),
    expiresAt: z.string().nullish()
});

export type AuthToken = z.infer<typeof authTokenSchema>;
