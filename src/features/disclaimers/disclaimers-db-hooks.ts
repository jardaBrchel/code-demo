import { useMemo } from "react";
import { useLoadingLiveQuery } from "../../db/db-cache/useLoadingLiveQuery";
import { updatedAtSorterDesc } from "../../utils/date";
import {
    getDisclaimerAcceptancesByDisclaimerId,
    getDisclaimersByType
} from "./disclaimers-db-queries";
import { DisclaimerWithAcceptances } from "./disclaimers-types";

export const useLatestDisclaimerByTypeWithAcceptance = (type: string) => {
    const { data: disclaimers, isLoading: isLoadingDisclaimers } =
        useLoadingLiveQuery(() => getDisclaimersByType(type), [type]);

    const latestDisclaimer = useMemo(() => {
        return disclaimers?.sort(updatedAtSorterDesc)[0];
    }, [disclaimers]);

    const { data: acceptances, isLoading: isLoadingAcceptances } =
        useLoadingLiveQuery(
            () =>
                latestDisclaimer?.id
                    ? getDisclaimerAcceptancesByDisclaimerId(
                          latestDisclaimer?.id
                      )
                    : [],
            [latestDisclaimer?.id]
        );

    const data = useMemo((): DisclaimerWithAcceptances | null => {
        if (!latestDisclaimer) {
            return null;
        }

        return {
            ...latestDisclaimer,
            acceptances: acceptances || []
        };
    }, [latestDisclaimer, acceptances]);

    return {
        isLoading: isLoadingDisclaimers || isLoadingAcceptances,
        data
    };
};
