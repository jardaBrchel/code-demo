import { z } from "zod";

export const summaryTypeSchema = z.enum(["body", "bloodwork", "activities"]);

export type SummaryType = z.infer<typeof summaryTypeSchema>;

export const aiSummaryModelSchema = z.object({
    id: z.string(),
    userId: z.string(),
    type: summaryTypeSchema,
    perex: z.string(),
    content: z.string(),
    createdAt: z.string(),
    updatedAt: z.string(),
    syncStatus: z.enum(["pending", "pushed", "synced"]).optional()
});

export type AiSummaryModel = z.infer<typeof aiSummaryModelSchema>;
