import { z } from "zod";
import { fetchApiGet, fetchApiPost } from "../../server/api";

const durabilityCompositionResponseSchema = z.object({
    durabilityRecordId: z.string().nullable(),
    blood: z.number().nullable(),
    breath: z.number().nullable(),
    mind: z.number().nullable(),
    body: z.number().nullable()
});

export type DurabilityComposition = z.infer<
    typeof durabilityCompositionResponseSchema
>;

const triggerDurabilityCalculationResponseSchema = z.object({
    created: z.boolean(),
    alreadyPresent: z.boolean(),
    score: z.number().nullable()
});

export type TriggerDurabilityCalculationResponse = z.infer<
    typeof triggerDurabilityCalculationResponseSchema
>;

export const getDurabilityComposition =
    async (): Promise<DurabilityComposition> => {
        const data = await fetchApiGet("/durability/composition");
        const parsed = durabilityCompositionResponseSchema.safeParse(data);
        if (!parsed.success) {
            throw new Error("Invalid durability composition response");
        }
        return parsed.data;
    };

export const postTriggerDurabilityCalculation =
    async (): Promise<TriggerDurabilityCalculationResponse> => {
        const data = await fetchApiPost("/durability/trigger-calculation", {
            body: JSON.stringify({})
        });
        const parsed =
            triggerDurabilityCalculationResponseSchema.safeParse(data);
        if (!parsed.success) {
            throw new Error("Invalid trigger durability calculation response");
        }
        return parsed.data;
    };
