import { DurabilityCircleVariant } from "../../components/DurabilityCircle/DurabilityCircle";

export const getDurabilityVariantFromValue = (
    value: number | null
): DurabilityCircleVariant => {
    if (value === null) return "neutral";
    if (value >= 90) return "good";
    if (value >= 70) return "medium";
    return "bad";
};
