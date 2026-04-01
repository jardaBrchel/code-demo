import { useCallback, useEffect, useRef } from "react";
import { refreshAiSummaryByType } from "./ai-summaries-db-sync";
import { SummaryType } from "./ai-summaries-db-schemas";

type UseAiSummaryRefreshProps = {
    type: SummaryType;
    enabled?: boolean;
    timestamp?: number | null;
};
export const useAiSummaryRefresh = ({
    type,
    enabled = true,
    timestamp = null
}: UseAiSummaryRefreshProps) => {
    const isRefreshing = useRef(false);

    const refresh = useCallback(async (refreshType: SummaryType) => {
        if (isRefreshing.current) {
            return;
        }

        isRefreshing.current = true;
        try {
            await refreshAiSummaryByType(refreshType);
        } finally {
            isRefreshing.current = false;
        }
    }, []);

    useEffect(() => {
        if (enabled) {
            refresh(type);
        }
    }, [enabled, type, timestamp, refresh]);

    return { refresh };
};
