import { z } from "zod";
import { db } from "./db";
import { authTokenSchema } from "./db-schemas";
import { query } from "./db-utils";

const CTX_IDS = {
    AUTH_ID: "AUTH_ID", // id of the current user
    AUTH_TOKEN: "AUTH_TOKEN", // auth token of the current user
    LOCALE: "LOCALE", // locale of the current user
    PREMIUM: "PREMIUM" // premium status of the current user
};

/**
 * Set the authentication id of the current user.
 * @param id - the id of the user
 * @returns the id of the user
 */
export const setAuthId = query({
    inputSchema: z.string(),
    outputSchema: z.string(),
    handler: async ({ input }) => {
        await db.__ctx.put({ id: CTX_IDS.AUTH_ID, value: input });
        return input;
    }
});

/**
 * Get the authentication id of the current user.
 * @returns the authentication id of the current user
 */
export const getAuthId = query({
    inputSchema: z.void(),
    outputSchema: z.string(),
    handler: async () => {
        const ctx = await db.__ctx.get(CTX_IDS.AUTH_ID);
        return ctx?.value as string;
    }
});

/**
 * Set the authentication token of the current user.
 * @param token - the auth token of the user
 * @returns void
 */
export const setAuthToken = query({
    inputSchema: authTokenSchema,
    outputSchema: z.void(),
    handler: async ({ input }) => {
        await db.__ctx.put({ id: CTX_IDS.AUTH_TOKEN, value: input });
    }
});

/**
 * Get the authentication token of the current user.
 * @returns the authentication token of the current user
 */
export const getAuthToken = query({
    inputSchema: z.void(),
    outputSchema: authTokenSchema,
    handler: async () => {
        const token = await db.__ctx.get(CTX_IDS.AUTH_TOKEN);
        return token?.value as z.infer<typeof authTokenSchema> | undefined;
    }
});

/**
 * Set the authentication of the current user.
 * @param id - the id of the user
 * @param token - the auth token of the user
 * @returns the id of the user
 */
export const setAuth = query({
    inputSchema: z.object({
        id: z.string(),
        token: authTokenSchema
    }),
    outputSchema: z.string(),
    handler: async ({ input }) => {
        await setAuthId(input.id);
        await setAuthToken(input.token);

        return input.id;
    }
});

/**
 * Delete the authentication token of the current user.
 * @returns void
 */
export const deleteAuthToken = query({
    inputSchema: z.void(),
    outputSchema: z.void(),
    handler: async () => {
        await db.__ctx.delete(CTX_IDS.AUTH_TOKEN);
    }
});

/**
 * Clear the authentication data of the current user.
 * @returns void
 */
export const clearAuth = query({
    inputSchema: z.void(),
    outputSchema: z.void(),
    handler: async () => {
        await db.__ctx.delete(CTX_IDS.AUTH_ID);
        await db.__ctx.delete(CTX_IDS.AUTH_TOKEN);
    }
});

/**
 * Get the locale of the current user.
 * @returns the locale that was set
 */
export const getLocale = async () => {
    const locale = await db.__ctx.get(CTX_IDS.LOCALE);
    return locale?.value ? String(locale?.value) : undefined;
};

type SetLocaleProps = {
    locale: string;
};

/**
 * Set the locale of the current user.
 * @param locale - the locale to set
 * @returns the locale that was set
 */
export const setLocale = async ({ locale }: SetLocaleProps) =>
    db.__ctx.put({ id: CTX_IDS.LOCALE, value: locale });

/**
 * Get the premium status of the current user.
 * @returns true if the user is premium, false if the user is not premium, undefined if the premium status is not set
 */
export const getPremium = async () => {
    const premium = await db.__ctx.get(CTX_IDS.PREMIUM);
    return premium?.value ? Boolean(premium.value) : undefined;
};

/**
 * Set the premium status of the current user.
 * @param premium - true if the user is premium, false if the user is not premium
 * @returns true if the premium status is set, false if the premium status is not set
 */
export const setPremium = async (premium: boolean) =>
    db.__ctx.put({ id: CTX_IDS.PREMIUM, value: premium });

/**
 * This is a dangerous query that will delete all data from the database.
 * Use with caution.
 */
export const nukeDb = query({
    inputSchema: z.void(),
    outputSchema: z.void(),
    handler: async () => {
        Object.values(db._allTables).forEach((table) => {
            table.clear();
        });
    }
});
