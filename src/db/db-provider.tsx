import { Capacitor } from "@capacitor/core";
import { Device } from "@capacitor/device";
import { ReactNode, useEffect, useRef, useState } from "react";
import { autoSyncHealthToRecords } from "../features/health-sync/health-sync-db-sync";
import { useCurrentUser } from "../features/users/users-db-hooks";
import { useAacLoading } from "../hooks/useAacLoading";
import { useUpdatingRef } from "../hooks/useUpdatingRef";
import useStore from "../store/store";
import { setAppLanguage } from "../utils/app";
import { parseValidLocale } from "../utils/i18n/locales";
import { nukeQueryCache } from "./db-cache/useCachedLiveQuery";
import { useAuthId, useAuthToken, useLocale } from "./db-hooks";
import { MigrationStatus, runAllMigrations } from "./db-migrators";
import { getLocale, nukeDb } from "./db-queries";
import { AuthToken } from "./db-schemas";
import { useDbSeeds } from "./db-seeds/db-seeds-hooks";
import { forceSyncDb } from "./db-sync/db-sync";
import { useDbSync } from "./db-sync/db-sync-hooks";

interface DBProviderProps {
    children: ReactNode;
    onReady?: () => void;
}

export const DBProvider = ({ children, onReady }: DBProviderProps) => {
    const [isMigrating, setIsMigrating] = useState(true);
    const [isLoading, setIsLoading] = useState(true);
    const [isStale, setIsStale] = useState(true);

    /**
     * Backward compatibility with the old zustand user storage
     */
    const initZustandStorage = useStore((state) => state.initStorage);
    const removeZustandUser = useStore((state) => state.removeUser);
    const zustandUser = useStore((state) => state.user);

    /**
     * Subscribe to the database info
     */
    const { isReady: isAuthIdReady, authId } = useAuthId();
    const { isReady: isAuthTokenReady, authToken } = useAuthToken();
    const { isReady: isUserReady, user } = useCurrentUser();
    const { isReady: isLocaleReady } = useLocale();

    /**
     * Loading indicator
     */
    const {
        present: presentLoading,
        dismiss: dismissLoading,
        overlay: loadingOverlay
    } = useAacLoading();
    const showLoadingRef = useUpdatingRef(() => {
        presentLoading();
    });

    const onReadyRef = useUpdatingRef(onReady);
    const prevAuthIdRef = useRef(authId);

    /**
     * Handle the auth change
     * - nukes data when user logs out
     * - shows loading indicator when user logs in
     * - forces a sync on auth change
     */
    const onAuthChangeRef = useUpdatingRef(
        (newAuthId?: string, newAuthToken?: AuthToken) => {
            const handleLogout = async () => {
                if (user) {
                    removeZustandUser(); // TODO: remove this once dropped from store
                }

                nukeQueryCache();
                await nukeDb();

                forceSyncDb();
                prevAuthIdRef.current = undefined;
            };

            const handleLogin = async () => {
                // partial login is when the user signed up with email but not verified it yet
                const isPartialLogin = newAuthId && !newAuthToken?.idToken;

                // for partial login, we don't want to show loading indicator
                if (!isPartialLogin) {
                    showLoadingRef.current();
                }

                forceSyncDb();
                prevAuthIdRef.current = newAuthId;
            };

            const isLogout =
                newAuthId === undefined &&
                prevAuthIdRef.current !== undefined &&
                !newAuthToken;

            if (isLogout) {
                handleLogout();
                return;
            }

            const isLogin =
                newAuthId !== undefined &&
                prevAuthIdRef.current === undefined &&
                newAuthToken;

            if (isLogin) {
                handleLogin();
                return;
            }

            // just force a sync to make sure the data is up to date
            forceSyncDb();
        }
    );

    /**
     * Critical data is ready
     */
    const isReady =
        !isLoading &&
        !isStale &&
        !isMigrating &&
        isAuthIdReady &&
        isAuthTokenReady &&
        isLocaleReady &&
        isUserReady;

    /**
     * Call the onReady callback if the database is ready
     */
    useEffect(() => {
        if (isReady) {
            onReadyRef.current?.();
        } else {
            showLoadingRef.current();
        }
    }, [isReady, onReadyRef, showLoadingRef]);

    /**
     * Setup the database sync with the remote server
     */
    useDbSync({
        isEnabled: !isMigrating,
        onFinished: () => {
            setIsStale(false);
            dismissLoading();
        }
    });

    /**
     * Seed the database with required data
     */
    useDbSeeds({ isEnabled: isReady });

    /**
     * Initialize the zustand storage
     */
    useEffect(() => {
        initZustandStorage();
    }, [initZustandStorage]);

    /**
     * Run the migrations if the user is set
     */
    useEffect(() => {
        if (!zustandUser) {
            setIsMigrating(false); // nothing to migrate
            return;
        }

        runAllMigrations({
            storeUser: zustandUser,
            onStatusChange: (status) => {
                if (status === MigrationStatus.COMPLETED) {
                    setIsMigrating(false);
                }
            }
        });
    }, [zustandUser]);

    /**
     * Force a sync of the database if the auth id changes
     */
    useEffect(() => {
        if (isAuthIdReady && isAuthTokenReady) {
            onAuthChangeRef.current(authId, authToken);
        }
    }, [isAuthIdReady, isAuthTokenReady, authId, authToken, onAuthChangeRef]);

    /**
     * Initialize
     */
    useEffect(() => {
        const initLocale = async () => {
            let locale = await getLocale();

            if (!locale) {
                // If no locale is set, use the device language
                const deviceLanguageTag = await Device.getLanguageTag();
                locale = parseValidLocale(deviceLanguageTag.value);
            }

            await setAppLanguage(locale);
        };

        const initHealthSync = async () => {
            const platform = Capacitor.getPlatform();
            autoSyncHealthToRecords({ force: false, platform });
        };

        const init = async () => {
            setIsLoading(true);
            await initLocale();
            setIsLoading(false);

            // no need to wait for following tasks to complete
            initHealthSync(); //
        };

        if (!isMigrating && isUserReady) {
            init();
        }
    }, [isMigrating, isUserReady]);

    return (
        <>
            {loadingOverlay}
            {isReady ? <>{children}</> : null}
        </>
    );
};
