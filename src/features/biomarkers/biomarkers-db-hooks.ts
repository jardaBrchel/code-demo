import { db } from "../../db/db";
import { useLoadingLiveQuery } from "../../db/db-cache/useLoadingLiveQuery";
import { BiomarkerModel } from "./biomarkers-db-schemas";
import {
    getBiomarkerById,
    getBiomarkerRecordById
} from "./biomarkers-db-queries";

export const useAllBiomarkers = () => {
    return useLoadingLiveQuery(() => db.biomarkers.toArray());
};

export const useAllBiomarkerRecords = () => {
    return useLoadingLiveQuery(() =>
        db.biomarkerRecords.filter((record) => !record.isArchived).toArray()
    );
};

export const useBiomarkerById = (biomarkerId: string) => {
    return useLoadingLiveQuery(
        () => getBiomarkerById(biomarkerId),
        [biomarkerId]
    );
};

export const useBiomarkersByIds = (biomarkerIds: string[]) => {
    return useLoadingLiveQuery<BiomarkerModel[]>(() => {
        if (!biomarkerIds || biomarkerIds.length === 0) {
            return Promise.resolve([] as BiomarkerModel[]);
        }
        return db.biomarkers.where("id").anyOf(biomarkerIds).toArray();
    }, [JSON.stringify(biomarkerIds)]);
};

export const useBiomarkerRecordById = (recordId: string) => {
    return useLoadingLiveQuery(
        () => getBiomarkerRecordById(recordId),
        [recordId]
    );
};

export const useBiomarkerRecordsByBiomarkerId = (biomarkerId: string) => {
    const result = useLoadingLiveQuery(
        () =>
            db.biomarkerRecords
                .where("biomarkerId")
                .equals(biomarkerId)
                .and((record) => !record.isArchived)
                .toArray(),
        [biomarkerId]
    );
    return result;
};
