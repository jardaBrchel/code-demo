import { v4 as uuidv4 } from "uuid";
import { z } from "zod";
import { db } from "../../db/db";
import { syncStatusSchema } from "../../db/db-schemas";
import { query } from "../../db/db-utils";
import { getISOString, ensureTimeInDate } from "../../utils/date";
import { getCurrentUser } from "../users/users-db-queries";
import {
    biomarkerRecordSchema,
    biomarkerSchema,
    createBiomarkerRecordInputSchema,
    updateBiomarkerInputSchema,
    updateBiomarkerRecordInputSchema
} from "./biomarkers-db-schemas";
import { bioAgeRelevantBiomarkers, BiomarkerId } from "./biomarkers-types";
import { calculateBioAge } from "./bioage-utils";

export const updateBiomarker = query({
    inputSchema: updateBiomarkerInputSchema,
    outputSchema: z.string(),
    handler: async ({ input }) => {
        const existingBiomarker = await getBiomarkerById(input.id);

        if (!existingBiomarker) {
            throw new Error("Biomarker not found");
        }

        await db.biomarkers.put({
            ...existingBiomarker,
            ...input,
            updatedAt: new Date().toISOString()
        });

        return input.id;
    }
});

export const createBiomarkerRecord = query({
    inputSchema: createBiomarkerRecordInputSchema,
    outputSchema: z.string(),
    handler: async ({ input }) => {
        const now = new Date().toISOString();
        const createdAtWithTime = input.createdAt
            ? ensureTimeInDate(input.createdAt)
            : undefined;
        return db.biomarkerRecords.put({
            ...input,
            id: input.id ?? uuidv4(),
            syncStatus: syncStatusSchema.enum.pending,
            isArchived: false,
            createdAt: getISOString(createdAtWithTime ?? now) ?? now,
            updatedAt: now
        });
    }
});

export const updateBiomarkerRecord = query({
    inputSchema: updateBiomarkerRecordInputSchema,
    outputSchema: z.string(),
    handler: async ({ input }) => {
        const existingRecord = await getBiomarkerRecordById(input.id);

        if (!existingRecord) {
            throw new Error("Record not found");
        }

        await db.biomarkerRecords.put({
            ...existingRecord,
            ...input,
            syncStatus: syncStatusSchema.enum.pending,
            updatedAt: new Date().toISOString()
        });

        return input.id;
    }
});

export const deleteBiomarkerRecord = query({
    inputSchema: z.string(),
    outputSchema: z.string(),
    handler: async ({ input: id }) => {
        await db.biomarkerRecords.update(id, {
            syncStatus: syncStatusSchema.enum.pending,
            updatedAt: new Date().toISOString(),
            isArchived: true
        });
        return id;
    }
});

export const getBiomarkerById = query({
    inputSchema: z.string(),
    outputSchema: biomarkerSchema,
    handler: async ({ input: id }) => db.biomarkers.get(id)
});

export const getBiomarkerRecordById = query({
    inputSchema: z.string(),
    outputSchema: biomarkerRecordSchema,
    handler: async ({ input: id }) => db.biomarkerRecords.get(id)
});

export const getBiomarkerRecordBySource = query({
    inputSchema: z.object({
        sourceId: z.string(),
        sourcePlatform: z.string()
    }),
    outputSchema: biomarkerRecordSchema,
    handler: async ({ input: { sourceId, sourcePlatform } }) =>
        db.biomarkerRecords
            .where("healthSourceId")
            .equals(sourceId)
            .and((record) => record.sourcePlatform === sourcePlatform)
            .first()
});
export const getBiomarkerRecordsByBiomarkerId = query({
    inputSchema: z.string(),
    outputSchema: z.array(biomarkerRecordSchema),
    handler: async ({ input: biomarkerId }) => {
        const records = db.biomarkerRecords
            .filter((record) => record.biomarkerId === biomarkerId)
            .filter((record) => !record.isArchived)
            .toArray();

        return records || [];
    }
});

export const createBiomarkerAgeRecord = query({
    inputSchema: z.void(),
    outputSchema: z.string(),
    handler: async () => {
        const currentUser = await getCurrentUser();
        const bioAgeRelevantRecords = await db.biomarkerRecords
            .where("biomarkerId")
            .anyOf(bioAgeRelevantBiomarkers)
            .filter((record) => !record.isArchived)
            .toArray();

        // recalculate bio age
        const newValue = calculateBioAge(
            bioAgeRelevantRecords || [],
            currentUser
        );

        // if no value, don't create a record
        if (!newValue) {
            return undefined;
        }

        return createBiomarkerRecord({
            biomarkerId: BiomarkerId.BiologicalAge,
            value: newValue,
            unitId: "years",
            createdAt: new Date().toISOString()
        });
    }
});
