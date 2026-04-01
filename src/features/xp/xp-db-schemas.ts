import { z } from "zod";

export const xpSummaryDbSchema = z.object({
    id: z.string(),
    level: z.number(),
    totalXp: z.number(),
    nextLevelXp: z.number().nullable(),
    updatedAt: z.string()
});

export type XpSummaryDbModel = z.infer<typeof xpSummaryDbSchema>;
