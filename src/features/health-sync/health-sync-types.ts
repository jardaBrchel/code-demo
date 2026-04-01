/**
 * Health Sync Types
 * Platform-abstracted types for health data synchronization
 */

export type HealthPlatform = "ios" | "android";

export type HealthSample = {
    type: string;
    uuid: string;
    value: number;
    unit: string;
    startDate: string;
    endDate: string;
    sourceName?: string;
    sourceBundleId?: string;
};

export type HealthQueryOptions = {
    startDate: Date;
    endDate: Date;
    limit?: number;
};

export type HealthSyncResult = {
    success: boolean;
    recordsCreated: number;
    errors?: string[];
};

export type HealthPermissionStatus = "granted" | "denied" | "notDetermined";
