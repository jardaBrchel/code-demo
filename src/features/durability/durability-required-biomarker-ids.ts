/**
 * Biomarker IDs used by the durability calculator on the API.
 * Keep in sync with `anti-age-club-api/src/features/durability/durability-constants.ts`.
 *
 * - Blood: all IDs in `BLOOD_REQUIRED_BIOMARKER_IDS` must have records for the blood section.
 * - Mind / breath: biomarkers from `MIND_BIOMARKERS` and `BREATH_BIOMARKERS` configs.
 */

/** Required blood-lab biomarkers (gate for `calculateBloodSection`) */
export const DURABILITY_BLOOD_REQUIRED_BIOMARKER_IDS: readonly string[] = [
    "fasting_glucose",
    "ldl_cholesterol",
    "hdl_cholesterol",
    "triglycerides",
    "alt",
    "ast",
    "creatinine"
];

/** Mind section (`calculateMindSection`) */
export const DURABILITY_MIND_BIOMARKER_IDS: readonly string[] = [
    "stress_level",
    "sleep_quality"
];

/** Required for breath section score (`calculateBreathSection` returns null if missing) */
export const DURABILITY_BREATH_REQUIRED_BIOMARKER_IDS: readonly string[] = [
    "co2_tolerance"
];

/** All breath biomarkers (required) — use for lookups / Dexie */
export const DURABILITY_BREATH_BIOMARKER_IDS: readonly string[] = [
    ...DURABILITY_BREATH_REQUIRED_BIOMARKER_IDS
];
