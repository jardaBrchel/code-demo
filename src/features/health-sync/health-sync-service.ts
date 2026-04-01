/**
 * Health Sync Service
 * Platform abstraction layer for health data synchronization
 */

import {
    CapacitorHealthkit,
    OtherData,
    QueryOutput
} from "../../plugins/capacitor-healthkit";
import { Capacitor } from "@capacitor/core";
import {
    HealthPlatform,
    HealthQueryOptions,
    HealthSample
} from "./health-sync-types";
import { Health, HealthMarker, HealthPermission } from "capacitor-health";
import { encodeBloodPressureValue } from "../biomarkers/biomarkers-utils";

/**
 * Check if health data is available on the current platform
 */
export const isHealthAvailable = async (
    platform: HealthPlatform
): Promise<boolean> => {
    if (!Capacitor.isNativePlatform()) {
        return false;
    }
    if (platform === "ios") {
        return Capacitor.getPlatform() === "ios";
    }
    if (platform === "android") {
        const isAvailable = await Health.isHealthAvailable();
        return isAvailable?.available || false;
    }
    return false;
};

/**
 * Request health permissions for specific data types
 */
export const requestHealthPermissions = async (
    platform: HealthPlatform,
    readTypes: string[]
): Promise<void> => {
    if (platform === "ios") {
        await CapacitorHealthkit.requestAuthorization({
            all: [],
            read: readTypes,
            write: []
        });
    }
    if (platform === "android") {
        await Health.requestHealthPermissions({
            permissions: [...(readTypes as HealthPermission[])]
        });
    }
};

/**
 * Query health data for a specific identifier
 */
export const queryHealthData = async (
    platform: HealthPlatform,
    identifiers: string[],
    options: HealthQueryOptions
): Promise<HealthSample[]> => {
    if (platform === "ios") {
        const results = await Promise.all(
            identifiers.map((identifier) =>
                queryIosHealthData(identifier, options)
            )
        );
        return results.flat();
    }
    if (platform === "android") {
        const results = await Promise.all(
            identifiers.map((identifier) =>
                queryAndroidHealthData(identifier, options)
            )
        );
        return results.flat();
    }

    return [];
};

/**
 * Query iOS HealthKit data
 */
const queryIosHealthData = async (
    sampleType: string,
    options: HealthQueryOptions
): Promise<HealthSample[]> => {
    try {
        const result: QueryOutput<OtherData> =
            await CapacitorHealthkit.queryHKitSampleType({
                sampleName: sampleType,
                startDate: options.startDate.toISOString(),
                endDate: options.endDate.toISOString(),
                limit: options.limit || 0
            });

        if (!result.resultData || result.resultData.length === 0) {
            return [];
        }

        return result.resultData.map((sample) => ({
            uuid: sample.uuid || "",
            value: sample.value || 0,
            unit: sample.unitName || "",
            startDate: sample.startDate || "",
            endDate: sample.endDate || "",
            sourceName: sample.source,
            sourceBundleId: sample.sourceBundleId,
            type: sampleType
        }));
    } catch (error) {
        console.error(
            `Error querying Apple Health data for ${sampleType}:`,
            error
        );
        return [];
    }
};

/**
 * Query Android Health Connect data
 * @param sampleType
 * @param options
 * @returns
 */
const queryAndroidHealthData = async (
    sampleType: string,
    options: HealthQueryOptions
): Promise<HealthSample[]> => {
    try {
        const result = await Health.queryMarker({
            marker: sampleType as HealthMarker,
            startDate: options.startDate.toISOString(),
            endDate: options.endDate.toISOString()
        });

        if (!result.data || result.data.length === 0) {
            return [];
        }

        return result.data.map((sample) => {
            let value = sample.value || 0;

            // Handle blood pressure: combine systolic/diastolic into single number
            if (
                sampleType === "READ_BLOOD_PRESSURE" &&
                sample.systolic &&
                sample.diastolic
            ) {
                value = encodeBloodPressureValue(
                    sample.systolic,
                    sample.diastolic
                );
            }

            return {
                uuid: sample.id || "",
                value,
                unit: sample.unit || "",
                startDate: sample.timestamp || "",
                endDate: sample.timestamp || "",
                sourceName: sample.sourceName || "",
                sourceBundleId: sample.sourceBundleId || "",
                type: sampleType
            };
        });
    } catch (error) {
        console.error(
            `Error querying Android Health data for ${sampleType}:`,
            error
        );
        return [];
    }
};
