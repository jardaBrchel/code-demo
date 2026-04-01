import { BiomarkerModel, BiomarkerRecordModel } from "./biomarkers-db-schemas";

export enum BiomarkerId {
    CO2Tolerance = "co2_tolerance",
    BiologicalAge = "biological_age",
    BloodPressure = "blood_pressure",
    Vo2Max = "vo2max",
    FastingGlucose = "fasting_glucose",
    TotalCholesterol = "total_cholesterol",
    BMI = "bmi",
    Weight = "weight",
    StressLevel = "stress_level",
    SleepQuality = "sleep_quality",
    PulseRate = "pulse_rate"
}

export enum BiomarkerUnitIds {
    SECONDS = "s"
}

export enum BiomarkerRecordStatus {
    Unknown = "unknown",
    Normal = "normal",
    Low = "low",
    High = "high",
    BorderlineLow = "borderline-low",
    BorderlineHigh = "borderline-high"
}

export type BiomarkerWithRecords = BiomarkerModel & {
    records: BiomarkerRecordModel[];
};

export type BiomarkerWithLastRecord = BiomarkerModel & {
    lastRecord: BiomarkerRecordModel | null;
};

export type BiomarkerWithAverageRecord = BiomarkerModel & {
    averageRecord: BiomarkerRecordModel | null;
};

export const bioAgeMandatoryBiomarkers = [
    BiomarkerId.TotalCholesterol,
    BiomarkerId.BloodPressure,
    BiomarkerId.FastingGlucose,
    BiomarkerId.Weight
];

export const bioAgeOptionalBiomarkers = [
    BiomarkerId.Vo2Max,
    BiomarkerId.PulseRate
];

export const bioAgeRelevantBiomarkers = [
    ...bioAgeMandatoryBiomarkers,
    ...bioAgeOptionalBiomarkers
];

export const isBioAgeRelevantBiomarker = (biomarkerId: string) =>
    bioAgeRelevantBiomarkers.includes(biomarkerId as BiomarkerId);
