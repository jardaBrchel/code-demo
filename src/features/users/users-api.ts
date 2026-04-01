import { z } from "zod";
import { AuthToken, authTokenSchema } from "../../db/db-schemas";
import { fetchApiGet, fetchApiPost } from "../../server/api";
import { getTzOffset } from "../../utils/date";
import { getWeekStartFromCountry } from "../../utils/countries";
import { userSchema } from "./users-db-schemas";
import type {
    UserJobType,
    UserSleepType,
    UserSmokeType,
    UserDietType
} from "../../pages/Auth/Onboarding/Onboarding.type";

export const authResponseSchema = z.object({
    user: userSchema,
    token: authTokenSchema
});

export const emailSignupResponseSchema = authResponseSchema.omit({
    token: true
});

const emailLoginInputSchema = z.object({
    type: z.literal("email"),
    email: z.string(),
    password: z.string()
});

const googleLoginInputSchema = z.object({
    type: z.literal("google"),
    idToken: z.string(),
    email: z.string()
});

const appleLoginInputSchema = z.object({
    type: z.literal("apple"),
    idToken: z.string(),
    email: z.string().nullish(),
    nonce: z.string()
});

const loginInputSchema = z.discriminatedUnion("type", [
    googleLoginInputSchema,
    appleLoginInputSchema,
    emailLoginInputSchema
]);

export type GoogleLoginInput = z.infer<typeof googleLoginInputSchema>;
export type AppleLoginInput = z.infer<typeof appleLoginInputSchema>;
export type EmailLoginInput = z.infer<typeof emailLoginInputSchema>;

export type LoginInput = z.infer<typeof loginInputSchema>;

/**
 * Login with email, google or apple
 * @param input - Login input
 * @returns User auth response
 */
export const login = async (input: LoginInput) => {
    const response = await fetchApiPost("/users/login", {
        body: JSON.stringify(input)
    });

    const parsedResponse = authResponseSchema.safeParse(response);

    if (!parsedResponse.success) {
        throw new Error("Invalid login response");
    }
    return parsedResponse.data;
};

export const signupBaseInputSchema = userSchema
    .extend({
        // TODO: add these fields to the schema
        platform: z.string().max(16),
        language: z.string().max(16)
    })
    .partial({ name: true })
    .omit({
        syncStatus: true,
        isArchived: true,
        createdAt: true,
        updatedAt: true,
        firebaseId: true,
        id: true
    });

export type SignupBaseInput = z.infer<typeof signupBaseInputSchema>;

const emailSignupInputSchema = signupBaseInputSchema.merge(
    emailLoginInputSchema
);

export type EmailSignupInput = z.infer<typeof emailSignupInputSchema>;

const googleSignupInputSchema = signupBaseInputSchema.merge(
    googleLoginInputSchema
);
const appleSignupInputSchema = signupBaseInputSchema.merge(
    appleLoginInputSchema
);

const signupInputSchema = z.discriminatedUnion("type", [
    emailSignupInputSchema,
    googleSignupInputSchema,
    appleSignupInputSchema
]);

export type SignupInput = z.infer<typeof signupInputSchema>;

const socialSignupInputSchema = z.discriminatedUnion("type", [
    googleSignupInputSchema,
    appleSignupInputSchema
]);

type DeleteAccountInput = {
    type: string;
    password?: string;
};

export type SocialSignupInput = z.infer<typeof socialSignupInputSchema>;
/**
 * Signin with google or apple
 * @param param0 - Signin input
 * @returns User auth response
 */
export const socialSignup = async ({
    type,
    weekStart: defaultWeekStart,
    ...otherProps
}: SocialSignupInput) => {
    const timeZone = getTzOffset();
    const weekStart =
        getWeekStartFromCountry(otherProps.country) ?? defaultWeekStart;

    const response = await fetchApiPost("/users/registration", {
        body: JSON.stringify({
            registrationType: type,
            timeZone,
            weekStart,
            ...otherProps
        })
    });

    // Get headers for Apple and Google
    const parsedResponse = authResponseSchema.safeParse(response);

    if (!parsedResponse.success) {
        throw new Error("Invalid registration response");
    }

    return parsedResponse.data;
};

export const emailSignup = async ({
    weekStart: defaultWeekStart,
    ...input
}: EmailSignupInput) => {
    const timeZone = getTzOffset();
    const weekStart =
        getWeekStartFromCountry(input.country) ?? defaultWeekStart;

    const response = await fetchApiPost("/users/registration", {
        body: JSON.stringify({
            registrationType: "email",
            timeZone,
            weekStart,
            ...input
        })
    });

    // Get headers for Apple and Google
    const parsedResponse = emailSignupResponseSchema.safeParse(response);

    if (!parsedResponse.success) {
        throw new Error("Invalid registration response");
    }

    return parsedResponse.data;
};

export const deleteAccount = async (input: DeleteAccountInput) => {
    const response = await fetchApiPost("/users/delete-account", {
        body: JSON.stringify({
            ...input
        })
    });

    if (!response?.success) {
        throw new Error("Invalid deleteAccount response");
    }

    return true;
};

export type LinkAccountInput = { userId: string; login: LoginInput };

/**
 * Link account with email, google or apple
 * @param param0 - Signin input
 * @returns User auth response
 */
export const linkAccount = async ({ userId, login }: LinkAccountInput) => {
    const response = await fetchApiPost("/users/link-account", {
        body: JSON.stringify({
            userId,
            login
        })
    });

    // Get headers for Apple and Google
    const parsedResponse = authResponseSchema.safeParse(response);

    if (!parsedResponse.success) {
        throw new Error("Invalid registration response");
    }

    return parsedResponse.data;
};

export const forgotPass = async (email: string) => {
    const response = await fetchApiGet(`/users/send-forgot-pass/${email}`);

    const parsedResponse = z
        .object({
            message: z.string()
        })
        .safeParse(response);

    if (!parsedResponse.success) {
        throw new Error("Invalid forgot password response");
    }
    return parsedResponse.data;
};

export const refreshAuthToken = async (
    authToken: AuthToken
): Promise<AuthToken | undefined> => {
    const response = await fetchApiPost("/users/refresh-token", {
        noAuthToken: true,
        body: JSON.stringify({
            refreshToken: authToken.refreshToken
        })
    });

    const parsedResponse = authTokenSchema
        .omit({ type: true })
        .safeParse(response);

    if (!parsedResponse.success) {
        return undefined;
    }

    return { ...parsedResponse.data, type: authToken.type };
};

export const addDeviceToken = async (token: string) => {
    const response = await fetchApiPost("/users/add-device-token", {
        body: JSON.stringify({
            token
        })
    });

    if (!response?.success) {
        throw new Error("Invalid addDeviceToken response");
    }

    return true;
};

export const pushOnboardingData = async (data: {
    jobType?: UserJobType;
    sleepPattern?: UserSleepType;
    smokingStatus?: UserSmokeType;
    dietType?: UserDietType;
    journalReminderTime?: string;
}) => {
    const response = await fetchApiPost("/users/push-onboarding-data", {
        body: JSON.stringify(data)
    });

    if (!response?.success) {
        throw new Error("Invalid pushOnboardingData response");
    }

    return true;
};
