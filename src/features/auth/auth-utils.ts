import { SocialLogin } from "@capgo/capacitor-social-login";
import { isPlatform } from "@ionic/react";
import {
    deleteAuthToken,
    getAuthToken,
    setAuth,
    setAuthId,
    setAuthToken
} from "../../db/db-queries";
import { AuthToken } from "../../db/db-schemas";
import { generateNonce, getHashedNonceHex } from "../../utils/auth";
import {
    AppleLoginInput,
    emailSignup as emailSignupApi,
    EmailSignupInput,
    GoogleLoginInput,
    linkAccount,
    login,
    refreshAuthToken,
    SignupBaseInput,
    socialSignup as socialSignupApi
} from "../users/users-api";
import { upsertUser } from "../users/users-db-queries";
import { Capacitor } from "@capacitor/core";

export const initSocialAuth = () => {
    return SocialLogin.initialize({
        google: {
            webClientId:
                "522958466123-6i92rsk2sedabkigga1m6olr4df1bsvs.apps.googleusercontent.com",
            iOSClientId:
                "522958466123-3p7r1r7ib9gk79p8au1ioqp8v2gmt52n.apps.googleusercontent.com",
            mode: "online"
        },
        // Can't have apple object in config for Android
        ...(isPlatform("ios")
            ? {
                  apple: {}
              }
            : {})
    });
};

const getAppleLoginInput = async (): Promise<AppleLoginInput> => {
    const nonce = generateNonce(10);
    const hashedNonceHex = getHashedNonceHex(nonce);

    const loginData = await SocialLogin.login({
        provider: "apple",
        options: {
            scopes: ["email", "name"],
            nonce: hashedNonceHex
        }
    });

    const idToken = loginData?.result?.accessToken?.token as string;
    const email = loginData?.result?.profile?.email as string;

    return {
        type: "apple",
        idToken,
        email,
        nonce
    };
};

const getGoogleLoginInput = async (): Promise<GoogleLoginInput> => {
    let loginData;
    try {
        loginData = await SocialLogin.login({
            provider: "google",
            options: {}
        });
    } catch (error) {
        console.error("Google login error:", error);
        throw error;
    }

    if (loginData.result.responseType === "offline") {
        throw new Error("Google login is not supported in offline mode");
    }

    const idToken = loginData?.result?.idToken || "";
    const email = loginData?.result?.profile?.email || "";

    return {
        type: "google",
        idToken,
        email
    };
};

export const emailLogin = async (email: string, password: string) => {
    const { token: authToken, user } = await login({
        type: "email",
        email,
        password
    });

    const userId = await upsertUser(user);

    if (userId) {
        await setAuth({ id: userId, token: authToken });
    } else {
        await deleteAuthToken();
    }
};

/**
 * Invokes social login and updates the auth state
 * @param provider - Provider type
 */
export const socialLogin = async (provider: "google" | "apple") => {
    await initSocialAuth();

    const socialData =
        provider === "google"
            ? await getGoogleLoginInput()
            : await getAppleLoginInput();

    try {
        const { token: authToken, user } = await login(socialData);
        const userId = await upsertUser(user);

        if (!userId) {
            await deleteAuthToken();
            return { user: null, email: null };
        }

        await setAuth({ id: userId, token: authToken });
        return { user, email: socialData.email ?? "" };
    } catch (error) {
        if (isPlatform("ios") || !Capacitor.isNativePlatform()) {
            await SocialLogin.logout({
                provider
            });
        }
        throw error;
    }
};

export const emailSignup = async (input: Omit<EmailSignupInput, "type">) => {
    const { user } = await emailSignupApi({
        ...input,
        type: "email"
    });

    const userId = await upsertUser(user);

    if (!userId) {
        await deleteAuthToken();
        return { user: null, email: null };
    }

    await setAuthId(userId);
    return { user, email: input.email };
};

type SocialSignupProps = {
    provider: "google" | "apple";
    userData: SignupBaseInput;
};

export const socialSignup = async ({
    provider,
    userData
}: SocialSignupProps) => {
    await initSocialAuth();

    const socialData =
        provider === "google"
            ? await getGoogleLoginInput()
            : await getAppleLoginInput();

    const email = socialData.email ?? "";

    const { token: authToken, user } = await socialSignupApi({
        ...userData,
        ...socialData,
        name: userData.name as string,
        email
    });

    const userId = await upsertUser(user);

    if (!userId) {
        await deleteAuthToken();
        return { user: null, email: null };
    }

    await setAuth({ id: userId, token: authToken });
    return { user, email };
};

type SocialLinkAccountProps = {
    provider: "google" | "apple";
    userId: string;
};

export const socialLinkAccout = async ({
    provider,
    userId
}: SocialLinkAccountProps) => {
    await initSocialAuth();

    const socialData =
        provider === "google"
            ? await getGoogleLoginInput()
            : await getAppleLoginInput();

    const email = socialData.email ?? "";

    const { token: authToken, user } = await linkAccount({
        userId,
        login: socialData
    });

    const newUserId = await upsertUser(user);

    if (!newUserId || newUserId !== userId) {
        await deleteAuthToken();
        return { user: null, email: null };
    }

    await setAuth({ id: newUserId, token: authToken });
    return { user, email };
};

/**
 * Invokes social refresh and updates the auth state
 * @param provider - Provider type
 */
export const refreshToken = async (authToken: AuthToken) => {
    const newAuthToken = await refreshAuthToken(authToken);

    if (newAuthToken) {
        await setAuthToken(newAuthToken);
    }

    return newAuthToken;
};

export const isAuthTokenExpired = (token: AuthToken): boolean => {
    if (!token.expiresAt) {
        return true;
    }

    return new Date(token.expiresAt) < new Date();
};

export const getValidAuthToken = async (): Promise<AuthToken | undefined> => {
    const authToken = await getAuthToken();

    if (authToken && isAuthTokenExpired(authToken)) {
        const newAuthToken = await refreshToken(authToken);
        return newAuthToken;
    }

    return authToken;
};

export const setAuthTokenExpired = async () => {
    const authToken = await getAuthToken();

    if (!authToken) {
        return;
    }

    await setAuthToken({
        ...authToken,
        expiresAt: null
    });
};
