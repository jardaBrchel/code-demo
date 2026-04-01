import { db } from "../../db/db";
import { trackEvent } from "./events-api";
import { ERROR_CODE } from "./events-types";

export type TrackErrorInput = {
    code: ERROR_CODE;
    payload: unknown;
};

export const trackError = async (error: TrackErrorInput) => {
    const currentUser = await db.users.limit(1).first();

    if (!currentUser) {
        return;
    }

    if (process.env.NODE_ENV === "development") {
        console.log("[ERROR_TRACKED]", error);
        return;
    }

    return trackEvent({
        userId: currentUser?.id || "UNKNOWN",
        eventId: "error",
        payload: error
    });
};

export const debug = (...args: Parameters<typeof console.log>) => {
    if (process.env.NODE_ENV === "development") {
        console.log(...args);
    }
};
