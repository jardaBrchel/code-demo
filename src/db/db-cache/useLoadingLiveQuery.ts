import { useLiveQuery } from "dexie-react-hooks";

export type LoadingLiveQueryResult<T, TDefault = undefined> = {
    /**
     * The result of the query or undefined during the query is loading
     */
    data: T | TDefault | undefined;
    /**
     * A boolean indicating if the query is loading
     */
    isLoading: boolean;
};

/**
 * A hook that returns the result of a live query and a boolean indicating if the query is loading
 * @param querier - A function that returns a promise or a value
 * @param deps - An array of dependencies that will trigger a re-fetch of the query
 * @returns The result of the query or undefined during the query is loading and a boolean indicating if the query is loading
 */
export function useLoadingLiveQuery<T, TDefault = undefined>(
    querier: () => Promise<T> | T,
    deps: any[] = []
): LoadingLiveQueryResult<T, TDefault> {
    const result = useLiveQuery(querier, deps, "LOADING");
    const isLoading = result === "LOADING";

    return {
        data: isLoading ? undefined : result,
        isLoading
    };
}
