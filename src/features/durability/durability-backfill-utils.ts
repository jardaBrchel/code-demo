import type { BiomarkerRecordModel } from "../biomarkers/biomarkers-db-schemas";
import {
    DURABILITY_BLOOD_REQUIRED_BIOMARKER_IDS,
    DURABILITY_BREATH_REQUIRED_BIOMARKER_IDS,
    DURABILITY_MIND_BIOMARKER_IDS
} from "./durability-required-biomarker-ids";

export function allDurabilityRequiredBiomarkersHaveRecords(
    recordsByBiomarkerId: Record<string, BiomarkerRecordModel[] | undefined>
): boolean {
    const hasRecord = (id: string) =>
        (recordsByBiomarkerId[id]?.length ?? 0) > 0;
    return (
        DURABILITY_BLOOD_REQUIRED_BIOMARKER_IDS.every(hasRecord) &&
        DURABILITY_MIND_BIOMARKER_IDS.every(hasRecord) &&
        DURABILITY_BREATH_REQUIRED_BIOMARKER_IDS.every(hasRecord)
    );
}
