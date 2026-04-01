import { db } from "../../db/db";
import type {
    DetectBiomarkersResponse,
    DetectedRecord
} from "../../features/biomarkers/biomarkers-api";
import { BiomarkerModel } from "../../features/biomarkers/biomarkers-db-schemas";
import { detectRecordsFromResponse, findBestMatchingUnit } from "./utils";

describe("Upload/utils", () => {
    beforeAll(async () => {
        await db.biomarkers.bulkAdd([
            {
                id: "creatinine",
                name: "Kreatinin",
                units: [
                    {
                        id: "μmol/l",
                        name: "μmol/l",
                        alt_names: ["umol/l"],
                        createdAt: "",
                        updatedAt: "",
                        syncStatus: "pending",
                        isArchived: false
                    }
                ],
                limits: [
                    {
                        biomarkerId: "creatinine",
                        unitId: "umol/l",
                        sex: "male",
                        age: { min: 0, max: 100 },
                        min: 0,
                        max: 100
                    }
                ],
                category: "Hematology",
                createdAt: "",
                updatedAt: "",
                syncStatus: "pending",
                isArchived: false,
                isAddable: true,
                isEditable: true,
                isVisible: true,
                isFavourite: false,
                i18n: {}
            },
            {
                id: "ast",
                name: "AST",
                units: [
                    {
                        id: "µkat/l",
                        name: "µkat/l",
                        alt_names: [],
                        createdAt: "",
                        updatedAt: "",
                        syncStatus: "pending",
                        isArchived: false
                    }
                ],
                limits: [
                    {
                        biomarkerId: "ast",
                        unitId: "µkat/l",
                        sex: "male",
                        age: { min: 0, max: 100 },
                        min: 0,
                        max: 100
                    }
                ],
                category: "Hematology",
                createdAt: "",
                updatedAt: "",
                syncStatus: "pending",
                isArchived: false,
                isAddable: true,
                isEditable: true,
                isVisible: true,
                isFavourite: false,
                i18n: {}
            },
            {
                id: "hct",
                name: "Hematokrit",
                units: [
                    {
                        id: "L/L",
                        name: "L/L",
                        alt_names: [],
                        createdAt: "",
                        updatedAt: "",
                        syncStatus: "pending",
                        isArchived: false
                    }
                ],
                limits: [
                    {
                        biomarkerId: "hct",
                        unitId: "L/L",
                        sex: "male",
                        age: { min: 0, max: 100 },
                        min: 0,
                        max: 100
                    }
                ],
                category: "Hematology",
                createdAt: "",
                updatedAt: "",
                syncStatus: "pending",
                isArchived: false,
                isAddable: true,
                isEditable: true,
                isVisible: true,
                isFavourite: false,
                i18n: {}
            },
            {
                id: "rbc",
                name: "Erytrocyty",
                units: [
                    {
                        id: "10^12/L",
                        name: "10^12/L",
                        alt_names: [],
                        createdAt: "",
                        updatedAt: "",
                        syncStatus: "pending",
                        isArchived: false
                    }
                ],
                limits: [
                    {
                        biomarkerId: "rbc",
                        unitId: "10^12/L",
                        sex: "male",
                        age: { min: 0, max: 100 },
                        min: 0,
                        max: 100
                    }
                ],
                category: "Hematology",
                createdAt: "",
                updatedAt: "",
                syncStatus: "pending",
                isArchived: false,
                isAddable: true,
                isEditable: true,
                isVisible: true,
                isFavourite: false,
                i18n: {}
            },
            {
                id: "mch",
                name: "MCH",
                units: [
                    {
                        id: "pg",
                        name: "pg",
                        alt_names: [],
                        createdAt: "",
                        updatedAt: "",
                        syncStatus: "pending",
                        isArchived: false
                    }
                ],
                limits: [
                    {
                        biomarkerId: "mch",
                        unitId: "pg",
                        sex: "male",
                        age: { min: 0, max: 100 },
                        min: 0,
                        max: 100
                    }
                ],
                category: "Hematology",
                createdAt: "",
                updatedAt: "",
                syncStatus: "pending",
                isArchived: false,
                isAddable: true,
                isEditable: true,
                isVisible: true,
                isFavourite: false,
                i18n: {}
            },
            {
                id: "ig_absolute",
                name: "Nezralé granulocyty - abs.počet",
                units: [
                    {
                        id: "10^9/L",
                        name: "10^9/L",
                        alt_names: [],
                        createdAt: "",
                        updatedAt: "",
                        syncStatus: "pending",
                        isArchived: false
                    }
                ],
                limits: [
                    {
                        biomarkerId: "ig_absolute",
                        unitId: "10^9/L",
                        sex: "male",
                        age: { min: 0, max: 100 },
                        min: 0,
                        max: 100
                    }
                ],
                category: "Hematology",
                createdAt: "",
                updatedAt: "",
                syncStatus: "pending",
                isArchived: false,
                isAddable: true,
                isEditable: true,
                isVisible: true,
                isFavourite: false,
                i18n: {}
            },
            {
                id: "iron",
                name: "Železo",
                units: [
                    {
                        id: "μg/dL",
                        name: "μg/dL",
                        alt_names: ["ug/d1"],
                        createdAt: "",
                        updatedAt: "",
                        syncStatus: "pending",
                        isArchived: false
                    }
                ],
                limits: [
                    {
                        biomarkerId: "iron",
                        unitId: "μg/dL",
                        sex: "male",
                        age: { min: 0, max: 100 },
                        min: 0,
                        max: 100
                    }
                ],
                category: "Hematology",
                createdAt: "",
                updatedAt: "",
                syncStatus: "pending",
                isArchived: false,
                isAddable: true,
                isEditable: true,
                isVisible: true,
                isFavourite: false,
                i18n: {}
            }
        ]);
    });

    describe("detectRecordsFromResponse", () => {
        it("should map biomarker units alias", async () => {
            const mockedResponse: DetectBiomarkersResponse = {
                date: "2024-11-22",
                message: "Laboratory results successfully parsed.",
                records: [
                    {
                        name: "Kreatinin",
                        unit: "umol/L",
                        value: {
                            level: 58,
                            operator: "="
                        },
                        id: "creatinine"
                    },
                    {
                        name: "AST",
                        unit: "ukat/L",
                        value: {
                            level: 0.23,
                            operator: "="
                        },
                        id: "ast"
                    }
                ]
            };

            const expectedDetectedRecords = new Map([
                [
                    "creatinine",
                    {
                        name: "Kreatinin",
                        unit: "μmol/l",
                        value: {
                            level: 58,
                            operator: "="
                        },
                        id: "creatinine",
                        certainty: 100
                    }
                ],
                [
                    "ast",
                    {
                        name: "AST",
                        unit: "µkat/l",
                        value: {
                            level: 0.23,
                            operator: "="
                        },
                        id: "ast",
                        certainty: 100
                    }
                ]
            ]);

            const result = await detectRecordsFromResponse(mockedResponse);
            expect(result).toStrictEqual(expectedDetectedRecords);
        });

        it("should map units properly", async () => {
            const mockedResponse: DetectBiomarkersResponse = {
                message: "Blood test results extracted successfully.",
                date: "2024-10-04",
                records: [
                    {
                        id: "hct",
                        name: "Hematokrit [HCT]",
                        unit: "I/I",
                        value: { level: 0.441, operator: "=" }
                    },
                    {
                        id: "rbc",
                        name: "Erytrocyty [RBC]",
                        unit: "10^12/1",
                        value: { level: 4.64, operator: "=" }
                    },
                    {
                        id: "ast",
                        name: "AST",
                        value: {
                            level: 0.42,
                            operator: "="
                        },
                        unit: "μkat/l"
                    },
                    {
                        id: "ig_absolute",
                        name: "Nezralé granulocyty - abs.počet",
                        value: {
                            level: 0.01,
                            operator: "="
                        },
                        unit: "10^9/1"
                    },
                    {
                        id: "iron",
                        name: "Železo",
                        value: {
                            level: 0.5,
                            operator: "="
                        },
                        unit: "ug/d1"
                    }
                ]
            };

            const expectedDetectedRecords = new Map([
                [
                    "hct",
                    {
                        id: "hct",
                        name: "Hematokrit [HCT]",
                        value: {
                            level: 0.441,
                            operator: "="
                        },
                        unit: "L/L",
                        certainty: 100
                    }
                ],
                [
                    "rbc",
                    {
                        id: "rbc",
                        name: "Erytrocyty [RBC]",
                        value: {
                            level: 4.64,
                            operator: "="
                        },
                        unit: "10^12/L",
                        certainty: 100
                    }
                ],
                [
                    "ast",
                    {
                        name: "AST",
                        unit: "µkat/l",
                        value: {
                            level: 0.42,
                            operator: "="
                        },
                        id: "ast",
                        certainty: 100
                    }
                ],
                [
                    "ig_absolute",
                    {
                        name: "Nezralé granulocyty - abs.počet",
                        unit: "10^9/L",
                        value: {
                            level: 0.01,
                            operator: "="
                        },
                        id: "ig_absolute",
                        certainty: 100
                    }
                ],
                [
                    "iron",
                    {
                        name: "Železo",
                        unit: "μg/dL",
                        value: {
                            level: 0.5,
                            operator: "="
                        },
                        id: "iron",
                        certainty: 100
                    }
                ]
            ]);

            const result = await detectRecordsFromResponse(mockedResponse);
            expect(result).toStrictEqual(expectedDetectedRecords);
        });

        it("should map '-' unit based on limits", async () => {
            const mockedResponse: DetectBiomarkersResponse = {
                message: "Blood test results extracted successfully.",
                date: "2024-10-04",
                records: [
                    {
                        id: "hct",
                        name: "Hematokrit [HCT]",
                        unit: "-",
                        value: { level: 0.426, operator: "=" }
                    }
                ]
            };

            const expectedDetectedRecords = new Map([
                [
                    "hct",
                    {
                        id: "hct",
                        name: "Hematokrit [HCT]",
                        value: {
                            level: 0.426,
                            operator: "="
                        },
                        unit: "L/L",
                        certainty: 80
                    }
                ]
            ]);

            const result = await detectRecordsFromResponse(mockedResponse);
            expect(result).toStrictEqual(expectedDetectedRecords);
        });

        it("should detect properly scenario #1", async () => {
            const mockedResponse: DetectBiomarkersResponse = {
                message: "",
                date: "",
                records: [
                    {
                        id: "",
                        name: "Erytrocyty",
                        value: {
                            level: 4.85,
                            operator: "="
                        },
                        unit: ""
                    }
                ]
            };

            const expectedDetectedRecords = new Map([
                [
                    "rbc",
                    {
                        id: "rbc",
                        name: "Erytrocyty",
                        value: {
                            level: 4.85,
                            operator: "="
                        },
                        unit: "10^12/L",
                        certainty: 80
                    }
                ]
            ]);

            const result = await detectRecordsFromResponse(mockedResponse);
            expect(result).toStrictEqual(expectedDetectedRecords);
        });

        it("should detect properly scenario #2", async () => {
            const mockedResponse: DetectBiomarkersResponse = {
                message: "",
                date: "",
                records: [
                    {
                        id: "hct",
                        name: "Hematokrit",
                        value: {
                            level: 0.426,
                            operator: "="
                        },
                        unit: ""
                    }
                ]
            };

            const expectedDetectedRecords = new Map([
                [
                    "hct",
                    {
                        id: "hct",
                        name: "Hematokrit",
                        value: {
                            level: 0.426,
                            operator: "="
                        },
                        unit: "L/L",
                        certainty: 80
                    }
                ]
            ]);

            const result = await detectRecordsFromResponse(mockedResponse);
            expect(result).toStrictEqual(expectedDetectedRecords);
        });

        it("should detect properly scenario #3", async () => {
            const mockedResponse: DetectBiomarkersResponse = {
                message: "",
                date: "",
                records: [
                    {
                        id: "mch",
                        name: "MCH",
                        value: {
                            level: 30.1,
                            operator: "="
                        },
                        unit: ""
                    }
                ]
            };

            const expectedDetectedRecords = new Map([
                [
                    "mch",
                    {
                        id: "mch",
                        name: "MCH",
                        value: {
                            level: 30.1,
                            operator: "="
                        },
                        unit: "pg",
                        certainty: 80
                    }
                ]
            ]);

            const result = await detectRecordsFromResponse(mockedResponse);
            expect(result).toStrictEqual(expectedDetectedRecords);
        });
    });

    describe("findBestMatchingUnit", () => {
        it("should return exact match with 100% certainty when units are equal", () => {
            const biomarker: BiomarkerModel = {
                id: "cholesterol",
                name: "Cholesterol",
                category: "Lipid profile",
                units: [
                    {
                        id: "mmol/l",
                        name: "mmol/l",
                        alt_names: [],
                        createdAt: "",
                        updatedAt: "",
                        syncStatus: "pending",
                        isArchived: false
                    },
                    {
                        id: "mg/dl",
                        name: "mg/dl",
                        alt_names: [],
                        createdAt: "",
                        updatedAt: "",
                        syncStatus: "pending",
                        isArchived: false
                    }
                ],
                limits: [
                    {
                        biomarkerId: "cholesterol",
                        unitId: "mmol/l",
                        sex: "male",
                        age: { min: 3, max: 5.2 },
                        min: 3,
                        max: 5.2
                    },
                    {
                        biomarkerId: "cholesterol",
                        unitId: "mg/dl",
                        sex: "male",
                        age: { min: 3, max: 5.2 },
                        min: 3,
                        max: 5.2
                    },
                    {
                        biomarkerId: "cholesterol",
                        unitId: "mg/dl",
                        sex: "male",
                        age: { min: 3, max: 5.2 },
                        min: 115,
                        max: 200
                    }
                ],
                createdAt: "",
                updatedAt: "",
                syncStatus: "pending",
                isArchived: false,
                isAddable: true,
                isEditable: false,
                isVisible: false,
                isFavourite: false,
                i18n: {}
            };

            const record: DetectedRecord = {
                id: "cholesterol",
                name: "Cholesterol total",
                unit: "mmol/l",
                value: { level: 4.5, operator: "=" }
            };

            const result = findBestMatchingUnit(biomarker, record);
            expect(result).toStrictEqual({
                unit: "mmol/l",
                certainty: 100
            });
        });

        it("should detect unit based on value when unit is missing or unknown", () => {
            const biomarker: BiomarkerModel = {
                id: "hct",
                name: "Hematokrit",
                units: [
                    {
                        id: "L/L",
                        name: "L/L",
                        alt_names: [],
                        createdAt: "",
                        updatedAt: "",
                        syncStatus: "pending",
                        isArchived: false
                    },
                    {
                        id: "%",
                        name: "%",
                        alt_names: [],
                        createdAt: "",
                        updatedAt: "",
                        syncStatus: "pending",
                        isArchived: false
                    }
                ],
                category: "Hematology",
                limits: [
                    {
                        biomarkerId: "hct",
                        unitId: "L/L",
                        sex: "male",
                        age: { min: 0, max: 100 },
                        min: 0.35,
                        max: 0.47
                    },
                    {
                        biomarkerId: "hct",
                        unitId: "%",
                        sex: "male",
                        age: { min: 0, max: 100 },
                        min: 35,
                        max: 47
                    }
                ],
                createdAt: "",
                updatedAt: "",
                syncStatus: "pending",
                isArchived: false,
                isAddable: true,
                isEditable: false,
                isVisible: false,
                isFavourite: false,
                i18n: {}
            };

            const record: DetectedRecord = {
                id: "hct",
                name: "Hematokrit [HCT]",
                unit: "-", // Unknown unit
                value: { level: 0.426, operator: "=" }
            };

            const result = findBestMatchingUnit(biomarker, record);
            expect(result).toStrictEqual({
                unit: "L/L",
                certainty: 80
            });
        });

        it("should return empty unit with 0 certainty when no limits exist", () => {
            const biomarker: BiomarkerModel = {
                id: "custom",
                name: "Custom Biomarker",
                units: [
                    {
                        id: "mg/L",
                        name: "mg/L",
                        alt_names: [],
                        createdAt: "",
                        updatedAt: "",
                        syncStatus: "pending",
                        isArchived: false
                    }
                ],
                limits: [],
                // No limits defined
                category: "Custom",
                createdAt: "",
                updatedAt: "",
                syncStatus: "pending",
                isArchived: false,
                isAddable: true,
                isEditable: false,
                isVisible: false,
                isFavourite: false,
                i18n: {}
            };

            const record: DetectedRecord = {
                id: "custom",
                name: "Custom Marker",
                unit: "unknown",
                value: { level: 42, operator: "=" }
            };

            const result = findBestMatchingUnit(biomarker, record);
            expect(result).toStrictEqual({
                unit: "",
                certainty: 0
            });
        });
    });
});
