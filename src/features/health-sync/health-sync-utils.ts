/**
 * Health Sync Utilities
 * Platform-aware utilities for health data conversion and mapping
 */

import { db } from "../../db/db";
import { BiomarkerModel } from "../biomarkers/biomarkers-db-schemas";
import { encodeBloodPressureValue } from "../biomarkers/biomarkers-utils";
import { getCurrentUser } from "../users/users-db-queries";
import { HealthPlatform, HealthSample } from "./health-sync-types";

export const isHealthSyncEnabled = async (
    platform: HealthPlatform
): Promise<boolean> => {
    const user = await getCurrentUser();

    if (!user) {
        return false;
    }

    if (platform === "ios") {
        return user?.iosHealthSyncEnabled ?? false;
    }
    if (platform === "android") {
        return user?.healthConnectSyncEnabled ?? false;
    }
    return false;
};
/**
 * Get biomarkers that have health identifiers for the specified platform
 */
export const getHealthEnabledBiomarkers = async (
    platform: HealthPlatform
): Promise<BiomarkerModel[]> => {
    const allBiomarkers = await db.biomarkers.toArray();

    if (platform === "ios") {
        return allBiomarkers.filter(
            (biomarker) => biomarker.iosHealthIdentifier
        );
    }
    if (platform === "android") {
        return allBiomarkers.filter(
            (biomarker) => biomarker.healthConnectIdentifier
        );
    }
    // Future: Android filtering
    return [];
};

/**
 * Get platform source name for records
 */
export const getPlatformSourceName = (platform: HealthPlatform): string => {
    if (platform === "ios") return "ios_health";
    if (platform === "android") return "android_health";
    return "manual";
};

/**
 * Convert health value based on biomarker type
 * Handles special conversions for body fat %, blood pressure, and muscle %
 */
export const convertHealthValue = async (
    platform: HealthPlatform, // TODO: Remove platform parameter if not needed during Android sync
    biomarkerId: string,
    samples: HealthSample[]
): Promise<number | null> => {
    if (samples.length === 0) return null;

    // Body Fat Percentage: Convert from 0-1 range to 0-100 - on iOS only
    if (biomarkerId === "fat_percentage" && platform === "ios") {
        const sample = samples[0];
        return sample.value * 100; // 0.18 -> 18%
    }

    // Blood Pressure: Encode systolic and diastolic into single value - on iOS only
    if (platform === "ios" && biomarkerId === "blood_pressure") {
        return await convertBloodPressure(samples);
    }

    // Muscle Percentage: Calculate from lean body mass and weight
    if (biomarkerId === "muscle_percentage") {
        return await convertMusclePercentage(samples);
    }

    // Fasting Glucose and Weight: Round to one decimal place
    if (biomarkerId === "fasting_glucose" || biomarkerId === "weight") {
        return await convertToOneDecimal(samples);
    }

    // Default: Return the value as-is
    return samples[0].value;
};

/**
 * Convert blood pressure samples to encoded value
 * Requires both systolic and diastolic samples
 */
const convertBloodPressure = async (
    samples: HealthSample[]
): Promise<number | null> => {
    // Find systolic and diastolic samples
    const systolicSample = samples.find((s) =>
        s.unit.toLowerCase().includes("mmhg")
    );
    const diastolicSample = samples.find(
        (s) => s.unit.toLowerCase().includes("mmhg") && s !== systolicSample
    );

    if (!systolicSample || !diastolicSample) {
        // If we only have one sample, we can't create a complete blood pressure record
        return null;
    }

    // Encode using the existing utility
    return encodeBloodPressureValue(
        systolicSample.value,
        diastolicSample.value
    );
};

/**
 * Convert muscle percentage from lean body mass
 * Requires weight to calculate percentage
 */
const convertMusclePercentage = async (
    leanBodyMassSamples: HealthSample[]
): Promise<number | null> => {
    if (leanBodyMassSamples.length === 0) return null;

    const leanBodyMass = leanBodyMassSamples[0].value;

    // We need the user's weight to calculate muscle percentage
    // Get weight biomarker records around the same date
    const leanBodyMassDate = new Date(leanBodyMassSamples[0].startDate);
    const oneDayBefore = new Date(leanBodyMassDate);
    oneDayBefore.setDate(oneDayBefore.getDate() - 1);
    const oneDayAfter = new Date(leanBodyMassDate);
    oneDayAfter.setDate(oneDayAfter.getDate() + 1);

    // Query weight records near this date
    const weightRecords = await db.biomarkerRecords
        .where("biomarkerId")
        .equals("weight")
        .and((record) => {
            const recordDate = new Date(record.createdAt);
            return recordDate >= oneDayBefore && recordDate <= oneDayAfter;
        })
        .sortBy("createdAt");

    if (weightRecords.length === 0) {
        // No weight data available, can't calculate muscle percentage
        return null;
    }

    const weight = weightRecords[weightRecords.length - 1].value;

    // Calculate muscle percentage
    return (leanBodyMass / weight) * 100;
};

/**
 * Convert fasting glucose samples
 * Takes the first sample's value and do rounding on one decimal place
 */
const convertToOneDecimal = async (
    samples: HealthSample[]
): Promise<number | null> => {
    if (samples.length === 0) return null;

    const value = samples[0].value;
    return Math.round(value * 10) / 10;
};

/**
 * Get HealthKit identifier for a biomarker
 */
export const getHealthIdentifiers = (
    biomarker: BiomarkerModel,
    platform: HealthPlatform
): string[] | null => {
    if (platform === "ios") {
        return biomarker.iosHealthIdentifier?.split(",") ?? null;
    }
    if (platform === "android") {
        return biomarker.healthConnectIdentifier?.split(",") ?? null;
    }
    return null;
};

/**
 * Get all unique HealthKit identifiers for permission requests
 */
export const getAllHealthIdentifiers = async (
    platform: HealthPlatform
): Promise<string[]> => {
    const biomarkers = await getHealthEnabledBiomarkers(platform);
    const identifiers = biomarkers
        .flatMap((b) => getHealthIdentifiers(b, platform))
        .filter((id): id is string => !!id);

    return Array.from(new Set(identifiers)); // Remove duplicates
};
