import { v4 as uuidv4 } from "uuid";
import { z } from "zod";
import { db } from "../../db/db";
import { syncStatusSchema } from "../../db/db-schemas";
import { query } from "../../db/db-utils";
import { getISOString } from "../../utils/date";
import { getCurrentUser } from "../users/users-db-queries";
import {
    createDisclaimerAcceptanceInputSchema,
    disclaimerAcceptanceSchema,
    disclaimerSchema,
    updateDisclaimerAcceptanceInputSchema
} from "./disclaimers-db-schemas";

export const createDisclaimerAcceptance = query({
    inputSchema: createDisclaimerAcceptanceInputSchema,
    outputSchema: z.string(),
    handler: async ({ input }) => {
        const now = new Date().toISOString();
        const currentUser = await getCurrentUser();

        return db.disclaimerAcceptances.put({
            ...input,
            id: input.id ?? uuidv4(),
            userId: input.userId ?? currentUser?.id ?? "",
            syncStatus: syncStatusSchema.enum.pending,
            isArchived: false,
            createdAt: getISOString(input.createdAt ?? now) ?? now,
            updatedAt: now
        });
    }
});

export const updateDisclaimerAcceptance = query({
    inputSchema: updateDisclaimerAcceptanceInputSchema,
    outputSchema: z.string(),
    handler: async ({ input }) => {
        const existingAcceptance = await getDisclaimerAcceptanceById(input.id);

        if (!existingAcceptance) {
            throw new Error("Disclaimer acceptance not found");
        }

        await db.disclaimerAcceptances.put({
            ...existingAcceptance,
            ...input,
            syncStatus: syncStatusSchema.enum.pending,
            updatedAt: new Date().toISOString()
        });

        return input.id;
    }
});

export const getDisclaimerAcceptanceById = query({
    inputSchema: z.string(),
    outputSchema: disclaimerAcceptanceSchema,
    handler: async ({ input: id }) => db.disclaimerAcceptances.get(id)
});

export const getDisclaimerAcceptancesByDisclaimerId = query({
    inputSchema: z.string(),
    outputSchema: z.array(disclaimerAcceptanceSchema),
    handler: async ({ input: disclaimerId }) => {
        const acceptances = db.disclaimerAcceptances
            .filter((acceptance) => acceptance.disclaimerId === disclaimerId)
            .filter((acceptance) => !acceptance.isArchived)
            .toArray();

        return acceptances || [];
    }
});

export const getDisclaimersByType = query({
    inputSchema: z.string(),
    outputSchema: z.array(disclaimerSchema),
    handler: async ({ input: type }) => {
        const disclaimers = db.disclaimers
            .filter((disclaimer) => disclaimer.type === type)
            .filter((disclaimer) => !disclaimer.isArchived)
            .toArray();

        return disclaimers || [];
    }
});
