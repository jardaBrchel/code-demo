import { useEffect, useState } from "react";
import { useUpdatingRef } from "../../../hooks/useUpdatingRef";
import { withSingleProgressGuard } from "../../../utils/fn-utils";
import { getSurvey, GetSurveyResponse } from "../surveys-api";

type UseSurveyProps = {
    surveyKey: string;
};

export const useSurvey = ({ surveyKey }: UseSurveyProps) => {
    const [survey, setSurvey] = useState<GetSurveyResponse | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const isLoadingRef = useUpdatingRef(isLoading);

    useEffect(() => {
        const initSurvey = async () => {
            setIsLoading(true);

            const response = await getSurvey(surveyKey);

            if (response) {
                setSurvey(response);
            }

            setIsLoading(false);
        };

        const init = withSingleProgressGuard(initSurvey, isLoadingRef);
        init();
    }, [surveyKey, isLoadingRef]);

    return { survey, isLoading };
};
