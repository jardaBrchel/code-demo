import { useEffect, useRef } from "react";
import { forceSyncDb } from "../../db/db-sync/db-sync";
import { SyncTaskKey } from "../../db/db-sync/db-sync-types";
import { postTriggerDurabilityCalculation } from "./durability-api";

/**
 * When `enabled`, calls the API to persist a durability aggregate once, then
 * force-syncs biomarker records. Safe to call from Home while the condition is stable.
 */
export function useDurabilityBackfillTrigger(enabled: boolean) {
    const autoBackfillStartedRef = useRef(false);

    useEffect(() => {
        if (!enabled) {
            autoBackfillStartedRef.current = false;
            return;
        }
        if (autoBackfillStartedRef.current) {
            return;
        }
        autoBackfillStartedRef.current = true;

        let active = true;

        void (async () => {
            let result: Awaited<
                ReturnType<typeof postTriggerDurabilityCalculation>
            > | null = null;
            try {
                result = await postTriggerDurabilityCalculation();
            } catch {
                if (active) {
                    autoBackfillStartedRef.current = false;
                }
                return;
            }

            if (!active) {
                return;
            }

            forceSyncDb({
                taskKeys: [SyncTaskKey.SYNC_BIOMARKER_RECORDS],
                onFinished: () => {
                    if (!active) {
                        return;
                    }
                    if (
                        result &&
                        !result.created &&
                        !result.alreadyPresent &&
                        result.score === null
                    ) {
                        autoBackfillStartedRef.current = false;
                    }
                }
            });
        })();

        return () => {
            active = false;
        };
    }, [enabled]);
}
