import {
    FREE_AI_PARSER_USAGE_COUNT,
    FREE_BIOMARKER_RECORDS_COUNT
} from "../../config";
import { usePremium } from "../../db/db-hooks";
import { getPremium } from "../../db/db-queries";
import { useBiomarkerRecordsByBiomarkerId } from "../biomarkers/biomarkers-db-hooks";
import { getBiomarkerRecordsByBiomarkerId } from "../biomarkers/biomarkers-db-queries";
import { getUserFlagById } from "../users-flags/users-flags-db-queries";
import { userFlagIdEnum } from "../users-flags/users-flags-db-schemas";

const withGetSubscriptionCheck = <
    T extends (...args: any[]) => Promise<boolean>
>(
    fn: T
) => {
    return async (...args: Parameters<T>) => {
        const premium = await getPremium();

        if (premium) {
            return true;
        }

        return fn(...args);
    };
};

const withUseSubscriptionCheck = <T extends (...args: any[]) => boolean>(
    fn: T
) => {
    return (...args: Parameters<T>) => {
        const { value: isPremium } = usePremium();
        return fn(...args) || Boolean(isPremium);
    };
};

/**
 * Indicates if user can use AI parser
 * based on user membership and usage count
 */
export const canUseAiParser = withGetSubscriptionCheck(async () => {
    const userFlag = await getUserFlagById(
        userFlagIdEnum.Enum.biomarker_parser_usage_count
    );

    if (!userFlag) {
        return true;
    }

    const usageCount = Number(userFlag.payload.value ?? 0);

    return usageCount < FREE_AI_PARSER_USAGE_COUNT;
});

/**
 * Indicates if user can add a record for given biomarker id
 * based existing biomarker records
 */
export const canAddBiomarkerRecord = withGetSubscriptionCheck(
    async (biomarkerId: string) => {
        const records = await getBiomarkerRecordsByBiomarkerId(biomarkerId);
        const usageCount = records?.length || 0;

        return usageCount < FREE_BIOMARKER_RECORDS_COUNT;
    }
);

export const useCanAddBiomarkerRecord = withUseSubscriptionCheck(
    (biomarkerId: string) => {
        const { data: records } = useBiomarkerRecordsByBiomarkerId(biomarkerId);
        const usageCount = records?.length || 0;

        return usageCount < FREE_BIOMARKER_RECORDS_COUNT;
    }
);
