import { calculateBmi } from "../../components/Form/BMI/Bmi";
import { genderSchema } from "../../db/db-schemas";
import { createdAtSorterDesc } from "../../utils/date";
import { UserModel } from "../users/users-db-schemas";
import { getUserAge } from "../users/users-utils";
import { BiomarkerRecordModel } from "./biomarkers-db-schemas";
import { BiomarkerId } from "./biomarkers-types";
import { decodeBloodPressureValue } from "./biomarkers-utils";

const calculateRangeValue = (
    value: number,
    min: number,
    max: number,
    rangeMin: number,
    rangeMax: number
): number => {
    const offset = Math.min(Math.max(value - min, 0), max - min);
    const range = rangeMax - rangeMin;
    return parseFloat((rangeMin + (offset / (max - min)) * range).toFixed(1));
};

/**
 * Returns years to add or subtract based on blood pressure values
 * Depends on age and blood pressure values
 * Can add up to 5 years
 * Can subtract up to 3 years
 */
export const bloodPressureEffect = (
    age: number,
    sys: number,
    dia: number
): number => {
    // Low blood pressure effects
    if (sys < 95 || dia < 55) {
        return 1; // Add 1 year for low blood pressure
    } else if (sys < 100 || dia < 60) {
        const value = Math.abs(dia - 60) > Math.abs(sys - 100) ? dia : sys;
        const rangeMin = value === dia ? 55 : 95;
        const rangeMax = value === dia ? 60 : 100;
        return calculateRangeValue(value, rangeMin, rangeMax, 0.9, 0.1);
    }

    if (sys >= 160 || dia >= 100) {
        const value = Math.abs(dia - 100) > Math.abs(sys - 160) ? dia : sys;
        const rangeMin = value === dia ? 100 : 160;
        const rangeMax = value === dia ? 110 : 180;
        return calculateRangeValue(value, rangeMin, rangeMax, 4, 5);
    } else if (sys >= 140 || dia >= 90) {
        const value = Math.abs(dia - 90) > Math.abs(sys - 140) ? dia : sys;
        const rangeMin = value === dia ? 90 : 140;
        const rangeMax = value === dia ? 100 : 160;
        return calculateRangeValue(value, rangeMin, rangeMax, 3, 4);
    } else if (sys >= 130 || dia >= 85) {
        const value = Math.abs(dia - 85) > Math.abs(sys - 130) ? dia : sys;
        const rangeMin = value === dia ? 85 : 130;
        const rangeMax = value === dia ? 90 : 139;
        return calculateRangeValue(value, rangeMin, rangeMax, 0.1, 2.9);
    } else if (sys >= 120 || dia >= 80) {
        return 0; // Normal blood pressure has no impact
    } else {
        // Perfect blood pressure for age
        if (age >= 50 && sys <= 115 && dia <= 75) {
            const value = Math.abs(dia - 75) > Math.abs(sys - 115) ? dia : sys;
            const rangeMin = value === dia ? 70 : 110;
            const rangeMax = value === dia ? 75 : 115;
            return calculateRangeValue(value, rangeMin, rangeMax, -3, -2);
        } else if (age >= 40 && sys <= 120 && dia <= 80) {
            const value = Math.abs(dia - 80) > Math.abs(sys - 120) ? dia : sys;
            const rangeMin = value === dia ? 75 : 115;
            const rangeMax = value === dia ? 80 : 120;
            return calculateRangeValue(value, rangeMin, rangeMax, -2, -1);
        } else if (age >= 30 && age < 40 && sys <= 120 && dia <= 80) {
            const value = Math.abs(dia - 80) > Math.abs(sys - 120) ? dia : sys;
            const rangeMin = value === dia ? 61 : 101;
            const rangeMax = value === dia ? 80 : 120;
            return calculateRangeValue(value, rangeMin, rangeMax, -1, 0);
        } else if (age < 30) {
            return 0; // No lowering of age for younger individuals
        }
    }

    return 0; // Default case, no impact
};

export function restingHeartRateEffect(age: number, rhr: number): number {
    if (rhr < 40 || rhr > 110) return +3; // extreme values can indicate illness or arrhythmia

    // age-appropriate categories
    const isElite = rhr < 60;
    const isNormal = rhr >= 60 && rhr <= 75;
    const isElevated = rhr > 75 && rhr <= 85;
    const isHigh = rhr > 85;

    // elite athletes typically have lower resting heart rates
    if (isElite) {
        if (age >= 60) return calculateRangeValue(rhr, 40, 60, -3, 0);
        if (age >= 45) return calculateRangeValue(rhr, 40, 60, -2, 0);
        if (age >= 30) return calculateRangeValue(rhr, 40, 60, -1, 0);
        return 0; // young people typically have lower resting heart rates
    }

    // Normal resting heart rate
    if (isNormal) return 0;

    // Elevated heart rate
    if (isElevated) return calculateRangeValue(rhr, 75, 85, 0, +1);

    // High blood pressure
    if (isHigh) return calculateRangeValue(rhr, 85, 110, +1, +2);

    return 0;
}

export function bmiEffect(age: number, bmi: number): number {
    if (bmi < 14 || bmi > 45) return +3; // extreme values can indicate illness or malnutrition

    const isUnderweight = bmi < 18.5;
    const isNormal = bmi >= 18.5 && bmi < 25;
    const isOverweight = bmi >= 25 && bmi < 30;
    const isObese = bmi >= 30 && bmi < 35;
    const isVeryObese = bmi >= 35;

    // Normal BMI
    if (isNormal) {
        if (age >= 60) return calculateRangeValue(bmi, 18.5, 25, -2, 0);
        if (age >= 45) return calculateRangeValue(bmi, 18.5, 25, -1, 0);
        if (age >= 30) return calculateRangeValue(bmi, 18.5, 25, -0.5, 0);
        return 0; // for younger individuals, normal BMI is expected
    }

    // Underweight
    if (isUnderweight) return calculateRangeValue(bmi, 14, 18.5, +1, +3);

    // Overweight
    if (isOverweight) {
        if (age < 30) return calculateRangeValue(bmi, 25, 30, +1, +1.5);
        if (age < 60) return calculateRangeValue(bmi, 25, 30, +0.5, +1);
        return calculateRangeValue(bmi, 25, 30, 0, +0.5); // for older individuals, overweight is less impactful
    }

    // Obesity
    if (isObese) return calculateRangeValue(bmi, 30, 35, +2, +3);
    if (isVeryObese) return calculateRangeValue(bmi, 35, 45, +3, +3);

    return 0;
}

export function cholesterolEffect(
    age: number,
    cholesterolValue: number,
    unit: "mg/dL" | "mmol/L"
): number {
    // Convert cholesterol value to mg/dL if it's in mmol/L
    const cholesterolMg =
        unit === "mmol/L" ? cholesterolValue * 38.67 : cholesterolValue;

    if (cholesterolMg < 100 || cholesterolMg > 280) return +3; // Extreme values can indicate illness or risk of heart disease

    const isLow = cholesterolMg < 125;
    const isNormal = cholesterolMg >= 125 && cholesterolMg <= 200;
    const isBorderlineHigh = cholesterolMg > 200 && cholesterolMg <= 240;
    const isHigh = cholesterolMg > 240;

    // Low cholesterol
    if (isLow) return calculateRangeValue(cholesterolMg, 100, 125, 0, +1);

    // Normal cholesterol
    // For normal cholesterol, we consider age to adjust the impact
    if (isNormal) {
        if (age >= 60)
            return calculateRangeValue(cholesterolMg, 125, 200, -2, 0);
        if (age >= 45)
            return calculateRangeValue(cholesterolMg, 125, 200, -1, 0);
        return calculateRangeValue(cholesterolMg, 125, 200, 0, 0); // For individuals under 45, normal cholesterol is considered the baseline
    }

    // Borderline high
    if (isBorderlineHigh)
        return calculateRangeValue(cholesterolMg, 200, 240, +1, +2);

    // High cholesterol
    if (isHigh) return calculateRangeValue(cholesterolMg, 240, 280, +2, +3);

    return 0;
}

export function glucoseFastingEffect(
    age: number,
    glucose: number,
    unit: "mg/dL" | "mmol/L"
): number {
    // Convert glucose value to mmol/L if it's in mg/dL
    const glucoseMmol = unit === "mg/dL" ? glucose / 18.0 : glucose;

    // Safety check for extreme values
    if (glucoseMmol < 3.0 || glucoseMmol > 11.0) return 3;

    const isLow = glucoseMmol < 3.9;
    const isNormal = glucoseMmol >= 3.9 && glucoseMmol <= 5.6;
    const isPrediabetes = glucoseMmol > 5.6 && glucoseMmol < 7.0;
    const isDiabetes = glucoseMmol >= 7.0;

    // Low glucose – risk of hypoglycemia
    if (isLow) return calculateRangeValue(glucoseMmol, 3.0, 3.9, +1, 0);

    // Normal – potential decrease in bio age
    if (isNormal) {
        if (age >= 60) return calculateRangeValue(glucoseMmol, 3.9, 5.6, -2, 0);
        if (age >= 45) return calculateRangeValue(glucoseMmol, 3.9, 5.6, -1, 0);
        return calculateRangeValue(glucoseMmol, 3.9, 5.6, 0, 0);
    }

    // Prediabetes
    if (isPrediabetes)
        return calculateRangeValue(glucoseMmol, 5.6, 7.0, +1, +2);

    // Diabetes
    if (isDiabetes) return calculateRangeValue(glucoseMmol, 7.0, 11.0, +2, +3);

    return 0;
}

export function vo2maxEffect(
    age: number,
    vo2max: number, // ml/kg/min
    sex: "male" | "female"
): number {
    type Threshold = { minAge: number; low: number; excellent: number };
    const lowBuffer = 5;

    const maleThresholds: Threshold[] = [
        { minAge: 60, low: 27, excellent: 42 },
        { minAge: 50, low: 29, excellent: 44 },
        { minAge: 40, low: 31, excellent: 46 },
        { minAge: 30, low: 33, excellent: 48 },
        { minAge: 0, low: 35, excellent: 50 }
    ];

    const femaleThresholds: Threshold[] = [
        { minAge: 60, low: 22, excellent: 37 },
        { minAge: 50, low: 24, excellent: 39 },
        { minAge: 40, low: 26, excellent: 41 },
        { minAge: 30, low: 28, excellent: 43 },
        { minAge: 0, low: 30, excellent: 45 }
    ];

    const thresholds = sex === "male" ? maleThresholds : femaleThresholds;
    const range = thresholds.find((t) => age >= t.minAge) || {
        minAge: 0,
        low: 0,
        excellent: 0
    };

    if (vo2max < range.low - lowBuffer) return 3; // low fitness
    if (vo2max > range.excellent) return -3; // excellent fitness

    if (vo2max >= range.low && vo2max <= range.excellent)
        return calculateRangeValue(vo2max, range.low, range.excellent, 0, -3);

    if (vo2max >= range.low - lowBuffer && vo2max < range.low) {
        return calculateRangeValue(
            vo2max,
            range.low - lowBuffer,
            range.low,
            +3,
            0
        );
    }

    return 0; // normal – neutral impact
}

/**
 * Calculates bio age
 * @param records - Array of biomarker records
 * @param user - User
 * @returns Bio age
 */
export const calculateBioAge = (
    records: BiomarkerRecordModel[],
    user?: UserModel
): number | null => {
    if (!user) {
        return null;
    }
    const sortedRecords = records.sort(createdAtSorterDesc);

    // Defining the biomarkers we need for bio age calculation
    const cholesterol = sortedRecords.find(
        (record) => record.biomarkerId === BiomarkerId.TotalCholesterol
    );
    const bloodPressure = sortedRecords.find(
        (record) => record.biomarkerId === BiomarkerId.BloodPressure
    );
    const pulseRate = sortedRecords.find(
        (record) => record.biomarkerId === BiomarkerId.PulseRate
    );

    const fastingGlucose = sortedRecords.find(
        (record) => record.biomarkerId === BiomarkerId.FastingGlucose
    );
    const vo2max = sortedRecords.find(
        (record) => record.biomarkerId === BiomarkerId.Vo2Max
    );
    const weight = sortedRecords.find(
        (record) => record.biomarkerId === BiomarkerId.Weight
    );
    const { systolic: sys, diastolic: dia } = decodeBloodPressureValue(
        bloodPressure?.value ?? 0
    );

    // If any of the required biomarkers are missing, we cannot calculate bio age
    if (
        !cholesterol ||
        !fastingGlucose ||
        !sys ||
        !dia ||
        !user.birthDate ||
        !user.height ||
        !weight
    ) {
        console.warn(
            "Missing required biomarker records for bio age calculation: ",
            !cholesterol ? "cholesterol" : "",
            !fastingGlucose ? "fastingGlucose" : "",
            !sys ? "systolic" : "",
            !dia ? "diastolic" : "",
            !user.birthDate ? "birthDate" : "",
            !user.height ? "height" : "",
            !weight ? "weight" : ""
        );
        return null;
    }

    // Defining values
    const gender =
        user.gender === genderSchema.Enum.other
            ? genderSchema.Enum.male
            : user.gender || genderSchema.Enum.male;
    const age: number = getUserAge(user.birthDate);
    const bmi = calculateBmi(
        user.height,
        weight.value,
        user.weightUnits
    ) as number;
    const cholesterolValue = cholesterol.value as number;
    const fastingGlucoseValue = fastingGlucose.value as number;
    const vo2maxValue = vo2max?.value as number;

    const bloodPressureEffectValue = bloodPressureEffect(age, sys, dia);

    const bmiEffectValue = bmiEffect(age, bmi);

    const cholesterolEffectValue = cholesterolEffect(
        age,
        cholesterolValue,
        cholesterol.unitId as "mg/dL" | "mmol/L"
    );

    const fastingGlucoseEffectValue = glucoseFastingEffect(
        age,
        fastingGlucoseValue,
        fastingGlucose.unitId as "mg/dL" | "mmol/L"
    );

    // Optional
    const restingHeartRateEffectValue = pulseRate?.value
        ? restingHeartRateEffect(age, pulseRate?.value as number)
        : 0;

    const vo2maxEffectValue = vo2maxValue
        ? vo2maxEffect(age, vo2maxValue, gender)
        : 0;

    const resultAge =
        age +
        bloodPressureEffectValue +
        restingHeartRateEffectValue +
        bmiEffectValue +
        cholesterolEffectValue +
        fastingGlucoseEffectValue +
        vo2maxEffectValue;

    return Math.round(resultAge * 10) / 10; // Round to one decimal place
};
