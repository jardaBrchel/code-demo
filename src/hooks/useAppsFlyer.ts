import { AFEvent, AppsFlyer } from "appsflyer-capacitor-plugin";
import { Capacitor } from "@capacitor/core";

export const useAppsFlyer = () => {
    const logPurchase = async ({
        price,
        currency,
        productId
    }: {
        price: number;
        currency: string;
        productId: string;
    }) => {
        if (!Capacitor.isNativePlatform()) {
            return;
        }
        const data: AFEvent = {
            eventName: "af_purchase",
            eventValue: {
                af_revenue: price,
                af_product_id: productId,
                af_currency: currency
            }
        };

        AppsFlyer.logEvent(data)
            .then((AFRes) => console.log("AppsFlyer.success", AFRes.res))
            .catch((err) => console.error("AppsFlyer error", err));
    };

    const logFinishedOnboarding = async ({ gender }: { gender: string }) => {
        if (!Capacitor.isNativePlatform()) {
            return;
        }
        const data: AFEvent = {
            eventName: "af_finished_onboarding",
            eventValue: {
                af_gender: gender
            }
        };

        AppsFlyer.logEvent(data)
            .then((AFRes) => console.log("AppsFlyer.success", AFRes.res))
            .catch((err) => console.error("AppsFlyer error", err));
    };

    return {
        logPurchase,
        logFinishedOnboarding
    };
};
