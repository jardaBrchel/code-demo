import { v4 as uuidv4 } from "uuid";
import { findBestMatchingUnit } from "../../pages/Upload/utils";
import {
    createBiomarkerRecord,
    getBiomarkerRecordBySource
} from "../biomarkers/biomarkers-db-queries";
import { BiomarkerModel } from "../biomarkers/biomarkers-db-schemas";
import { isBiomarkerUnitKeyFactory } from "../biomarkers/biomarkers-utils";
import { getCurrentUser } from "../users/users-db-queries";
import {
    getLastHealthSyncTimestamp,
    setLastHealthSyncTimestamp
} from "./health-sync-db-queries";
import { queryHealthData } from "./health-sync-service";
import {
    HealthPlatform,
    HealthSample,
    HealthSyncResult
} from "./health-sync-types";
import {
    convertHealthValue,
    getHealthEnabledBiomarkers,
    getHealthIdentifiers,
    getPlatformSourceName,
    isHealthSyncEnabled
} from "./health-sync-utils";

type AutoSyncHealthToRecordsProps = {
    force?: boolean;
    platform?: string;
};

export const autoSyncHealthToRecords = async ({
    force = false,
    platform
}: AutoSyncHealthToRecordsProps) => {
    const user = await getCurrentUser();

    console.log("[HEALTH-SYNC][AUTO] triggered auto sync", {
        force,
        platform,
        userId: user?.id
    });

    if (platform !== "android" && platform !== "ios") {
        console.log(
            `[HEALTH-SYNC][FAILED] not supported platform "${platform}"`
        );
        return;
    }

    if (platform === "ios" && !user?.iosHealthSyncEnabled) {
        console.log("[HEALTH-SYNC][FAILED] not enabled by user");
        return;
    }

    if (platform === "android" && !user?.healthConnectSyncEnabled) {
        console.log("[HEALTH-SYNC][FAILED] not enabled by user");
        return;
    }

    return await syncHealthToRecords({
        force,
        platform
    });
};
/**
 * Sync health data to biomarker records
 * Platform-aware sync task function
 */
export const syncHealthToRecords = async ({
    force = false,
    platform
}: {
    force?: boolean;
    platform: HealthPlatform;
}): Promise<HealthSyncResult> => {
    const result: HealthSyncResult = {
        success: true,
        recordsCreated: 0,
        errors: []
    };

    try {
        const isEnabled = await isHealthSyncEnabled(platform);

        // Check if sync is enabled for this platform
        if (!isEnabled) {
            console.log("sync is not enabled for platform", platform);
            return result;
        }

        // Get biomarkers with health identifiers
        const biomarkers = await getHealthEnabledBiomarkers(platform);

        if (biomarkers.length === 0) {
            return result;
        }

        // Determine sync date range
        const endDate = new Date();
        let startDate = new Date();

        // First or force sync: get last 365 days
        startDate.setDate(startDate.getDate() - 365);

        if (!force) {
            // Normal sync: get since last sync
            const lastSync = await getLastHealthSyncTimestamp(platform);

            if (lastSync) {
                startDate = lastSync;
            }
        }

        // Sync each biomarker
        for (const biomarker of biomarkers) {
            try {
                const recordsCreated = await syncBiomarker(
                    platform,
                    biomarker,
                    startDate,
                    endDate
                );
                result.recordsCreated += recordsCreated;
            } catch (error) {
                const errorMessage = `Failed to sync ${biomarker.name}: ${error instanceof Error ? error.message : String(error)}`;
                console.error(errorMessage);
                result.errors = result.errors || [];
                result.errors.push(errorMessage);
            }
        }

        // Update last sync timestamp
        await setLastHealthSyncTimestamp(platform, endDate);

        return result;
    } catch (error) {
        result.success = false;
        result.errors = result.errors || [];
        result.errors.push(
            error instanceof Error ? error.message : String(error)
        );
        return result;
    }
};

/**
 * Sync a single biomarker from health data
 */
const syncBiomarker = async (
    platform: HealthPlatform,
    biomarker: BiomarkerModel,
    startDate: Date,
    endDate: Date
): Promise<number> => {
    const identifiers = getHealthIdentifiers(biomarker, platform);

    if (!identifiers || identifiers.length === 0) {
        return 0;
    }

    // Query health data
    const samples = await queryHealthData(platform, identifiers, {
        startDate,
        endDate
    });

    console.log("samples", samples);

    if (samples.length === 0) {
        return 0;
    }

    // Special handling for blood pressure (needs both systolic and diastolic) - on iOS only
    if (platform === "ios" && biomarker.id === "blood_pressure") {
        return await syncBloodPressureBiomarkerForIos(
            platform,
            biomarker,
            samples
        );
    }

    // Special handling for muscle percentage (needs lean body mass and weight)
    if (biomarker.id === "muscle_percentage") {
        return await syncMusclePercentageBiomarker(biomarker, samples);
    }

    return await syncBasicBiomarker(platform, biomarker, samples);
};

const syncBasicBiomarker = async (
    platform: HealthPlatform,
    biomarker: BiomarkerModel,
    samples: HealthSample[]
): Promise<number> => {
    // Regular biomarkers: create record for each sample
    let recordsCreated = 0;
    for (const sample of samples) {
        const value = await convertHealthValue(platform, biomarker.id, [
            sample
        ]);

        if (value !== null) {
            await createHealthRecord(biomarker, sample, value, platform);
            recordsCreated++;
        }
    }

    return recordsCreated;
};

/**
 * Sync blood pressure biomarker (requires both systolic and diastolic)
 */
const syncBloodPressureBiomarkerForIos = async (
    platform: HealthPlatform,
    biomarker: BiomarkerModel,
    samples: HealthSample[]
): Promise<number> => {
    const systolicSamples = samples.filter(
        (s) => s.type === "bloodPressureSystolic"
    );
    const diastolicSamples = samples.filter(
        (s) => s.type === "bloodPressureDiastolic"
    );
    // Match systolic and diastolic samples by time
    let recordsCreated = 0;
    for (const systolicSample of systolicSamples) {
        // Find matching diastolic sample (within 1 minute)
        const systolicTime = new Date(systolicSample.startDate).getTime();
        const matchingDiastolic = diastolicSamples.find((d) => {
            const diastolicTime = new Date(d.startDate).getTime();
            return Math.abs(systolicTime - diastolicTime) < 60000; // 1 minute
        });

        if (matchingDiastolic) {
            const value = await convertHealthValue(platform, biomarker.id, [
                systolicSample,
                matchingDiastolic
            ]);

            if (value !== null) {
                // Use systolic sample as primary for UUID and timestamp
                await createHealthRecord(
                    biomarker,
                    systolicSample,
                    value,
                    platform
                );
                recordsCreated++;
            }
        }
    }

    return recordsCreated;
};

/**
 * Sync muscle percentage biomarker (calculated from lean body mass)
 */
const syncMusclePercentageBiomarker = async (
    biomarker: BiomarkerModel,
    leanBodyMassSamples: HealthSample[]
): Promise<number> => {
    let recordsCreated = 0;

    for (const sample of leanBodyMassSamples) {
        const value = await convertHealthValue("ios", biomarker.id, [sample]);

        if (value !== null) {
            await createHealthRecord(biomarker, sample, value, "ios");
            recordsCreated++;
        }
    }

    return recordsCreated;
};

/**
 * Create a biomarker record from health sample
 */
const createHealthRecord = async (
    biomarker: BiomarkerModel,
    sample: HealthSample,
    value: number,
    platform: HealthPlatform
): Promise<void> => {
    console.log(biomarker.units);
    isBiomarkerUnitKeyFactory;
    // Get the default unit for this biomarker
    const existingRecord = await getBiomarkerRecordBySource({
        sourceId: sample.uuid,
        sourcePlatform: getPlatformSourceName(platform)
    });

    if (!existingRecord) {
        const { unit } = findBestMatchingUnit(biomarker, {
            unit: sample.unit,
            value: { level: value, operator: "=" }
        });

        await createBiomarkerRecord({
            id: uuidv4(),
            biomarkerId: biomarker.id,
            unitId: unit,
            value: value,
            valueOperator: "=",
            healthSourceId: sample.uuid,
            sourcePlatform: getPlatformSourceName(platform),
            createdAt: sample.startDate
        });
    }
};
