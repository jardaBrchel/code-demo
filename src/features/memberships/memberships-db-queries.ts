import { v4 as uuidv4 } from "uuid";
import { z } from "zod";
import { db } from "../../db/db";
import { query } from "../../db/db-utils";
import { getISOString } from "../../utils/date";
import {
    createMembershipProductInputSchema,
    membershipProductSchema
} from "./memberships-db-schemas";

export const createMembershipProduct = query({
    inputSchema: createMembershipProductInputSchema,
    outputSchema: z.string(),
    handler: async ({ input }) => {
        const now = new Date().toISOString();
        return db.membershipProducts.put({
            ...input,
            id: input.id ?? uuidv4(),
            createdAt: getISOString(input.createdAt ?? now) ?? now,
            updatedAt: now
        });
    }
});

export const getMembershipProductById = query({
    inputSchema: z.string(),
    outputSchema: membershipProductSchema,
    handler: async ({ input: id }) => db.membershipProducts.get(id)
});
