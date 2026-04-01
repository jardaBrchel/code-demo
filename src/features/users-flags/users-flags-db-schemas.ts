import { z } from "zod";
import { syncableDbModelSchema } from "../../db/db-schemas";

export const userFlagIdEnum = z.enum([
    "biomarker_parser_usage_count",
    "membership_flag1",
    "membership_flag2",
    "locale",
    "ai_summary_body_read_at",
    "ai_summary_bloodwork_read_at",
    "ai_summary_activities_read_at"
]);

export type UserFlagIdEnum = z.infer<typeof userFlagIdEnum>;

export const userFlagPayloadTypeEnum = z.enum(["string", "number", "boolean"]);
export type UserFlagPayloadTypeEnum = z.infer<typeof userFlagPayloadTypeEnum>;

export const userFlagStringPayloadSchema = z.object({
    type: z.literal(userFlagPayloadTypeEnum.Enum.string),
    value: z.string()
});

export const userFlagNumberPayloadSchema = z.object({
    type: z.literal(userFlagPayloadTypeEnum.Enum.number),
    value: z.number()
});

export const userFlagBooleanPayloadSchema = z.object({
    type: z.literal(userFlagPayloadTypeEnum.Enum.boolean),
    value: z.boolean()
});

export const userFlagPayloadSchema = z.discriminatedUnion("type", [
    userFlagStringPayloadSchema,
    userFlagNumberPayloadSchema,
    userFlagBooleanPayloadSchema
]);

export type UserFlagPayload = z.infer<typeof userFlagPayloadSchema>;

export const userFlagSchema = syncableDbModelSchema.extend({
    id: z.string(),
    payload: userFlagPayloadSchema
});

export type UserFlagModel = z.infer<typeof userFlagSchema>;

export const upsertUserFlagInputSchema = userFlagSchema.partial({
    id: true,
    syncStatus: true,
    isArchived: true,
    createdAt: true,
    updatedAt: true
});

export type UpsertUserFlagByTypeInput = z.infer<
    typeof upsertUserFlagInputSchema
>;
