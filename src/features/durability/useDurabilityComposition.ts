import { useLoadingLiveQuery } from "../../db/db-cache/useLoadingLiveQuery";
import { useAuthId } from "../../db/db-hooks";
import { getDurabilityComposition } from "./durability-api";

export function useDurabilityComposition(
    enabled: boolean,
    durabilityRecordId: string | undefined
) {
    const { authId } = useAuthId();

    return useLoadingLiveQuery(async () => {
        if (!authId || !enabled) {
            return null;
        }
        try {
            return await getDurabilityComposition();
        } catch {
            return null;
        }
    }, [authId, enabled, durabilityRecordId]);
}
