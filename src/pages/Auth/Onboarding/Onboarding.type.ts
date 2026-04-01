import {
    GenderEnum,
    HeightUnitEnum,
    WeightUnitEnum
} from "../../../db/db-schemas";

export type UserJobType = "sedentary" | "mixed" | "active";
export type UserSleepType = "under6" | "6to7" | "7to8" | "8to9" | "over9";
export type UserSmokeType = "never" | "occasional" | "regular";
export type UserDietType =
    | "everything"
    | "vegetarian"
    | "vegan"
    | "pescatarian"
    | "carnivore"
    | "other";

type RecommendedBiomarkerType = "vitamins" | "hormones" | "lipids";

export interface OnboardingUserData {
    name?: string;
    birthDate?: string;
    gender?: GenderEnum;
    weight?: number;
    weightUnits?: WeightUnitEnum;
    height?: number;
    heightUnits?: HeightUnitEnum;
    hasAccount?: boolean;
    country?: string;
    stressLevel?: number;
    recommendedBiomarkersToTrack?: Record<RecommendedBiomarkerType, string[]>;
    aboutUser?: {
        journalReminderTime?: string;
        jobType?: UserJobType;
        sleep?: UserSleepType;
        smoke?: UserSmokeType;
        diet?: UserDietType;
    };
}
