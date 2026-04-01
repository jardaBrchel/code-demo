import { useCallback, useMemo } from "react";
import { db } from "../../db/db";
import { useLoadingLiveQuery } from "../../db/db-cache/useLoadingLiveQuery";
import { createdAtSorterDesc, parseDateFromString } from "../../utils/date";
import { useUserFlag } from "../users-flags/users-flags-db-hooks";
import { upsertUserFlag } from "../users-flags/users-flags-db-queries";
import {
    UserFlagIdEnum,
    userFlagIdEnum,
    userFlagPayloadTypeEnum
} from "../users-flags/users-flags-db-schemas";
import { AiSummaryModel, SummaryType } from "./ai-summaries-db-schemas";
import { isNewSummary } from "./ai-summaries-utils";

// Helper function to get the flag ID for a summary type
const getReadAtFlagId = (type: SummaryType): UserFlagIdEnum | null => {
    switch (type) {
        case "body":
            return userFlagIdEnum.Enum.ai_summary_body_read_at;
        case "bloodwork":
            return userFlagIdEnum.Enum.ai_summary_bloodwork_read_at;
        case "activities":
            return userFlagIdEnum.Enum.ai_summary_activities_read_at;
        default:
            return null;
    }
};

/**
 * Hook to fetch AI summary data for a specific type
 * @param type - The summary type (body, bloodwork, activities)
 * @returns Object with data, isLoading, and error
 */
export const useAiSummary = (type: SummaryType) => {
    const result = useLoadingLiveQuery(
        () => db.aiSummaries.where("type").equals(type).toArray(),
        [type]
    );

    const latestSummary = useMemo(() => {
        return result.data?.sort(createdAtSorterDesc).at(0);
    }, [result.data]);

    return {
        data: latestSummary,
        isLoading: result.isLoading
    };
};

/**
 * Hook to manage AI summary read status for a specific type
 * @param type - The summary type (body, bloodwork, activities)
 * @param summary - The current summary model
 * @returns Object with isNew boolean and markAsRead function
 */
export const useAiSummaryReadStatus = (
    type: SummaryType,
    summary: AiSummaryModel | null
) => {
    const flagId = getReadAtFlagId(type);
    const flag = useUserFlag(flagId);

    const readAt = useMemo(() => {
        if (flag && flag.payload.type === userFlagPayloadTypeEnum.Enum.string) {
            return flag?.payload.value
                ? parseDateFromString(flag.payload.value)
                : undefined;
        }

        return undefined;
    }, [flag]);

    const markAsRead = useCallback(async () => {
        if (!summary || !flagId) {
            return;
        }

        await upsertUserFlag({
            id: flagId,
            payload: {
                type: userFlagPayloadTypeEnum.Enum.string,
                value: new Date().toISOString()
            }
        });
    }, [summary, flagId]);

    const isNew = isNewSummary(summary, readAt);

    return {
        isNew,
        markAsRead
    };
};
