import { v4 as uuidv4 } from "uuid";
import { z } from "zod";
import { db } from "../../db/db";
import { getAuthId } from "../../db/db-queries";
import {
    genderSchema,
    heightUnitSchema,
    syncStatusSchema,
    weightUnitSchema
} from "../../db/db-schemas";
import { query } from "../../db/db-utils";
import { getISOString } from "../../utils/date";
import { upsertCurrentUserInputSchema, userSchema } from "./users-db-schemas";

export const upsertUser = query({
    inputSchema: upsertCurrentUserInputSchema,
    outputSchema: z.string(),
    handler: async ({ input }) => {
        const currentUser = await getCurrentUser();
        const now = new Date().toISOString();

        const userId = currentUser?.id ?? input.id ?? uuidv4();

        await db.users.put({
            ...currentUser,
            ...input,
            id: userId,
            name: input.name ?? currentUser?.name ?? `user-${Date.now()}`,
            weight: input.weight ?? currentUser?.weight ?? 0,
            weightUnits:
                input.weightUnits ??
                currentUser?.weightUnits ??
                weightUnitSchema.enum.kg,
            height: input.height ?? currentUser?.height ?? 0,
            heightUnits:
                input.heightUnits ??
                currentUser?.heightUnits ??
                heightUnitSchema.enum.cm,
            gender:
                input.gender ?? currentUser?.gender ?? genderSchema.enum.male,
            birthDate: input.birthDate ?? currentUser?.birthDate ?? "",
            weekStart: input.weekStart ?? currentUser?.weekStart ?? 1,
            syncStatus: syncStatusSchema.enum.pending,
            isArchived: false,
            createdAt:
                currentUser?.createdAt ??
                getISOString(input.createdAt ?? now) ??
                now,
            updatedAt: now,
            iosHealthSyncEnabled:
                input.iosHealthSyncEnabled ??
                currentUser?.iosHealthSyncEnabled ??
                false,
            healthConnectSyncEnabled:
                input.healthConnectSyncEnabled ??
                currentUser?.healthConnectSyncEnabled ??
                false,
            avatarUrl:
                input.avatarUrl !== undefined
                    ? (input.avatarUrl ?? null)
                    : (currentUser?.avatarUrl ?? null)
        });

        return userId;
    }
});

export const getUserById = query({
    inputSchema: z.string(),
    outputSchema: userSchema,
    handler: async ({ input: id }) => db.users.get(id)
});

export const getCurrentUser = query({
    inputSchema: z.void().nullish(),
    outputSchema: userSchema,
    handler: async () => {
        const authId = await getAuthId();
        return authId ? db.users.get(authId) : undefined;
    }
});
