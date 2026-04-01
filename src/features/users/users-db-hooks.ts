import { useCachedLiveQuery } from "../../db/db-cache/useCachedLiveQuery";
import { useAuthId, useAuthToken, usePremium } from "../../db/db-hooks";
import { getUserById } from "./users-db-queries";

/**
 * Get the current user from the database. During loading, it returns null.
 * @returns The current user
 */
export const useCurrentUser = () => {
    const { authId, isReady: isAuthIdReady } = useAuthId();
    const { authToken, isReady: isAuthTokenReady } = useAuthToken();
    const { value: isPremium, isReady: isPremiumReady } = usePremium();

    const user = useCachedLiveQuery(
        () => getUserById(authId ?? ""),
        ["useCurrentUser", authId],
        "LOADING"
    );

    // NOTE: we need to wait for critical data
    const isReady =
        isAuthTokenReady &&
        isAuthIdReady &&
        isPremiumReady &&
        user !== "LOADING";

    return {
        user: isReady ? user : undefined,
        isLoading: !isReady,
        isAuthenticated: !!authToken?.idToken,
        isPremium: isReady ? isPremium : undefined,
        /**
         * @deprecated use isLoading instead
         */
        isReady
    };
};
