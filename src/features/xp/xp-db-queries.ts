import { z } from "zod";
import { db } from "../../db/db";
import { query } from "../../db/db-utils";
import { xpSummaryDbSchema } from "./xp-db-schemas";

export const getXpSummaryByUserId = query({
    inputSchema: z.string(),
    outputSchema: xpSummaryDbSchema.nullable(),
    handler: async ({ input: userId }) => {
        if (!userId) return null;
        const row = await db.xpSummaries.get(userId);
        return row ?? null;
    }
});

export const upsertXpSummary = query({
    inputSchema: xpSummaryDbSchema,
    outputSchema: z.void(),
    handler: async ({ input }) => {
        await db.xpSummaries.put(input);
    }
});
