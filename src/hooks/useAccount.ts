import { useMemo } from "react";
import { useCurrentUser } from "../features/users/users-db-hooks";
import { useStoreUser } from "../store/store";

export type AccountStatus = "LOADING" | "AUTHENTICATED" | "NO_ACCOUNT";

export const useAccount = () => {
    const {
        user: currentUser,
        isAuthenticated,
        isReady: isUserReady
    } = useCurrentUser();

    const zustandUser = useStoreUser();

    const status = useMemo(() => {
        if (!isUserReady) {
            return "LOADING";
        }

        if (isAuthenticated) {
            return "AUTHENTICATED";
        }

        if (!zustandUser && !currentUser) {
            return "NO_USER_FOUND";
        }

        if (currentUser?.firebaseId) {
            return "AUTHENTICATED";
        }

        return "NO_ACCOUNT";
    }, [isUserReady, isAuthenticated, zustandUser, currentUser]);

    return {
        status,
        isLoading: !isUserReady
    };
};
