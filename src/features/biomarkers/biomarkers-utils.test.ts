import { BiomarkerUnitModel } from "./biomarkers-db-schemas";
import { isBiomarkerUnitKeyFactory, hasOldBloodwork } from "./biomarkers-utils";

describe("utils/units", () => {
    describe("isEqualToUnitKeyFactory", () => {
        test("isEqualUnit returns true for valid alias", () => {
            const result = isBiomarkerUnitKeyFactory("μmol/l")({
                id: "umol/l",
                name: "umol/l",
                alt_names: []
            } as unknown as BiomarkerUnitModel);
            expect(result).toBe(true);
        });

        test("isEqualUnit returns false for invalid alias", () => {
            const result = isBiomarkerUnitKeyFactory("μmol/l")({
                id: "ukat/l",
                name: "ukat/l",
                alt_names: []
            } as unknown as BiomarkerUnitModel);
            expect(result).toBe(false);
        });

        test("isEqualUnit returns false for non-existent unit", () => {
            const result = isBiomarkerUnitKeyFactory("nonexistent")({
                id: "umol/l",
                name: "umol/l",
                alt_names: []
            } as unknown as BiomarkerUnitModel);
            expect(result).toBe(false);
        });

        test("isEqualUnit is case insensitive", () => {
            const result = isBiomarkerUnitKeyFactory("μmoL/L")({
                id: "UMOL/L",
                name: "UMOL/L",
                alt_names: []
            } as unknown as BiomarkerUnitModel);
            expect(result).toBe(true);
        });

        test("isEqualUnit returns true for relative units", () => {
            const result = isBiomarkerUnitKeyFactory("")({
                id: "%",
                name: "%",
                alt_names: []
            } as unknown as BiomarkerUnitModel);
            expect(result).toBe(false);
        });
    });
});

describe("utils/hasOldBloodwork", () => {
    test("returns true when all blood biomarkers have records older than 6 months", () => {
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        const biomarkers = [
            {
                id: "1",
                name: "Biomarker 1",
                category: "standard_biochemistry",
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                syncStatus: "pushed" as const,
                isArchived: false,
                units: [],
                limits: [],
                isAddable: true,
                isEditable: true,
                isVisible: true,
                isFavourite: false,
                records: [
                    {
                        createdAt: new Date(
                            sixMonthsAgo.getTime() - 1
                        ).toISOString(),
                        updatedAt: new Date(
                            sixMonthsAgo.getTime() - 1
                        ).toISOString(),
                        value: 10,
                        syncStatus: "pushed" as const,
                        isArchived: false,
                        id: "record1",
                        biomarkerId: "1",
                        unitId: "unit1"
                    }
                ]
            },
            {
                id: "2",
                name: "Biomarker 2",
                category: "hematology",
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                syncStatus: "pushed" as const,
                isArchived: false,
                units: [],
                limits: [],
                isAddable: true,
                isEditable: true,
                isVisible: true,
                isFavourite: false,
                records: [
                    {
                        createdAt: new Date(
                            sixMonthsAgo.getTime() - 1
                        ).toISOString(),
                        updatedAt: new Date(
                            sixMonthsAgo.getTime() - 1
                        ).toISOString(),
                        value: 20,
                        syncStatus: "pushed" as const,
                        isArchived: false,
                        id: "record2",
                        biomarkerId: "2",
                        unitId: "unit2"
                    }
                ]
            }
        ];

        expect(hasOldBloodwork(biomarkers)).toBe(true);
    });

    test("returns false when at least one blood biomarker has a recent record", () => {
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        const biomarkers = [
            {
                id: "1",
                name: "Biomarker 1",
                category: "standard_biochemistry",
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                syncStatus: "pushed" as const,
                isArchived: false,
                units: [],
                limits: [],
                isAddable: true,
                isEditable: true,
                isVisible: true,
                isFavourite: false,
                records: [
                    {
                        createdAt: new Date(
                            sixMonthsAgo.getTime() - 1
                        ).toISOString(),
                        updatedAt: new Date(
                            sixMonthsAgo.getTime() - 1
                        ).toISOString(),
                        value: 10,
                        syncStatus: "pushed" as const,
                        isArchived: false,
                        id: "record1",
                        biomarkerId: "1",
                        unitId: "unit1"
                    }
                ]
            },
            {
                id: "2",
                name: "Biomarker 2",
                category: "hematology",
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                syncStatus: "pushed" as const,
                isArchived: false,
                units: [],
                limits: [],
                isAddable: true,
                isEditable: true,
                isVisible: true,
                isFavourite: false,
                records: [
                    {
                        createdAt: new Date(
                            sixMonthsAgo.getTime() + 1
                        ).toISOString(),
                        updatedAt: new Date(
                            sixMonthsAgo.getTime() + 1
                        ).toISOString(),
                        value: 20,
                        syncStatus: "pushed" as const,
                        isArchived: false,
                        id: "record2",
                        biomarkerId: "2",
                        unitId: "unit2"
                    }
                ]
            }
        ];

        expect(hasOldBloodwork(biomarkers)).toBe(false);
    });

    test("returns false when there are no blood biomarkers", () => {
        const biomarkers = [
            {
                id: "1",
                name: "Biomarker 1",
                category: "respiratory",
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                syncStatus: "pushed" as const,
                isArchived: false,
                units: [],
                limits: [],
                isAddable: true,
                isEditable: true,
                isVisible: true,
                isFavourite: false,
                records: [
                    {
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString(),
                        value: 30,
                        syncStatus: "pushed" as const,
                        isArchived: false,
                        id: "record3",
                        biomarkerId: "1",
                        unitId: "unit3"
                    }
                ]
            }
        ];

        expect(hasOldBloodwork(biomarkers)).toBe(false);
    });

    test("returns true when blood biomarkers have no records", () => {
        const biomarkers = [
            {
                id: "1",
                name: "Biomarker 1",
                category: "standard_biochemistry",
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                syncStatus: "pushed" as const,
                isArchived: false,
                units: [],
                limits: [],
                isAddable: true,
                isEditable: true,
                isVisible: true,
                isFavourite: false,
                records: []
            },
            {
                id: "2",
                name: "Biomarker 2",
                category: "hematology",
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                syncStatus: "pushed" as const,
                isArchived: false,
                units: [],
                limits: [],
                isAddable: true,
                isEditable: true,
                isVisible: true,
                isFavourite: false,
                records: []
            }
        ];

        expect(hasOldBloodwork(biomarkers)).toBe(true);
    });
});
