import { useLiveQuery } from "dexie-react-hooks";

const CACHE = new Map<string, any>();

/**
 * A hook that caches the result of a live query and returns it during the next data load until the query is updated
 * @param querier - A function that returns a promise or a value
 * @param deps - An array of dependencies that will trigger a re-fetch of the query
 * @param defaultResult - A default value to return during the query is loading
 * @returns The result of the query or the default value during the query is loading
 */
export function useCachedLiveQuery<T, TDefault = undefined>(
    querier: () => Promise<T> | T,
    deps: any[] = [],
    defaultResult?: TDefault
): T | TDefault | undefined {
    const cacheKey = JSON.stringify(deps);
    const cachedValue = CACHE.get(cacheKey) as T | undefined;

    const result = useLiveQuery(querier, deps, cachedValue ?? defaultResult);

    // Update cache when we get a new result
    if (result !== undefined && result !== defaultResult) {
        CACHE.set(cacheKey, result);
    }

    return result;
}

export const setQueryCache = (key: any[], value: any) => {
    CACHE.set(JSON.stringify(key), value);
};

export const nukeQueryCache = () => {
    CACHE.clear();
};
