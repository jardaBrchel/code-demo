import { fetchApiPost } from "../../server/api";

type TrackEventProps = {
    userId: string;
    eventId: "purchase" | "error" | "unknown-biomarkers-records";
    payload: Record<string, unknown>;
};

export const trackEvent = async ({
    eventId,
    payload,
    userId
}: TrackEventProps) =>
    fetchApiPost("/events/track", {
        body: JSON.stringify({
            userId,
            eventId,
            payload: JSON.stringify(payload)
        })
    });
