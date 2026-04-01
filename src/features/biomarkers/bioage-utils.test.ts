import { UserModel } from "../users/users-db-schemas";
import {
    bloodPressureEffect,
    restingHeartRateEffect,
    bmiEffect,
    cholesterolEffect,
    glucoseFastingEffect,
    vo2maxEffect,
    calculateBioAge
} from "./bioage-utils";
import { BiomarkerRecordModel } from "./biomarkers-db-schemas";
import { BiomarkerId } from "./biomarkers-types";

const AGE_OFFSET = 40; // Assuming a base age of 40 for testing

describe("utils/calculateBioAge", () => {
    const mockUser: UserModel = {
        id: "user1",
        name: "Test User",
        birthDate: new Date(
            new Date().setFullYear(new Date().getFullYear() - AGE_OFFSET)
        )
            .toISOString()
            .split("T")[0],
        height: 180,
        heightUnits: "cm",
        weight: 75,
        weightUnits: "kg",
        gender: "male",
        createdAt: "2020-01-01",
        updatedAt: "2025-01-01",
        syncStatus: "pushed",
        isArchived: false,
        weekStart: 1
    };

    test("should return unmodified bio age when all biomarkers are in normal range", () => {
        const mockRecords: BiomarkerRecordModel[] = [
            {
                biomarkerId: BiomarkerId.TotalCholesterol,
                value: 200,
                unitId: "mg/dL",
                createdAt: "2025-01-01",
                updatedAt: "2025-01-02",
                syncStatus: "pushed",
                isArchived: false,
                id: "record1"
            },
            {
                biomarkerId: BiomarkerId.BloodPressure,
                value: 120080,
                unitId: "mmHg",
                createdAt: "2025-01-01",
                updatedAt: "2025-01-02",
                syncStatus: "pushed",
                isArchived: false,
                id: "record2"
            },
            {
                biomarkerId: BiomarkerId.FastingGlucose,
                value: 90,
                unitId: "mg/dL",
                createdAt: "2025-01-01",
                updatedAt: "2025-01-02",
                syncStatus: "pushed",
                isArchived: false,
                id: "record3"
            },
            {
                biomarkerId: BiomarkerId.Weight,
                value: 75,
                unitId: "kg",
                createdAt: "2025-01-01",
                updatedAt: "2025-01-02",
                syncStatus: "pushed",
                isArchived: false,
                id: "record4"
            }
        ];

        const bioAge = calculateBioAge(mockRecords, mockUser);
        expect(bioAge).toBe(39.9); // Should be close to 40, considering the age offset
    });

    test("should return lower bio age when biomarkers indicate excellent health", () => {
        const mockRecords: BiomarkerRecordModel[] = [
            {
                biomarkerId: BiomarkerId.TotalCholesterol,
                value: 125,
                unitId: "mg/dL",
                createdAt: "2025-01-01",
                updatedAt: "2025-01-02",
                syncStatus: "pushed",
                isArchived: false,
                id: "record1"
            },
            {
                biomarkerId: BiomarkerId.BloodPressure,
                value: 110070,
                unitId: "mmHg",
                createdAt: "2025-01-01",
                updatedAt: "2025-01-02",
                syncStatus: "pushed",
                isArchived: false,
                id: "record2"
            },
            {
                biomarkerId: BiomarkerId.FastingGlucose,
                value: 85,
                unitId: "mg/dL",
                createdAt: "2025-01-01",
                updatedAt: "2025-01-02",
                syncStatus: "pushed",
                isArchived: false,
                id: "record3"
            },
            {
                biomarkerId: BiomarkerId.Weight,
                value: 70,
                unitId: "kg",
                createdAt: "2025-01-01",
                updatedAt: "2025-01-02",
                syncStatus: "pushed",
                isArchived: false,
                id: "record4"
            },
            {
                biomarkerId: BiomarkerId.Vo2Max,
                value: 50,
                unitId: "ml/kg/min",
                createdAt: "2025-01-01",
                updatedAt: "2025-01-02",
                syncStatus: "pushed",
                isArchived: false,
                id: "record5"
            }
        ];

        const bioAge = calculateBioAge(mockRecords, mockUser);
        expect(bioAge).toBe(34.7);
    });

    test("should return higher bio age when biomarkers indicate poor health", () => {
        const mockRecords: BiomarkerRecordModel[] = [
            {
                biomarkerId: BiomarkerId.TotalCholesterol,
                value: 250,
                unitId: "mg/dL",
                createdAt: "2025-01-01",
                updatedAt: "2025-01-02",
                syncStatus: "pushed",
                isArchived: false,
                id: "record1"
            },
            {
                biomarkerId: BiomarkerId.BloodPressure,
                value: 160100,
                unitId: "mmHg",
                createdAt: "2025-01-01",
                updatedAt: "2025-01-02",
                syncStatus: "pushed",
                isArchived: false,
                id: "record2"
            },
            {
                biomarkerId: BiomarkerId.FastingGlucose,
                value: 130,
                unitId: "mg/dL",
                createdAt: "2025-01-01",
                updatedAt: "2025-01-02",
                syncStatus: "pushed",
                isArchived: false,
                id: "record3"
            },
            {
                biomarkerId: BiomarkerId.Weight,
                value: 90,
                unitId: "kg",
                createdAt: "2025-01-01",
                updatedAt: "2025-01-02",
                syncStatus: "pushed",
                isArchived: false,
                id: "record4"
            }
        ];

        const bioAge = calculateBioAge(mockRecords, mockUser);
        expect(bioAge).toBe(49.2);
    });

    test("should calculate bio age using only necessary biomarkers", () => {
        const mockRecords: BiomarkerRecordModel[] = [
            {
                biomarkerId: BiomarkerId.TotalCholesterol,
                value: 150,
                unitId: "mg/dL",
                createdAt: "2025-01-01",
                updatedAt: "2025-01-02",
                syncStatus: "pushed",
                isArchived: false,
                id: "record1"
            },
            {
                biomarkerId: BiomarkerId.BloodPressure,
                value: 130080,
                unitId: "mmHg",
                createdAt: "2025-01-01",
                updatedAt: "2025-01-02",
                syncStatus: "pushed",
                isArchived: false,
                id: "record2"
            },
            {
                biomarkerId: BiomarkerId.FastingGlucose,
                value: 90,
                unitId: "mg/dL",
                createdAt: "2025-01-01",
                updatedAt: "2025-01-02",
                syncStatus: "pushed",
                isArchived: false,
                id: "record3"
            },
            {
                biomarkerId: BiomarkerId.Weight,
                value: 75,
                unitId: "kg",
                createdAt: "2025-01-01",
                updatedAt: "2025-01-02",
                syncStatus: "pushed",
                isArchived: false,
                id: "record4"
            }
        ];

        const bioAge = calculateBioAge(mockRecords, mockUser);
        expect(bioAge).toBe(40);
    });

    test("should calculate bio age with VO2max and resting heart rate", () => {
        const mockRecords: BiomarkerRecordModel[] = [
            {
                biomarkerId: BiomarkerId.TotalCholesterol,
                value: 150,
                unitId: "mg/dL",
                createdAt: "2025-01-01",
                updatedAt: "2025-01-02",
                syncStatus: "pushed",
                isArchived: false,
                id: "record1"
            },
            {
                biomarkerId: BiomarkerId.BloodPressure,
                value: 120080,
                unitId: "mmHg",
                createdAt: "2025-01-01",
                updatedAt: "2025-01-02",
                syncStatus: "pushed",
                isArchived: false,
                id: "record2"
            },
            {
                biomarkerId: BiomarkerId.FastingGlucose,
                value: 90,
                unitId: "mg/dL",
                createdAt: "2025-01-01",
                updatedAt: "2025-01-02",
                syncStatus: "pushed",
                isArchived: false,
                id: "record3"
            },
            {
                biomarkerId: BiomarkerId.Weight,
                value: 75,
                unitId: "kg",
                createdAt: "2025-01-01",
                updatedAt: "2025-01-02",
                syncStatus: "pushed",
                isArchived: false,
                id: "record4"
            },
            {
                biomarkerId: BiomarkerId.Vo2Max,
                value: 50,
                unitId: "ml/kg/min",
                createdAt: "2025-01-01",
                updatedAt: "2025-01-02",
                syncStatus: "pushed",
                isArchived: false,
                id: "record5"
            },
            {
                biomarkerId: BiomarkerId.PulseRate,
                value: 55,
                unitId: "bpm",
                createdAt: "2025-01-01",
                updatedAt: "2025-01-02",
                syncStatus: "pushed",
                isArchived: false,
                id: "record6"
            }
        ];

        const bioAge = calculateBioAge(mockRecords, mockUser);
        expect(bioAge).toBe(36.6);
    });
});

describe("utils/bloodPressureEffect", () => {
    // Low pressure tests
    test("should add 1 year for low blood pressure (sys 94)", () => {
        expect(bloodPressureEffect(30, 94, 60)).toBe(1);
    });

    test("should add 1 year for low blood pressure (dia 50)", () => {
        expect(bloodPressureEffect(30, 100, 50)).toBe(1);
    });

    test("should add 0.7 years for slightly low blood pressure (sys 96)", () => {
        expect(bloodPressureEffect(30, 96, 60)).toBe(0.7);
    });

    test("should add 0.6 years for slightly low blood pressure (sys 97)", () => {
        expect(bloodPressureEffect(30, 97, 60)).toBe(0.6);
    });

    test("should add 0.3 years for slightly low blood pressure (sys 99)", () => {
        expect(bloodPressureEffect(30, 99, 60)).toBe(0.3);
    });

    // Perfect range tests
    test("should subtract 1 year for 35 y.o. individuals with perfect blood pressure (age < 30)", () => {
        expect(bloodPressureEffect(35, 115, 75)).toBe(-0.3);
    });

    test("should subtract 0.5 years for slightly low blood pressure (sys 100)", () => {
        expect(bloodPressureEffect(35, 110, 70)).toBe(-0.5);
    });
    test("should subtract 0.1 years for slightly low blood pressure (sys 119)", () => {
        expect(bloodPressureEffect(35, 119, 78)).toBe(-0.1);
    });

    test("should subtract 0.1 years for slightly low blood pressure (sys 115)", () => {
        expect(bloodPressureEffect(55, 115, 77)).toBe(-2);
    });

    test("should subtract 0.1 years for 55 y.o. with slightly low blood pressure (sys 119)", () => {
        expect(bloodPressureEffect(55, 119, 77)).toBe(-1.6);
    });

    test("should subtract 2 years for perfect blood pressure in middle-aged individuals (age >= 40, sys <= 120, dia <= 80)", () => {
        expect(bloodPressureEffect(45, 118, 78)).toBe(-1.4);
    });

    test("should subtract 3 years for perfect blood pressure in older individuals (age >= 50, sys <= 115, dia <= 75)", () => {
        expect(bloodPressureEffect(55, 110, 70)).toBe(-3);
    });

    // Normal blood pressure tests

    test("should have no impact for normal blood pressure (sys >= 120 or dia >= 80)", () => {
        expect(bloodPressureEffect(30, 125, 82)).toBe(0);
    });

    test("should have no impact for 25 y.o. individuals with perfect blood pressure", () => {
        expect(bloodPressureEffect(25, 115, 75)).toBe(0);
    });

    test("should have no impact for 50 y.o. individuals with perfect blood pressure", () => {
        expect(bloodPressureEffect(50, 125, 75)).toBe(0);
    });

    // High blood pressure tests

    test("should add aprx 4 years for hypertension II (sys >= 160 or dia >= 100)", () => {
        expect(bloodPressureEffect(30, 165, 105)).toBe(4.3);
    });

    test("should add 5 years for severe hypertension (sys >= 180)", () => {
        expect(bloodPressureEffect(30, 185, 115)).toBe(5);
    });

    test("should add 5 years for severe hypertension (sys >= 180 and dia=80)", () => {
        expect(bloodPressureEffect(30, 185, 80)).toBe(5);
    });

    test("should add 5 years for severe hypertension (sys >= 180 or dia >= 110) for 60y.o.", () => {
        expect(bloodPressureEffect(60, 185, 115)).toBe(5);
    });

    test("should add 3 years for hypertension I (sys >= 140 or dia >= 90)", () => {
        expect(bloodPressureEffect(30, 145, 95)).toBe(3.3);
    });

    test("should add 2 years for high normal blood pressure (sys >= 135 or dia >= 88)", () => {
        expect(bloodPressureEffect(30, 136, 89)).toBe(2);
    });

    test("should add 0.1 year for high normal blood pressure (sys >= 135 or dia >= 88)", () => {
        expect(bloodPressureEffect(30, 130, 80)).toBe(0.1);
    });

    test("should add 2.9 years for 30 y.o. with high normal blood pressure (sys >= 135 or dia >= 88)", () => {
        expect(bloodPressureEffect(30, 139, 80)).toBe(2.9);
    });

    test("should add 2.9 years for 40 y.o. with high  blood pressure (sys >= 135 or dia >= 88)", () => {
        expect(bloodPressureEffect(40, 139, 80)).toBe(2.9);
    });
});

describe("utils/restingHeartRateEffect", () => {
    // Extreme values
    test("should add 3 years for extremely low resting heart rate (rhr < 40)", () => {
        expect(restingHeartRateEffect(30, 35)).toBe(3);
    });

    test("should add 3 years for extremely high resting heart rate (rhr > 110)", () => {
        expect(restingHeartRateEffect(30, 115)).toBe(3);
    });

    test("should add 3 years for extremely low resting heart rate (rhr < 40) for 60yo", () => {
        expect(restingHeartRateEffect(60, 35)).toBe(3);
    });

    test("should add 3 years for extremely high resting heart rate (rhr > 110) for 60yo", () => {
        expect(restingHeartRateEffect(60, 115)).toBe(3);
    });

    // Elite resting heart rate
    test("should subtract 0.8 years for elite resting heart rate (rhr = 55) for age >= 60", () => {
        expect(restingHeartRateEffect(60, 59)).toBe(-0.2);
    });

    test("should subtract 0.8 years for elite resting heart rate (rhr = 55) for age >= 60", () => {
        expect(restingHeartRateEffect(60, 50)).toBe(-1.5);
    });

    test("should subtract 2.9 years for elite resting heart rate (rhr < 60) for age >= 60", () => {
        expect(restingHeartRateEffect(60, 41)).toBe(-2.9);
    });

    test("should subtract 0.5 years for elite resting heart rate (rhr = 55) for age >= 45", () => {
        expect(restingHeartRateEffect(45, 55)).toBe(-0.5);
    });

    test("should subtract 0.3 year for elite resting heart rate (rhr < 60) for age >= 30", () => {
        expect(restingHeartRateEffect(30, 55)).toBe(-0.3);
    });

    test("should have no impact for elite resting heart rate (rhr < 60) for age < 30", () => {
        expect(restingHeartRateEffect(25, 55)).toBe(0);
    });

    // Normal resting heart rate
    test("should have no impact for normal resting heart rate (60 <= rhr <= 75)", () => {
        expect(restingHeartRateEffect(30, 70)).toBe(0);
    });

    // Elevated resting heart rate
    test("should add 1 year for elevated resting heart rate (75 < rhr <= 85)", () => {
        expect(restingHeartRateEffect(30, 80)).toBe(0.5);
    });

    // High resting heart rate
    test("should add 1.2 years for high resting heart rate (rhr = 90)", () => {
        expect(restingHeartRateEffect(30, 90)).toBe(1.2);
    });
    test("should add 1.8 years for high resting heart rate (rhr = 105)", () => {
        expect(restingHeartRateEffect(30, 105)).toBe(1.8);
    });
    test("should add 2 years for high resting heart rate (rhr = 105)", () => {
        expect(restingHeartRateEffect(30, 110)).toBe(2);
    });

    test("should add 3 years for high resting heart rate (rhr = 115)", () => {
        expect(restingHeartRateEffect(30, 115)).toBe(3);
    });
});

describe("utils/bmiEffect", () => {
    // Extreme BMI values
    test("should add 3 years for extremely low BMI (bmi < 14)", () => {
        expect(bmiEffect(30, 13)).toBe(3);
    });

    test("should add 3 years for extremely high BMI (bmi > 45)", () => {
        expect(bmiEffect(30, 46)).toBe(3);
    });

    // Normal BMI
    test("should subtract up to 2 years for normal BMI (18.5 <= bmi < 25) for age >= 60", () => {
        expect(bmiEffect(60, 18.5)).toBe(-2);
        expect(bmiEffect(60, 22)).toBe(-0.9);
        expect(bmiEffect(60, 24.9)).toBe(-0);
    });

    test("should subtract up to 1 year for normal BMI (18.5 <= bmi < 25) for age >= 45", () => {
        expect(bmiEffect(45, 18.5)).toBe(-1);
        expect(bmiEffect(45, 22)).toBe(-0.5);
        expect(bmiEffect(45, 24.9)).toBe(-0);
    });

    test("should have no impact for normal BMI (18.5 <= bmi < 25) for age < 30", () => {
        expect(bmiEffect(25, 18.5)).toBe(0);
        expect(bmiEffect(25, 22)).toBe(0);
        expect(bmiEffect(25, 24.9)).toBe(0);
    });

    // Underweight BMI
    test("should add up to 3 years for underweight BMI (bmi < 18.5)", () => {
        expect(bmiEffect(30, 14)).toBe(1);
        expect(bmiEffect(30, 16)).toBe(1.9);
        expect(bmiEffect(30, 18)).toBe(2.8);
    });

    // Overweight BMI
    test("should add up to 1.5 years for overweight BMI (25 <= bmi < 30) for age < 30", () => {
        expect(bmiEffect(25, 25)).toBe(1);
        expect(bmiEffect(25, 27.5)).toBe(1.3);
        expect(bmiEffect(25, 29.9)).toBe(1.5);
    });

    test("should add up to 1 year for overweight BMI (25 <= bmi < 30) for age < 60", () => {
        expect(bmiEffect(45, 25)).toBe(0.5);
        expect(bmiEffect(45, 27.5)).toBe(0.8);
        expect(bmiEffect(45, 29.9)).toBe(1);
    });

    test("should add up to 0.5 years for overweight BMI (25 <= bmi < 30) for age >= 60", () => {
        expect(bmiEffect(60, 25)).toBe(0);
        expect(bmiEffect(60, 27.5)).toBe(0.3);
        expect(bmiEffect(60, 29.9)).toBe(0.5);
    });

    // Obese BMI
    test("should add up to 3 years for obese BMI (30 <= bmi < 35)", () => {
        expect(bmiEffect(30, 30)).toBe(2);
        expect(bmiEffect(30, 32.5)).toBe(2.5);
        expect(bmiEffect(30, 34.9)).toBe(3);
    });

    // Very obese BMI
    test("should add 3 years for very obese BMI (bmi >= 35)", () => {
        expect(bmiEffect(30, 35)).toBe(3);
        expect(bmiEffect(30, 40)).toBe(3);
        expect(bmiEffect(30, 45)).toBe(3);
    });
});

describe("utils/cholesterolEffect", () => {
    // Extreme cholesterol values
    test("should add 3 years for extremely low cholesterol (cholesterol < 100 mg/dL)", () => {
        expect(cholesterolEffect(30, 90, "mg/dL")).toBe(3);
    });

    test("should add 3 years for extremely high cholesterol (cholesterol > 280 mg/dL)", () => {
        expect(cholesterolEffect(30, 290, "mg/dL")).toBe(3);
    });

    // Low cholesterol
    test("should add up to 1 year for low cholesterol (100 <= cholesterol < 125 mg/dL)", () => {
        expect(cholesterolEffect(30, 100, "mg/dL")).toBe(0);
        expect(cholesterolEffect(30, 110, "mg/dL")).toBe(0.4);
        expect(cholesterolEffect(30, 124, "mg/dL")).toBe(1);
    });

    // Normal cholesterol
    test("should subtract up to 2 years for normal cholesterol (125 <= cholesterol <= 200 mg/dL) for age >= 60", () => {
        expect(cholesterolEffect(60, 125, "mg/dL")).toBe(-2);
        expect(cholesterolEffect(60, 150, "mg/dL")).toBe(-1.3);
        expect(cholesterolEffect(60, 200, "mg/dL")).toBe(0);
    });

    test("should subtract up to 1 year for normal cholesterol (125 <= cholesterol <= 200 mg/dL) for age >= 45", () => {
        expect(cholesterolEffect(45, 125, "mg/dL")).toBe(-1);
        expect(cholesterolEffect(45, 150, "mg/dL")).toBe(-0.7);
        expect(cholesterolEffect(45, 200, "mg/dL")).toBe(0);
    });

    test("should have no impact for normal cholesterol (125 <= cholesterol <= 200 mg/dL) for age < 45", () => {
        expect(cholesterolEffect(30, 125, "mg/dL")).toBe(0);
        expect(cholesterolEffect(30, 150, "mg/dL")).toBe(0);
        expect(cholesterolEffect(30, 200, "mg/dL")).toBe(0);
    });

    // Borderline high cholesterol
    test("should add up to 2 years for borderline high cholesterol (200 < cholesterol <= 240 mg/dL)", () => {
        expect(cholesterolEffect(30, 201, "mg/dL")).toBe(1);
        expect(cholesterolEffect(30, 220, "mg/dL")).toBe(1.5);
        expect(cholesterolEffect(30, 240, "mg/dL")).toBe(2);
    });

    // High cholesterol
    test("should add up to 3 years for high cholesterol (240 < cholesterol <= 280 mg/dL)", () => {
        expect(cholesterolEffect(30, 241, "mg/dL")).toBe(2);
        expect(cholesterolEffect(30, 260, "mg/dL")).toBe(2.5);
        expect(cholesterolEffect(30, 280, "mg/dL")).toBe(3);
    });

    // Test with mmol/L unit
    test("should handle cholesterol values in mmol/L", () => {
        expect(cholesterolEffect(30, 2.5, "mmol/L")).toBe(3);
        expect(cholesterolEffect(30, 7.3, "mmol/L")).toBe(3);
        expect(cholesterolEffect(30, 4.8, "mmol/L")).toBe(0);
    });

    // Test with mmol/L unit for 60yo
    test("should handle cholesterol values in mmol/L for 60yo", () => {
        expect(cholesterolEffect(60, 2.5, "mmol/L")).toBe(3);
        expect(cholesterolEffect(60, 7.3, "mmol/L")).toBe(3);
        expect(cholesterolEffect(60, 4, "mmol/L")).toBe(-1.2);
        expect(cholesterolEffect(60, 5.1, "mmol/L")).toBe(-0.1);
    });

    // Test with mmol/L unit for 45yo
    test("should handle cholesterol values in mmol/L for 45yo", () => {
        expect(cholesterolEffect(45, 2.5, "mmol/L")).toBe(3);
        expect(cholesterolEffect(45, 7.3, "mmol/L")).toBe(3);
        expect(cholesterolEffect(45, 4, "mmol/L")).toBe(-0.6);
        expect(cholesterolEffect(45, 5.1, "mmol/L")).toBe(-0);
    });
});

describe("utils/glucoseFastingEffect", () => {
    // Extreme glucose values
    test("should add 3 years for extremely low glucose (glucose < 3.0 mmol/L)", () => {
        expect(glucoseFastingEffect(30, 2.5, "mmol/L")).toBe(3);
    });

    test("should add 3 years for extremely high glucose (glucose > 11.0 mmol/L)", () => {
        expect(glucoseFastingEffect(30, 12.0, "mmol/L")).toBe(3);
    });

    // Low glucose
    test("should add up to 10 years for low glucose (3.0 <= glucose < 3.9 mmol/L)", () => {
        expect(glucoseFastingEffect(30, 3.0, "mmol/L")).toBe(1);
        expect(glucoseFastingEffect(30, 3.5, "mmol/L")).toBe(0.4);
        expect(glucoseFastingEffect(30, 3.8, "mmol/L")).toBe(0.1);
    });

    // Normal glucose
    test("should subtract up to 2 years for normal glucose (3.9 <= glucose <= 5.6 mmol/L) for age >= 60", () => {
        expect(glucoseFastingEffect(60, 3.9, "mmol/L")).toBe(-2);
        expect(glucoseFastingEffect(60, 4.5, "mmol/L")).toBe(-1.3);
        expect(glucoseFastingEffect(60, 5.6, "mmol/L")).toBe(0);
    });

    test("should subtract up to 1 year for normal glucose (3.9 <= glucose <= 5.6 mmol/L) for age >= 45", () => {
        expect(glucoseFastingEffect(45, 3.9, "mmol/L")).toBe(-1);
        expect(glucoseFastingEffect(45, 4.5, "mmol/L")).toBe(-0.6);
        expect(glucoseFastingEffect(45, 5.6, "mmol/L")).toBe(0);
    });

    test("should have no impact for normal glucose (3.9 <= glucose <= 5.6 mmol/L) for age < 45", () => {
        expect(glucoseFastingEffect(30, 3.9, "mmol/L")).toBe(0);
        expect(glucoseFastingEffect(30, 4.5, "mmol/L")).toBe(0);
        expect(glucoseFastingEffect(30, 5.6, "mmol/L")).toBe(0);
    });

    // Prediabetes
    test("should add up to 2 years for prediabetes (5.6 < glucose < 7.0 mmol/L)", () => {
        expect(glucoseFastingEffect(30, 5.7, "mmol/L")).toBe(1.1);
        expect(glucoseFastingEffect(30, 6.5, "mmol/L")).toBe(1.6);
        expect(glucoseFastingEffect(30, 6.9, "mmol/L")).toBe(1.9);
    });

    // Diabetes
    test("should add up to 3 years for diabetes (7.0 <= glucose <= 11.0 mmol/L)", () => {
        expect(glucoseFastingEffect(30, 7.0, "mmol/L")).toBe(2);
        expect(glucoseFastingEffect(30, 9.0, "mmol/L")).toBe(2.5);
        expect(glucoseFastingEffect(30, 11.0, "mmol/L")).toBe(3);
    });

    // Test with mg/dL unit
    test("should handle glucose values in mg/dL", () => {
        expect(glucoseFastingEffect(30, 50, "mg/dL")).toBe(3);
        expect(glucoseFastingEffect(30, 100, "mg/dL")).toBe(0);
        expect(glucoseFastingEffect(30, 126, "mg/dL")).toBe(2);
        expect(glucoseFastingEffect(30, 200, "mg/dL")).toBe(3);
    });
});

describe("utils/vo2maxEffect", () => {
    // Extreme values
    test("should add 3 years for extremely low VO2max (below threshold)", () => {
        expect(vo2maxEffect(30, 20, "male")).toBe(3);
        expect(vo2maxEffect(30, 15, "female")).toBe(3);
    });

    test("should subtract 3 years for excellent VO2max (above threshold)", () => {
        expect(vo2maxEffect(30, 55, "male")).toBe(-3);
        expect(vo2maxEffect(30, 50, "female")).toBe(-3);
    });

    // Normal range
    test("should have neutral impact for VO2max within normal range", () => {
        expect(vo2maxEffect(30, 33, "male")).toBe(0);
        expect(vo2maxEffect(30, 28, "female")).toBe(0);
        expect(vo2maxEffect(40, 31, "male")).toBe(0);
    });

    // Low buffer range
    test("should add up to 3 years for VO2max in low buffer range", () => {
        expect(vo2maxEffect(30, 30, "male")).toBe(1.8);
        expect(vo2maxEffect(30, 32, "male")).toBe(0.6);
        expect(vo2maxEffect(30, 25, "female")).toBe(1.8);
        expect(vo2maxEffect(30, 23, "female")).toBe(3);
    });

    // Age-specific thresholds
    test("should handle age-specific thresholds for males", () => {
        expect(vo2maxEffect(60, 30, "male")).toBe(-0.6);
        expect(vo2maxEffect(60, 20, "male")).toBe(3);
        expect(vo2maxEffect(60, 45, "male")).toBe(-3);
    });

    test("should handle age-specific thresholds for females", () => {
        expect(vo2maxEffect(60, 25, "female")).toBe(-0.6);
        expect(vo2maxEffect(60, 15, "female")).toBe(3);
        expect(vo2maxEffect(60, 40, "female")).toBe(-3);
    });
});
