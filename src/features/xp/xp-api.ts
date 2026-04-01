import { z } from "zod";
import { fetchApiGet } from "../../server/api";

const xpSummaryResponseSchema = z.object({
    level: z.number(),
    totalXp: z.number(),
    nextLevelXp: z.number().nullable()
});

export type XpSummary = z.infer<typeof xpSummaryResponseSchema>;

export const getXpSummary = async (): Promise<XpSummary> => {
    const data = await fetchApiGet("/xp/summary");
    const parsed = xpSummaryResponseSchema.safeParse(data);
    if (!parsed.success) {
        throw new Error("Invalid XP summary response");
    }
    return parsed.data;
};
