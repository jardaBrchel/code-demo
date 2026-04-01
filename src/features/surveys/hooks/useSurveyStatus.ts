import { useEffect, useRef } from "react";
import { getSurveyStatus } from "../../../features/surveys/surveys-api";
import { useCurrentUser } from "../../../features/users/users-db-hooks";
import {
    setSurveyLocalStatus,
    useSurveyLocalStatus
} from "../../../store/store";
import { withSingleProgressGuard } from "../../../utils/fn-utils";

export const useSurveyStatus = (surveyKey: string) => {
    const status = useSurveyLocalStatus(surveyKey);
    const { user } = useCurrentUser();

    const isFetchingRef = useRef(false);

    useEffect(() => {
        if (!user?.id) {
            return;
        }

        const checkSurveyStatus = async () => {
            const status = await getSurveyStatus({
                userId: user.id,
                key: surveyKey
            });
            setSurveyLocalStatus(surveyKey, status);
        };

        const triggerCheck = withSingleProgressGuard(
            checkSurveyStatus,
            isFetchingRef
        );
        triggerCheck();
    }, [user?.id, surveyKey]);

    return status;
};
