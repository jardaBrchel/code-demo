import {
    DEFAULT_LOCALE,
    getLangFromLocale,
    parseValidLocale
} from "../utils/i18n/locales";
import { useCachedLiveQuery } from "./db-cache/useCachedLiveQuery";
import { getAuthId, getAuthToken, getLocale, getPremium } from "./db-queries";

export const useAuthId = () => {
    const authId = useCachedLiveQuery(
        () => getAuthId(),
        ["useAuthId"],
        "LOADING"
    );

    return {
        authId: authId === "LOADING" ? undefined : authId,
        isReady: authId !== "LOADING"
    };
};

export const useAuthToken = () => {
    const authToken = useCachedLiveQuery(
        () => getAuthToken(),
        ["useAuthToken"],
        "LOADING"
    );

    return {
        authToken: authToken === "LOADING" ? undefined : authToken,
        isReady: authToken !== "LOADING"
    };
};

export const useLocale = () => {
    const locale = useCachedLiveQuery(
        () => getLocale(),
        ["useLocale"],
        "LOADING"
    );

    return {
        locale: parseValidLocale(locale ?? DEFAULT_LOCALE),
        language: getLangFromLocale(locale ?? DEFAULT_LOCALE),
        isReady: locale !== "LOADING"
    };
};

export const usePremium = () => {
    const { authId, isReady: isAuthIdReady } = useAuthId();

    const premium = useCachedLiveQuery(
        () => getPremium(),
        ["usePremium", authId],
        "LOADING"
    );

    const isReady = isAuthIdReady && premium !== "LOADING";

    return {
        value: isReady ? Boolean(premium) : undefined,
        isReady
    };
};
