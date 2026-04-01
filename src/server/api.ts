import { get } from "lodash";
import { API_URL } from "../config";
import { getAuthId } from "../db/db-queries";
import {
    getValidAuthToken,
    setAuthTokenExpired
} from "../features/auth/auth-utils";

type Ensure<T, K extends keyof T> = T & { [P in K]-?: T[P] };
type Endpoint = `/${string}`;
type QueryParams = Record<string, unknown>;

/**
 * Custom request init
 * @param noAuthToken - Whether to use the auth token
 * @param queryParams - The query params
 * @returns The custom request init
 */
type CustomRequestInit = RequestInit & {
    noAuthToken?: boolean;
    queryParams?: QueryParams;
};

/**
 * Get the search params from the query params
 * @param queryParams - The query params
 * @returns The search params
 */
export const getSearchParams = (queryParams: QueryParams): URLSearchParams => {
    return new URLSearchParams(
        Object.fromEntries(
            Object.entries(queryParams)
                .filter(([, value]) => value !== undefined)
                .map(([key, value]) => [key, String(value)])
        )
    );
};

/**
 * Get the API URL
 * IMPORTANT: keep this file clean from platform check as it's used in the worker so it does not have access to "window"
 * @param endpoint - The endpoint to fetch from
 * @param queryParams - The query params
 * @returns
 */
export const getApiUrl = (endpoint: string, queryParams?: QueryParams) => {
    const baseUrl = API_URL;

    const url = [
        baseUrl.replace(/\/+$/, ""),
        endpoint.replace(/^\/+/, "")
    ].join("/");

    if (queryParams) {
        const urlSearchParams = getSearchParams(queryParams);
        return `${url}?${urlSearchParams.toString()}`;
    }

    return url;
};

/**
 * Fetch data from the API
 * @param endpoint - The endpoint to fetch from
 * @param options - The options for the fetch request
 * @returns The response from the fetch request
 */
export const fetchApi = async (
    endpoint: Endpoint,
    options: CustomRequestInit = {}
) => {
    const { queryParams, noAuthToken = false, ...restOptions } = options;

    const authId = await getAuthId();
    const authToken = noAuthToken ? undefined : await getValidAuthToken();

    const response = await fetch(getApiUrl(endpoint, queryParams), {
        method: options?.method || "GET",
        headers: {
            "Content-Type": "application/json",
            apiKey: String(process.env.REACT_APP_API_KEY),
            Authorization: authToken?.idToken
                ? `Bearer ${authToken.idToken}`
                : "",
            "x-user-id": authId ?? ""
        },
        ...restOptions
    });

    if (response.status === 401) {
        await setAuthTokenExpired();
    }

    if (!response.ok) {
        let body: unknown = undefined;
        try {
            body = await response.json();
        } catch (err) {
            console.error("Failed to parse error body", err);
        }

        const error: any = new Error(
            `${response.status} - ${response.statusText}`
        );
        error.status = response.status;
        error.statusText = response.statusText;
        error.body = body;

        throw error;
    }

    return response.json();
};

/**
 * Fetch data from the API using GET method
 * @param endpoint - The endpoint to fetch from
 * @param options - The options for the fetch request
 * @returns The response from the fetch request
 */
export const fetchApiGet = async (
    endpoint: `/${string}`,
    options?: CustomRequestInit
) => {
    const data = await fetchApi(endpoint, {
        ...options,
        method: "GET"
    });
    return data;
};

/**
 * Fetch data from the API using POST method
 * @param endpoint - The endpoint to fetch from
 * @param options - The options for the fetch request
 * @returns The response from the fetch request
 */
export const fetchApiPost = async (
    endpoint: `/${string}`,
    options: Ensure<CustomRequestInit, "body">
) => {
    const data = await fetchApi(endpoint, { ...options, method: "POST" });
    return data;
};

/**
 * Get the paginated response from the API
 * @param response - The response from the fetch request
 * @returns The paginated response
 */
export const getPaginatedResponse = (
    response: unknown
): {
    items: unknown[];
    hasMore: boolean;
} => {
    const items = get(response, "items", []);

    return {
        items: Array.isArray(items) ? items : [],
        hasMore: get(response, "hasMore", false) !== false
    };
};
