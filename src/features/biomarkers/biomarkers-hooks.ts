import { useMemo, useRef } from "react";
import { TimePeriod } from "../common/common-types";
import {
    useAllBiomarkerRecords,
    useAllBiomarkers,
    useBiomarkerById,
    useBiomarkerRecordsByBiomarkerId
} from "./biomarkers-db-hooks";
import { BiomarkerRecordModel } from "./biomarkers-db-schemas";
import { BiomarkerWithRecords } from "./biomarkers-types";
import {
    getBiomarkerAverageRecord,
    getLastBiomarkerRecord,
    groupBiomarkerRecordsByBiomarkerId
} from "./biomarkers-utils";

type BiomarkerWithAllRecordsProps = {
    biomarkerId: string;
    sort?: (a: BiomarkerRecordModel, b: BiomarkerRecordModel) => number;
};

/**
 * A hook that returns a single biomarker with its records
 * @param biomarkerId - The id of the biomarker to get the records for
 * @returns The biomarker with its records or null if the biomarker is not found
 */
export const useBiomarkerWithAllRecords = ({
    biomarkerId,
    sort
}: BiomarkerWithAllRecordsProps) => {
    const sortRef = useRef(sort);
    sortRef.current = sort;

    const { data: biomarker, isLoading: isLoadingBiomarker } =
        useBiomarkerById(biomarkerId);

    const { data: records, isLoading: isLoadingRecords } =
        useBiomarkerRecordsByBiomarkerId(biomarkerId);

    const data = useMemo(() => {
        if (!biomarker) {
            return null;
        }

        const data = records || [];

        if (sortRef.current) {
            data.sort(sortRef.current);
        }

        return {
            ...biomarker,
            records: records || []
        };
    }, [biomarker, records]);

    return {
        data,
        isLoading: isLoadingBiomarker || isLoadingRecords
    } as const;
};

type BiomarkerWithLastRecordProps = {
    biomarkerId: string;
};

/**
 * A hook that returns a single biomarker with its last record
 * @param biomarkerId - The id of the biomarker to get the last record for
 * @returns The biomarker with its last record or null if the biomarker is not found
 */
export const useBiomarkerWithLastRecord = ({
    biomarkerId
}: BiomarkerWithLastRecordProps) => {
    const { data: biomarker, isLoading: isLoadingBiomarker } =
        useBiomarkerById(biomarkerId);

    const { data: lastRecord, isLoading: isLoadingLastRecord } =
        useLastBiomarkerRecord(biomarkerId);

    const data = useMemo(() => {
        if (!biomarker) {
            return null;
        }

        return {
            ...biomarker,
            lastRecord: lastRecord
        };
    }, [biomarker, lastRecord]);

    return {
        data,
        isLoading: isLoadingBiomarker || isLoadingLastRecord
    } as const;
};

type BiomarkerWithAverageRecordProps = {
    biomarkerId: string;
    timePeriod: TimePeriod;
};

export const useBiomarkerWithAverageRecord = ({
    biomarkerId,
    timePeriod
}: BiomarkerWithAverageRecordProps) => {
    const { data: biomarker, isLoading: isLoadingBiomarker } =
        useBiomarkerById(biomarkerId);

    const { data: records, isLoading: isLoadingRecords } =
        useBiomarkerRecordsByBiomarkerId(biomarkerId);

    const averageRecord = useMemo(() => {
        return getBiomarkerAverageRecord(records || [], timePeriod);
    }, [records, timePeriod]);

    const data = useMemo(() => {
        if (!biomarker) {
            return null;
        }

        return {
            ...biomarker,
            records: records || [],
            averageRecord
        };
    }, [biomarker, averageRecord, records]);

    return {
        data,
        isLoading: isLoadingBiomarker || isLoadingRecords
    } as const;
};

type BiomarkersWithRecordsProps = {
    omitEmpty?: boolean;
};

/**
 * A hook that returns all biomarkers with their records
 * @param omitEmpty - Whether to omit biomarkers with no records
 * @returns An object containing the biomarkers with their records and a boolean indicating if the query is loading
 */
export const useAllBiomarkersWithAllRecords = ({
    omitEmpty = false
}: BiomarkersWithRecordsProps = {}) => {
    const { data: biomarkers, isLoading: isLoadingBiomarkers } =
        useAllBiomarkers();
    const { data: records, isLoading: isLoadingRecords } =
        useAllBiomarkerRecords();

    // Group records by biomarker id
    const recordsByBiomarkerId = useMemo(
        () => groupBiomarkerRecordsByBiomarkerId(records || []),
        [records]
    );

    const biomarkersWithRecords = useMemo((): BiomarkerWithRecords[] => {
        // Filter only biomarkers with records if omitEmpty is true
        const relevantBiomarkers = omitEmpty
            ? biomarkers?.filter(
                  (biomarker) =>
                      recordsByBiomarkerId?.[biomarker.id] &&
                      recordsByBiomarkerId?.[biomarker.id]?.length > 0
              )
            : biomarkers;

        if (!relevantBiomarkers) {
            return [];
        }

        return relevantBiomarkers.map((biomarker) => ({
            ...biomarker,
            records: recordsByBiomarkerId?.[biomarker.id] || []
        }));
    }, [biomarkers, omitEmpty, recordsByBiomarkerId]);

    return {
        data: biomarkersWithRecords,
        isLoading: isLoadingBiomarkers || isLoadingRecords
    };
};

type BiomarkersWithLastRecordProps = {
    categories?: string[];
};

export const useAllBiomarkersWithLastRecord = ({
    categories
}: BiomarkersWithLastRecordProps = {}) => {
    const { data: biomarkers, isLoading: isLoadingBiomarkers } =
        useAllBiomarkersWithAllRecords();

    const biomarkersWithLastRecord = useMemo(() => {
        return biomarkers
            .map((biomarker) => {
                return {
                    ...biomarker,
                    lastRecord: getLastBiomarkerRecord(biomarker.records)
                };
            })
            .filter((biomarker) => {
                if (categories && !categories.includes(biomarker.category)) {
                    return false;
                }

                return biomarker.lastRecord;
            });
    }, [biomarkers, categories]);

    return { data: biomarkersWithLastRecord, isLoading: isLoadingBiomarkers };
};

/**
 * A hook that returns the last biomarker record for a given biomarker id
 * @param biomarkerId - The id of the biomarker to get the last record for
 * @returns The last biomarker record or null if there are no records
 */
export const useLastBiomarkerRecord = (biomarkerId: string) => {
    const { data: records, isLoading: isLoadingRecords } =
        useBiomarkerRecordsByBiomarkerId(biomarkerId);

    const lastRecord = records?.reduce(
        (latestRecord, currentRecord) => {
            if (!latestRecord) {
                return currentRecord;
            }

            return new Date(currentRecord.createdAt) >
                new Date(latestRecord.createdAt)
                ? currentRecord
                : latestRecord;
        },
        null as BiomarkerRecordModel | null
    );

    return {
        data: lastRecord ?? null,
        isLoading: isLoadingRecords
    } as const;
};
