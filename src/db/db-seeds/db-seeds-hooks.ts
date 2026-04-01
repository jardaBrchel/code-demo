import { useEffect, useRef } from "react";
import {
    createBiomarkerRecord,
    getBiomarkerRecordsByBiomarkerId
} from "../../features/biomarkers/biomarkers-db-queries";
import { BiomarkerId } from "../../features/biomarkers/biomarkers-types";
import { useCurrentUser } from "../../features/users/users-db-hooks";
import { UserModel } from "../../features/users/users-db-schemas";
import { db } from "../db";
import { useLastPullAt } from "../db-sync/db-sync-hooks";
import { weightUnitSchema } from "../db-schemas";

const seedWeightRecord = async (currentUser: UserModel) => {
    const weightRecords = await getBiomarkerRecordsByBiomarkerId(
        BiomarkerId.Weight
    );

    const unitId = weightUnitSchema.safeParse(currentUser?.weightUnits).success
        ? currentUser?.weightUnits
        : weightUnitSchema.Enum.kg;

    // If no weight record exists, create one based on the user's profile weight
    if (!weightRecords?.length && currentUser?.weight) {
        await createBiomarkerRecord({
            biomarkerId: BiomarkerId.Weight,
            unitId,
            createdAt: new Date().toISOString(),
            value: currentUser.weight,
            valueOperator: "="
        });
    }
};

const useBiomarkerRecordsDbSeed = ({ isEnabled }: { isEnabled: boolean }) => {
    const inProgressRef = useRef(false);

    const { user: currentUser, isReady: isUserReady } = useCurrentUser();
    const { lastPullAt, isReady: isLastPullAtReady } = useLastPullAt(
        db.biomarkerRecords.name
    );

    /**
     * Seed the weight biomarker record if the user is ready and the last pull at is ready
     * - we need to wait for the last pull of biomarker records to check if the weight record already exists in the remote database
     * - we need to wait for the user to be ready so that we can get the current user's weight
     */
    useEffect(() => {
        if (
            !inProgressRef.current &&
            isEnabled &&
            isUserReady &&
            currentUser &&
            isLastPullAtReady &&
            lastPullAt
        ) {
            inProgressRef.current = true;
            seedWeightRecord(currentUser);
        }
    }, [isEnabled, isLastPullAtReady, lastPullAt, isUserReady, currentUser]);
};
/**
 * This hook is used to seed the database with required data
 * @param isEnabled - Whether to enable the seeding
 */
export const useDbSeeds = ({ isEnabled }: { isEnabled: boolean }) => {
    useBiomarkerRecordsDbSeed({ isEnabled });
};
