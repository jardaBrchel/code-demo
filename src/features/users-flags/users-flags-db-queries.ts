import { v4 as uuidv4 } from "uuid";
import { z } from "zod";
import { db } from "../../db/db";
import { syncStatusSchema } from "../../db/db-schemas";
import { query } from "../../db/db-utils";
import { getISOString } from "../../utils/date";
import {
    upsertUserFlagInputSchema,
    userFlagSchema
} from "./users-flags-db-schemas";

/**
 * Updates user flag by id or type
 * When updating by type than current user id is used
 */
export const upsertUserFlag = query({
    inputSchema: upsertUserFlagInputSchema,
    outputSchema: z.string(),
    handler: async ({ input }) => {
        const existingUserFlag = await db.usersFlags.get(input.id);

        const now = new Date().toISOString();

        await db.usersFlags.put({
            ...existingUserFlag,
            ...input,
            id: existingUserFlag?.id ?? input.id ?? uuidv4(),
            syncStatus: syncStatusSchema.enum.pending,
            isArchived: false,
            createdAt:
                existingUserFlag?.createdAt ??
                getISOString(input.createdAt ?? now) ??
                now,
            updatedAt: now
        });

        return input.id;
    }
});

export const getUserFlagById = query({
    inputSchema: z.string(),
    outputSchema: userFlagSchema,
    handler: async ({ input }) => db.usersFlags.get({ id: input })
});
