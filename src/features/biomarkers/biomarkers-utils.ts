import { TFunction } from "i18next";
import { GenderEnum, genderSchema } from "../../db/db-schemas";
import { createdAtSorterDesc } from "../../utils/date";
import { getLangFromLocale } from "../../utils/i18n/locales";
import { TimePeriod, TimePeriodType } from "../common/common-types";
import { StatusTagType } from "../common/components/StatusTag/StatusTag";
import { ERROR_CODE } from "../events/events-types";
import { trackError } from "../events/events-utils";
import { UserModel } from "../users/users-db-schemas";
import { getUserAge } from "../users/users-utils";
import {
    addFavouriteBiomarker,
    removeFavouriteBiomarker
} from "./biomarkers-api";
import { updateBiomarker } from "./biomarkers-db-queries";
import {
    BiomarkerI18n,
    biomarkerI18nSchema,
    BiomarkerModel,
    BiomarkerRecordModel,
    biomarkerSchema,
    BiomarkerUnitModel
} from "./biomarkers-db-schemas";
import {
    BiomarkerId,
    BiomarkerRecordStatus,
    BiomarkerWithRecords
} from "./biomarkers-types";

// TODO: move to DB
export const BODY_COMPOSITION_CATEGORIES = [
    "cardiovascular",
    "body_composition",
    "respiratory"
];

// TODO: move to DB
export const BLOOD_WORK_CATEGORIES = [
    "standard_biochemistry",
    "hematology",
    "hormones",
    "diabetology",
    "genetics",
    "metabolism",
    "immunology"
];

export const MIND_CATEGORIES = ["lifestyle"];

/**
 * Groups biomarker records by biomarker id
 * @param records - Array of biomarker records
 * @returns Object with biomarker id as key and array of records as value
 */
export const groupBiomarkerRecordsByBiomarkerId = (
    records: BiomarkerRecordModel[]
) => {
    return records.reduce(
        (acc, record) => {
            const existingRecords = acc[record.biomarkerId] || [];
            acc[record.biomarkerId] = [...existingRecords, record];
            return acc;
        },
        {} as Record<string, BiomarkerRecordModel[]>
    );
};

/**
 * Groups biomarkers by category
 * @param biomarkers - Array of biomarkers
 * @returns Object with category as key and array of biomarkers as value
 */
export const groupBiomarkersByCategory = <T extends BiomarkerModel>(
    biomarkers: T[]
): Record<string, T[]> => {
    return biomarkers.reduce(
        (acc, biomarker) => {
            const existingBiomarkers = acc[biomarker.category] || [];
            acc[biomarker.category] = [...existingBiomarkers, biomarker];
            return acc;
        },
        {} as Record<string, T[]>
    );
};

/**
 * Returns biomarker i18n
 * @param biomarker - Biomarker
 * @returns Biomarker i18n
 */
export const getBiomarkerI18n = (biomarker: BiomarkerModel): BiomarkerI18n => {
    try {
        return biomarkerI18nSchema.parse(biomarker.i18n);
    } catch {
        return {};
    }
};

/**
 * Returns biomarker name
 * @param biomarker - Biomarker
 * @param locale - Locale
 * @returns Biomarker name
 */
export const getBiomarkerName = (biomarker: BiomarkerModel, locale: string) => {
    const i18n = getBiomarkerI18n(biomarker);
    return (
        i18n[locale]?.title ||
        i18n[getLangFromLocale(locale)]?.title ||
        biomarker.name
    );
};

/**
 * Returns biomarker alt names
 * @param biomarker - Biomarker
 * @param locale - Locale
 * @returns Biomarker alt names
 */
export const getBiomarkerAltNames = (
    biomarker: BiomarkerModel,
    locale?: string
) => {
    const i18n = getBiomarkerI18n(biomarker);

    if (!locale) {
        return Object.values(i18n).flatMap((i18n) => i18n.altNames || []);
    }

    return (
        i18n[locale]?.altNames ||
        i18n[getLangFromLocale(locale)]?.altNames ||
        []
    );
};

export const getBiomarkerDescriptions = (
    biomarker: BiomarkerModel,
    locale?: string
) => {
    const i18n = getBiomarkerI18n(biomarker);

    const getAbout = () => {
        if (!locale) {
            return Object.values(i18n).at(0)?.about || "";
        }

        return (
            i18n[locale]?.about || i18n[getLangFromLocale(locale)]?.about || ""
        );
    };

    const getRanges = () => {
        if (!locale) {
            return Object.values(i18n).at(0)?.ranges || "";
        }

        return (
            i18n[locale]?.ranges ||
            i18n[getLangFromLocale(locale)]?.ranges ||
            ""
        );
    };

    const getRecommendations = () => {
        if (!locale) {
            return Object.values(i18n).at(0)?.recommendations || "";
        }

        return (
            i18n[locale]?.recommendations ||
            i18n[getLangFromLocale(locale)]?.recommendations ||
            ""
        );
    };

    return {
        about: getAbout(),
        ranges: getRanges(),
        recommendations: getRecommendations()
    };
};

type GetBiomarkerLimitsProps = {
    biomarker: BiomarkerModel;
    unit: string;
    gender: GenderEnum;
    age?: number;
};

/**
 * Returns biomarker limits
 * @param biomarker - Biomarker
 * @param unit - Unit
 * @param gender - Gender
 * @param age - Age
 * @returns Biomarker limits
 */
export const getBiomarkerLimits = ({
    biomarker,
    gender,
    unit,
    age
}: GetBiomarkerLimitsProps) => {
    const userLimit = biomarker.userLimits?.[unit];

    if (userLimit) {
        return userLimit;
    }

    try {
        return calculateLimitRange(biomarker, unit, gender, age);
    } catch (error) {
        return { min: undefined, max: undefined };
    }
};

/**
 * Returns biomarker value operators
 * @returns Array of biomarker value operators
 */
export const biomarkerValueOperators = [
    { value: ">", label: ">" },
    { value: "<", label: "<" },
    { value: "=", label: "=" }
];

type FormatBiomarkerRecordValueProps = {
    biomarkerId: string;
    value: number;
    valueOperator?: string;
};

export const formatBiomarkerRecordUnit = (unit: string) => {
    return unit === "-" || unit === "1" ? "" : unit;
};

/**
 * Formats biomarker record value
 * @param record - Biomarker record
 * @returns Formatted biomarker record value
 */
export const formatBiomarkerRecordValue = ({
    biomarkerId,
    value,
    valueOperator
}: FormatBiomarkerRecordValueProps) => {
    if (biomarkerId === BiomarkerId.BloodPressure) {
        const { systolic, diastolic } = decodeBloodPressureValue(value);
        return `${systolic} / ${diastolic}`;
    }

    const getFormattedValue = (biomarkerId: string, value: number) => {
        if (value === 0) {
            return 0;
        }

        if (Number.isInteger(value)) {
            return value;
        }

        const decimals =
            biomarkerId === BiomarkerId.SleepQuality ||
            biomarkerId === BiomarkerId.StressLevel
                ? 1
                : 2;

        return parseFloat(value.toFixed(decimals));
    };

    const formattedValue = getFormattedValue(biomarkerId, value);

    if (valueOperator && valueOperator !== "=") {
        return `${valueOperator} ${formattedValue}`;
    }

    return formattedValue;
};

export const formatBiomarkerRecord = (record: BiomarkerRecordModel) => {
    const value = formatBiomarkerRecordValue({
        biomarkerId: record.biomarkerId,
        value: record.value,
        valueOperator: record.valueOperator
    });

    const unit = formatBiomarkerRecordUnit(record.unitId);

    if (unit) {
        return `${value} ${unit}`;
    }

    return String(value);
};
/**
 * Returns biomarker unit key factory
 * @param unitKey - Unit key
 * @returns Biomarker unit key factory
 */
export const isBiomarkerUnitKeyFactory = (unitKey: string) => {
    const sanitizeUnit = (unit: string) => {
        return (
            unit
                // Convert ratio units (1/1 or I/I) to L/L standard format
                // These are different ways to express the same unit - liters per liter
                .replace(/^(1\/1|i\/i)$/i, "L/L")
                // Replace both µ (micro symbol) and μ (mu symbol) with 'u' for consistency
                // These are different Unicode characters that look similar but are not equal
                .replace(/µ|μ/g, "u")
                // Convert /1 to /l as they are equivalent in medical units (per liter)
                // This standardizes units like '10^9/1' to '10^9/l'
                .replace(/\/1$/, "/L")
                // Convert to lowercase for case-insensitive comparison
                .toLocaleLowerCase()
        );
    };

    return (biomarkerUnit: BiomarkerUnitModel) => {
        const isEqual = (unitA: string, unitB: string) => {
            return sanitizeUnit(unitA) === sanitizeUnit(unitB);
        };

        if (isEqual(unitKey, biomarkerUnit.id)) {
            return true;
        }

        const altNames = biomarkerUnit.alt_names || [];
        const names = [biomarkerUnit.name, ...altNames];

        return names.some((key) => isEqual(key, unitKey));
    };
};

/**
 * Parses biomarker
 * @param item - Item
 * @returns Parsed biomarker
 */
export const parseBiomarker = (item: unknown) => {
    const parseResult = biomarkerSchema
        .omit({
            syncStatus: true
        })
        .safeParse(item);

    if (!parseResult.success) {
        trackError({
            code: ERROR_CODE.BIOMARKER_PARSE_FAILED,
            payload: {
                error: parseResult.error.issues,
                item
            }
        });

        return null;
    }

    return parseResult.data;
};

/**
 * Calculates min and max for biomarker limit
 * @param biomarker - Biomarker
 * @param unit - Unit
 * @param gender - Gender
 * @param age - Age
 * @returns Biomarker limits
 */
const calculateLimitRange = (
    biomarker: BiomarkerModel,
    unit: string,
    gender: GenderEnum,
    age?: number
): { min: number; max: number } => {
    const limit = biomarker.limits?.find((limit) => {
        const baseMatch = limit.unitId === unit && limit.sex === gender;

        if (age) {
            return baseMatch && age >= limit.age.min && age <= limit.age.max;
        }

        return baseMatch;
    });

    if (!limit) {
        throw new Error(
            `No limits defined for unit: ${unit} and gender: ${gender} and age: ${age}`
        );
    }

    return {
        min: limit.min,
        max: limit.max
    };
};

export const isOffLimits = (
    record: BiomarkerRecordModel,
    biomarker: BiomarkerModel,
    userGender: GenderEnum,
    userAge?: number
): boolean => {
    if (biomarker.id === BiomarkerId.Vo2Max) {
        return userAge
            ? isVo2MaxOffLimits(record.value, userAge, userGender)
            : false;
    }

    // if there are no biomarker limits, the record is not off limits
    if (!biomarker.limits) {
        return false;
    }

    const limits = biomarker.limits.find(
        (limit) => limit.unitId === record.unitId && limit.sex === userGender
    );

    // if there are no limits for the unit, the record is not off limits
    if (!limits) {
        return false;
    }

    // if the user is other, we need to use male limits
    const gender =
        userGender === genderSchema.Enum.other
            ? genderSchema.Enum.male
            : userGender;

    const { min, max } = getBiomarkerLimits({
        biomarker,
        unit: record.unitId,
        gender,
        age: userAge
    });

    if (min === undefined || max === undefined) {
        return false;
    }

    if (biomarker.id === BiomarkerId.BloodPressure) {
        return isBloodPressureOffLimits(record.value, min, max);
    }

    return Number(record.value) < min || Number(record.value) > max;
};

export const getVO2MaxLimitMin = (gender: GenderEnum, age: number): number => {
    if (
        gender === genderSchema.Enum.male ||
        gender === genderSchema.Enum.other
    ) {
        if (age < 30) {
            return 34;
        } else if (age < 40) {
            return 31;
        } else if (age < 50) {
            return 27;
        } else if (age < 60) {
            return 25;
        } else {
            return 23;
        }
    }

    if (age < 30) {
        return 31;
    } else if (age < 40) {
        return 28;
    } else if (age < 50) {
        return 25;
    } else if (age < 60) {
        return 22;
    } else {
        return 21;
    }
};

const isVo2MaxOffLimits = (
    value: number,
    age: number,
    gender: GenderEnum
): boolean => {
    const min = getVO2MaxLimitMin(gender, age);

    if (value < min) {
        return true;
    }

    return false;
};

const BLOOD_PRESSURE_VALUE_DELIMITER = 1000;

/**
 * Encodes blood pressure value from the format { systolic: 120, diastolic: 80 } to the number format 120080
 * Examples:
 * - { systolic: 120, diastolic: 80 } -> 120_080
 * - { systolic: 120, diastolic: 8 } -> 120_008
 * @param systolic - Systolic value
 * @param diastolic - Diastolic value
 * @returns Blood pressure value as single number
 */
export const encodeBloodPressureValue = (
    systolic: number,
    diastolic: number
) => {
    // always make sure the values are numbers in the runtime otherwise results will be wrong
    return (
        Number(systolic) * BLOOD_PRESSURE_VALUE_DELIMITER + Number(diastolic)
    );
};

/**
 * Decodes blood pressure value from the single number format to { systolic: 120, diastolic: 80 }
 * Examples:
 * - 120_080 -> { systolic: 120, diastolic: 80 }
 * - 120_008 -> { systolic: 120, diastolic: 8 }
 * @param value - Blood pressure value as single number
 * @returns Object with systolic and diastolic values
 */
export const decodeBloodPressureValue = (value: number) => {
    return {
        // always make sure the value is a number in the runtime otherwise the results will be wrong
        systolic: Math.floor(Number(value) / BLOOD_PRESSURE_VALUE_DELIMITER),
        diastolic: Number(value) % BLOOD_PRESSURE_VALUE_DELIMITER
    };
};

/**
 * Checks if blood pressure value is off limits
 * @param value - Blood pressure value as single number
 * @param min - Minimum blood pressure value as single number
 * @param max - Maximum blood pressure value as single number
 * @returns True if blood pressure value is off limits, false otherwise
 */
export const isBloodPressureOffLimits = (
    value: number,
    min: number,
    max: number
): boolean => {
    const { systolic, diastolic } = decodeBloodPressureValue(value);

    const { systolic: systolicMin, diastolic: diastolicMin } =
        decodeBloodPressureValue(min);
    const { systolic: systolicMax, diastolic: diastolicMax } =
        decodeBloodPressureValue(max);

    return (
        systolic < systolicMin ||
        systolic > systolicMax ||
        diastolic < diastolicMin ||
        diastolic > diastolicMax
    );
};

/**
 * Normalizes text by removing diacritics and converting to lowercase
 * @param text - Text to normalize
 * @returns Normalized text without diacritics
 */
const normalizeText = (text: string): string => {
    return text
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
};

type FilterBiomarkerByQueryFactoryProps = {
    query: string;
    locale: string;
};

export const filterBiomarkerByQueryFactory =
    ({ locale, query }: FilterBiomarkerByQueryFactoryProps) =>
    (biomarker: BiomarkerModel) => {
        const name = getBiomarkerName(biomarker, locale);
        const altNames = getBiomarkerAltNames(biomarker, locale);

        const normalizedQuery = normalizeText(query);

        return (
            normalizeText(name).includes(normalizedQuery) ||
            altNames.some((altName) =>
                normalizeText(altName).includes(normalizedQuery)
            )
        );
    };

export const getLastBiomarkerRecord = (
    records: BiomarkerRecordModel[],
    offset = 0
): BiomarkerRecordModel | undefined => {
    return records.sort(createdAtSorterDesc)[offset] || undefined;
};

/**
 * Filters biomarker records to include only those within a specified time period.
 *
 * This function calculates a date range based on the provided time period configuration
 * and returns all records that fall within that range. The time period is calculated
 * backwards from the current date/time.
 *
 * @param records - Array of biomarker records to filter
 * @param timePeriod - Time period configuration object with the following properties:
 *   - type: The unit of time (days, weeks, months, or years)
 *   - count: Number of time units to include in the period (defaults to 1 if not provided)
 *   - offset: Optional number of time units to offset backwards from current date (defaults to 0)
 *
 * @returns Array of biomarker records that fall within the specified time period
 *
 * @example
 * // Get records from the last 2 weeks
 * const lastTwoWeeks = getBiomarkerRecordsByTimePeriod(records, {
 *   type: TimePeriodType.Weeks,
 *   count: 2
 * });
 *
 * @example
 * // Get records from 1 month ago (skipping current month)
 * const lastMonth = getBiomarkerRecordsByTimePeriod(records, {
 *   type: TimePeriodType.Months,
 *   count: 1,
 *   offset: 1
 * });
 *
 * @example
 * // Get records from the last 30 days
 * const last30Days = getBiomarkerRecordsByTimePeriod(records, {
 *   type: TimePeriodType.Days,
 *   count: 30
 * });
 *
 * @remarks
 * - The function uses the record's `createdAt` field for date comparison
 * - Date calculations start from the current date/time and work backwards
 * - The end date is calculated first using the offset, then the start date is calculated by subtracting the count
 * - Records are included if their creation date is >= startDate AND <= endDate
 * - For months and years, the function uses JavaScript's built-in date methods which handle month/year boundaries automatically
 * - Time zone considerations: Uses local time zone of the execution environment
 */
export const getBiomarkerRecordsByTimePeriod = (
    records: BiomarkerRecordModel[],
    timePeriod: TimePeriod
): BiomarkerRecordModel[] => {
    const now = new Date();

    const startDate = new Date(now);
    const endDate = new Date(now);

    const getEndDateShift = (count: number) => {
        return count * (timePeriod.count ?? 1) * (timePeriod.offset ?? 0);
    };

    const getStartDateShift = (count: number) => {
        return count * (timePeriod.count ?? 1);
    };

    switch (timePeriod.type) {
        case TimePeriodType.Days:
            // Calculate date range in days (e.g., last 7 days, last 30 days)
            endDate.setDate(now.getDate() - getEndDateShift(1));
            startDate.setDate(
                now.getDate() - getEndDateShift(1) - getStartDateShift(1)
            );
            break;
        case TimePeriodType.Weeks:
            // Calculate date range in weeks (e.g., last 2 weeks = 14 days)
            endDate.setDate(now.getDate() - getEndDateShift(7));
            startDate.setDate(
                now.getDate() - getEndDateShift(7) - getStartDateShift(7)
            );
            break;
        case TimePeriodType.Months:
            // Calculate date range in months (handles variable month lengths automatically)
            endDate.setMonth(now.getMonth() - getEndDateShift(1));
            startDate.setMonth(
                now.getMonth() - getEndDateShift(7) - getStartDateShift(1)
            );
            break;
        case TimePeriodType.Years:
            // Calculate date range in years (handles leap years automatically)
            endDate.setFullYear(now.getFullYear() - getEndDateShift(1));
            startDate.setFullYear(
                now.getFullYear() - getEndDateShift(7) - getStartDateShift(1)
            );
            break;
    }

    return records.filter((record) => {
        const recordDate = new Date(record.createdAt);
        return recordDate >= startDate && recordDate <= endDate;
    });
};

/**
 * Calculates the average value of biomarker records within a specified time period.
 *
 * This function filters records by the given time period and computes the arithmetic mean
 * of their values. It returns a synthetic record object with the average value while
 * preserving other properties from the first record in the filtered set.
 *
 * @param records - Array of biomarker records to process
 * @param timePeriod - Time period configuration object with the following properties:
 *   - type: The unit of time (days, weeks, months, or years)
 *   - count: Number of time units to include in the period
 *   - offset: Optional number of time units to offset backwards from current date
 *
 * @returns A synthetic biomarker record with the average value, or undefined if no records
 *          exist within the specified time period. The returned record contains:
 *          - All properties from the first record in the filtered set
 *          - value: The calculated arithmetic mean of all record values in the period
 *
 * @example
 * // Calculate average glucose levels over the last 2 weeks
 * const avgGlucose = getBiomarkerAverageRecord(glucoseRecords, {
 *   type: TimePeriodType.Weeks,
 *   count: 2
 * });
 * // Returns: { ...firstRecord, value: 95.5 } (example average)
 *
 * @example
 * // Calculate average blood pressure from last month
 * const avgBP = getBiomarkerAverageRecord(bpRecords, {
 *   type: TimePeriodType.Months,
 *   count: 1
 * });
 *
 * @example
 * // Calculate average cholesterol from 3 months ago
 * const avgCholesterol = getBiomarkerAverageRecord(cholesterolRecords, {
 *   type: TimePeriodType.Months,
 *   count: 1,
 *   offset: 3
 * });
 *
 * @remarks
 * - Returns undefined if no records exist within the specified time period
 * - The average calculation uses simple arithmetic mean (sum of values / count of records)
 * - All metadata (biomarkerId, unitId, createdAt, etc.) is inherited from the first record
 * - Only the `value` property is replaced with the calculated average
 * - For blood pressure records, the average is calculated on the encoded value
 * - This function is useful for creating trend data and smoothing out variations
 * - The synthetic record maintains the same structure as original records for consistency
 *
 * @see getBiomarkerRecordsByTimePeriod - Used internally to filter records by time period
 */
export const getBiomarkerAverageRecord = (
    records: BiomarkerRecordModel[],
    timePeriod: TimePeriod
): BiomarkerRecordModel | undefined => {
    const recordsByTimePeriod = getBiomarkerRecordsByTimePeriod(
        records,
        timePeriod
    );

    if (recordsByTimePeriod.length === 0) {
        return undefined;
    }

    const averageValue =
        recordsByTimePeriod.reduce((acc, record) => {
            return acc + record.value;
        }, 0) / recordsByTimePeriod.length;

    return {
        ...recordsByTimePeriod[0],
        value: averageValue
    };
};

export const isBorderLineValue = (value: number, limit: number) => {
    if (!limit) return false;

    const margin = limit * 0.05; // 5% of the limit
    const difference = Math.abs(value - limit);

    return difference <= margin;
};

type GetBiomarkerRecordStatusProps = {
    biomarker: BiomarkerModel;
    record: BiomarkerRecordModel;
    user: UserModel;
};

export const getBiomarkerRecordStatus = ({
    biomarker,
    record,
    user
}: GetBiomarkerRecordStatusProps) => {
    const { min, max } = getBiomarkerLimits({
        biomarker,
        unit: record.unitId,
        gender: user.gender,
        age: getUserAge(user.birthDate)
    });

    if (max !== undefined && record.value > max) {
        return isBorderLineValue(record.value, max)
            ? BiomarkerRecordStatus.BorderlineHigh
            : BiomarkerRecordStatus.High;
    }

    if (min !== undefined && record.value < min) {
        return isBorderLineValue(record.value, min)
            ? BiomarkerRecordStatus.BorderlineLow
            : BiomarkerRecordStatus.Low;
    }

    if (
        min !== undefined &&
        max !== undefined &&
        record.value >= min &&
        record.value <= max
    ) {
        return BiomarkerRecordStatus.Normal;
    }

    return BiomarkerRecordStatus.Unknown;
};

type GetBiomarkerRecordTargetProps = {
    biomarker: BiomarkerModel;
    record: BiomarkerRecordModel;
    user: UserModel;
};

export const getBiomarkerRecordTarget = ({
    biomarker,
    record,
    user
}: GetBiomarkerRecordTargetProps) => {
    const { min, max } = getBiomarkerLimits({
        biomarker,
        unit: record.unitId,
        gender: user.gender,
        age: getUserAge(user.birthDate)
    });

    if (max && record.value > max) {
        return formatBiomarkerRecord({
            ...record,
            value: max,
            valueOperator: "<"
        });
    }

    if (min && record.value < min) {
        return formatBiomarkerRecord({
            ...record,
            value: min,
            valueOperator: ">"
        });
    }

    return null;
};

export const getBiomarkerTimePeriod = (
    biomarkerId: string
): TimePeriod | undefined => {
    if (
        biomarkerId === BiomarkerId.StressLevel ||
        biomarkerId === BiomarkerId.SleepQuality
    ) {
        return { type: TimePeriodType.Weeks, count: 3 } as const;
    }

    return undefined;
};

export const hasBiomarkerValueOperatorOptions = (biomarkerId: string) => {
    const STRICT_BIOMARKERS: string[] = [
        BiomarkerId.BloodPressure,
        BiomarkerId.StressLevel,
        BiomarkerId.SleepQuality
    ];

    return !STRICT_BIOMARKERS.includes(biomarkerId);
};

export const getBiomarkerValueOptionsFactory =
    (t: TFunction) => (biomarkerId: string) => {
        if (biomarkerId === BiomarkerId.StressLevel) {
            return [
                { value: "0", label: t("stressLevel.value.0") },
                { value: "2", label: t("stressLevel.value.2") },
                { value: "5", label: t("stressLevel.value.5") }
            ];
        }

        if (biomarkerId === BiomarkerId.SleepQuality) {
            return [
                { value: "1", label: t("sleepQuality.value.1") },
                { value: "3", label: t("sleepQuality.value.3") },
                { value: "5", label: t("sleepQuality.value.5") }
            ];
        }

        return undefined;
    };

export type BiomarkerMetrics = {
    biomarkerId: string;
    name: string;
    value?: number;
    prevValue?: number;
    unit?: string;
    status?: StatusTagType;
};

type GetBiomarkerMetricsProps = {
    biomarker: BiomarkerModel;
    record?: BiomarkerRecordModel | null;
    prevRecord?: BiomarkerRecordModel | null;
    defaultUnit?: string;
};

type GetBiomarkerMetricsFactoryProps = {
    user: UserModel;
    locale: string;
};

export const getBiomarkerMetricsFactory =
    ({ user, locale }: GetBiomarkerMetricsFactoryProps) =>
    ({
        biomarker,
        record,
        prevRecord,
        defaultUnit
    }: GetBiomarkerMetricsProps): BiomarkerMetrics => {
        const getStatus = (
            biomarker?: BiomarkerModel | null,
            record?: BiomarkerRecordModel | null
        ) => {
            if (!biomarker || !record || !user) {
                return undefined;
            }

            return getBiomarkerRecordStatus({
                biomarker,
                record,
                user
            });
        };

        const getUnit = (record?: BiomarkerRecordModel | null) => {
            if (!record) {
                return undefined;
            }
            return formatBiomarkerRecordUnit(record.unitId) || defaultUnit;
        };

        return {
            biomarkerId: biomarker?.id,
            name: getBiomarkerName(biomarker, locale),
            value: record?.value,
            prevValue: prevRecord?.value,
            unit: getUnit(record),
            status: getStatus(biomarker, record)
        };
    };

export const toggleBiomarkerFavourite = async (biomarker: BiomarkerModel) => {
    const prevValue = biomarker.isFavourite;
    try {
        await updateBiomarker({
            id: biomarker.id,
            isFavourite: !prevValue
        });

        return prevValue
            ? await removeFavouriteBiomarker(biomarker.id)
            : await addFavouriteBiomarker(biomarker.id);
    } catch (error) {
        await updateBiomarker({
            id: biomarker.id,
            isFavourite: prevValue
        });
    }
};

/**
 * Checks if there are any old bloodwork records in the given biomarkers.
 * A bloodwork record is considered old if it was created more than 3 months ago.
 * If there are no blood biomarkers, it returns false.
 * @param biomarkers - Array of biomarkers to check
 * @returns True if all blood biomarkers have old records, false otherwise
 */
export const hasOldBloodwork = (
    biomarkers: BiomarkerWithRecords[]
): boolean => {
    const monthsAgo = 6;
    const threeMonthsAgo = new Date();
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - monthsAgo);
    const bloodBiomarkers = biomarkers.filter((biomarker) =>
        BLOOD_WORK_CATEGORIES.includes(biomarker.category)
    );

    if (bloodBiomarkers.length === 0) {
        return false;
    }

    return bloodBiomarkers.every((biomarker) =>
        biomarker.records.every(
            (record) => new Date(record.createdAt) < threeMonthsAgo
        )
    );
};
