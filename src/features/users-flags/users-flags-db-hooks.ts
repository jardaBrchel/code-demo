import { useCachedLiveQuery } from "../../db/db-cache/useCachedLiveQuery";
import { getUserFlagById } from "./users-flags-db-queries";
import { UserFlagIdEnum } from "./users-flags-db-schemas";

export const useUserFlag = (id: UserFlagIdEnum | null) => {
    const userFlag = useCachedLiveQuery(
        () => (id ? getUserFlagById(id) : undefined),
        [id]
    );
    return userFlag;
};
