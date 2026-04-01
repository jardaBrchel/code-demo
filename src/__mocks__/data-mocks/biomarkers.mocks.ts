import {
    BiomarkerModel,
    BiomarkerRecordModel
} from "../../features/biomarkers/biomarkers-db-schemas";

export const biomarkerMocks: Record<string, BiomarkerModel> = {
    total_cholesterol: {
        createdAt: "2025-05-28T06:43:35.305Z",
        updatedAt: "2025-06-30T11:40:15.362Z",
        isArchived: false,
        id: "total_cholesterol",
        name: "Total Cholesterol",
        i18n: {
            cs: {
                title: "Celkový cholesterol",
                altNames: ["Cholesterol"]
            },
            en: {
                title: "Total Cholesterol",
                altNames: ["Cholesterol"]
            }
        },
        category: "standard_biochemistry",
        units: [
            {
                createdAt: "2025-07-07T07:10:42.139Z",
                updatedAt: "2025-07-07T07:10:42.139Z",
                syncStatus: "pending",
                isArchived: false,
                id: "mmol/L",
                name: "mmol/L"
            },
            {
                createdAt: "2025-07-07T07:10:42.139Z",
                updatedAt: "2025-07-07T07:10:42.139Z",
                syncStatus: "pending",
                isArchived: false,
                id: "mg/dL",
                name: "mg/dL"
            }
        ],
        limits: [
            {
                biomarkerId: "total_cholesterol",
                unitId: "mg/dL",
                sex: "male",
                age: {
                    min: 0,
                    max: 999
                },
                min: 125,
                max: 200
            },
            {
                biomarkerId: "total_cholesterol",
                unitId: "mg/dL",
                sex: "female",
                age: {
                    min: 0,
                    max: 999
                },
                min: 125,
                max: 200
            },
            {
                biomarkerId: "total_cholesterol",
                unitId: "mmol/L",
                sex: "male",
                age: {
                    min: 0,
                    max: 999
                },
                min: 2.9,
                max: 5
            },
            {
                biomarkerId: "total_cholesterol",
                unitId: "mmol/L",
                sex: "female",
                age: {
                    min: 0,
                    max: 999
                },
                min: 2.9,
                max: 5
            }
        ],
        isAddable: true,
        isEditable: true,
        isVisible: true,
        isFavourite: false,
        syncStatus: "pulled",
        userLimits: {
            "mg/dL": {
                min: 125,
                max: 200
            },
            "mmol/L": {
                min: 2.9,
                max: 5
            }
        }
    },
    acth: {
        createdAt: "2025-05-28T06:43:35.305Z",
        updatedAt: "2025-05-28T06:43:35.418Z",
        isArchived: false,
        id: "acth",
        name: "Adrenocorticotropic Hormone",
        i18n: {
            cs: {
                title: "ACTH",
                altNames: ["Adrenokortikotropní hormon"]
            },
            en: {
                title: "ACTH",
                altNames: ["Adrenocorticotropic Hormone"]
            }
        },
        category: "hormones",
        units: [
            {
                createdAt: "2025-07-07T07:10:42.139Z",
                updatedAt: "2025-07-07T07:10:42.139Z",
                syncStatus: "pending",
                isArchived: false,
                id: "pmol/L",
                name: "pmol/L"
            },
            {
                createdAt: "2025-07-07T07:10:42.139Z",
                updatedAt: "2025-07-07T07:10:42.139Z",
                syncStatus: "pending",
                isArchived: false,
                id: "ng/L",
                name: "ng/L"
            },
            {
                createdAt: "2025-07-07T07:10:42.139Z",
                updatedAt: "2025-07-07T07:10:42.139Z",
                syncStatus: "pending",
                isArchived: false,
                id: "pg/mL",
                name: "pg/mL"
            }
        ],
        limits: [
            {
                biomarkerId: "acth",
                unitId: "pg/mL",
                sex: "male",
                age: {
                    min: 0,
                    max: 999
                },
                min: 10,
                max: 60
            },
            {
                biomarkerId: "acth",
                unitId: "pg/mL",
                sex: "female",
                age: {
                    min: 0,
                    max: 999
                },
                min: 10,
                max: 60
            },
            {
                biomarkerId: "acth",
                unitId: "pmol/L",
                sex: "male",
                age: {
                    min: 0,
                    max: 999
                },
                min: 1.58,
                max: 13.9
            },
            {
                biomarkerId: "acth",
                unitId: "pmol/L",
                sex: "female",
                age: {
                    min: 0,
                    max: 999
                },
                min: 1.58,
                max: 13.9
            },
            {
                biomarkerId: "acth",
                unitId: "ng/L",
                sex: "male",
                age: {
                    min: 0,
                    max: 999
                },
                min: 7.2,
                max: 63.3
            },
            {
                biomarkerId: "acth",
                unitId: "ng/L",
                sex: "female",
                age: {
                    min: 0,
                    max: 999
                },
                min: 7.2,
                max: 63.3
            }
        ],
        isAddable: true,
        isEditable: true,
        isVisible: true,
        isFavourite: false,
        syncStatus: "pulled",
        userLimits: {
            "pg/mL": {
                min: 10,
                max: 60
            },
            "pmol/L": {
                min: 1.58,
                max: 13.9
            },
            "ng/L": {
                min: 7.2,
                max: 63.3
            }
        }
    },
    hct: {
        createdAt: "2025-05-28T06:43:35.305Z",
        updatedAt: "2025-05-28T06:43:35.418Z",
        isArchived: false,
        id: "hct",
        name: "Hematocrit",
        i18n: {
            cs: {
                title: "Hematokrit (HCT)",
                altNames: ["Hematokrit", "HCT"]
            },
            en: {
                title: "Hematocrit (HCT)",
                altNames: ["HCT"]
            }
        },
        category: "hematology",
        units: [
            {
                createdAt: "2025-07-07T07:10:42.139Z",
                updatedAt: "2025-07-07T07:10:42.139Z",
                syncStatus: "pending",
                isArchived: false,
                id: "L/L",
                name: "L/L"
            },
            {
                createdAt: "2025-07-07T07:10:42.139Z",
                updatedAt: "2025-07-07T07:10:42.139Z",
                syncStatus: "pending",
                isArchived: false,
                id: "%",
                name: "%"
            }
        ],
        limits: [
            {
                biomarkerId: "hct",
                unitId: "%",
                sex: "male",
                age: {
                    min: 0,
                    max: 999
                },
                min: 40,
                max: 50
            },
            {
                biomarkerId: "hct",
                unitId: "%",
                sex: "female",
                age: {
                    min: 0,
                    max: 999
                },
                min: 35,
                max: 47
            },
            {
                biomarkerId: "hct",
                unitId: "L/L",
                sex: "male",
                age: {
                    min: 0,
                    max: 999
                },
                min: 0.4,
                max: 0.5
            },
            {
                biomarkerId: "hct",
                unitId: "L/L",
                sex: "female",
                age: {
                    min: 0,
                    max: 999
                },
                min: 0.35,
                max: 0.47
            }
        ],
        isAddable: true,
        isEditable: true,
        isVisible: true,
        isFavourite: false,
        syncStatus: "pulled",
        userLimits: {
            "%": {
                min: 40,
                max: 50
            },
            "L/L": {
                min: 0.4,
                max: 0.5
            }
        }
    }
};

export const biomarkerRecordsInLimitsMocks: Record<
    keyof typeof biomarkerMocks,
    BiomarkerRecordModel
> = {
    hct: {
        id: "hct",
        biomarkerId: "hct",
        unitId: "L/L",
        value: 0.1,
        valueOperator: "=",
        createdAt: "2025-07-10T00:00:00.000Z",
        updatedAt: "2025-07-10T00:00:00.000Z",
        syncStatus: "pending",
        isArchived: false
    },
    acth: {
        id: "acth",
        biomarkerId: "acth",
        unitId: "pg/mL",
        value: 100,
        valueOperator: "=",
        createdAt: "2025-07-10T00:00:00.000Z",
        updatedAt: "2025-07-10T00:00:00.000Z",
        syncStatus: "pending",
        isArchived: false
    },
    total_cholesterol: {
        id: "total_cholesterol",
        biomarkerId: "total_cholesterol",
        unitId: "mg/dL",
        value: 100,
        valueOperator: "=",
        createdAt: "2025-07-10T00:00:00.000Z",
        updatedAt: "2025-07-10T00:00:00.000Z",
        syncStatus: "pending",
        isArchived: false
    }
};

export const biomarkerRecordsOffLimitsMocks: Record<
    keyof typeof biomarkerMocks,
    BiomarkerRecordModel
> = {
    hct: {
        id: "hct",
        biomarkerId: "hct",
        unitId: "L/L",
        value: 0.1,
        valueOperator: "=",
        createdAt: "2025-07-10T00:00:00.000Z",
        updatedAt: "2025-07-10T00:00:00.000Z",
        syncStatus: "pending",
        isArchived: false
    },
    acth: {
        id: "acth",
        biomarkerId: "acth",
        unitId: "pg/mL",
        value: 100,
        valueOperator: "=",
        createdAt: "2025-07-10T00:00:00.000Z",
        updatedAt: "2025-07-10T00:00:00.000Z",
        syncStatus: "pending",
        isArchived: false
    },
    total_cholesterol: {
        id: "total_cholesterol",
        biomarkerId: "total_cholesterol",
        unitId: "mg/dL",
        value: 124,
        valueOperator: "=",
        createdAt: "2025-07-10T00:00:00.000Z",
        updatedAt: "2025-07-10T00:00:00.000Z",
        syncStatus: "pending",
        isArchived: false
    }
};
