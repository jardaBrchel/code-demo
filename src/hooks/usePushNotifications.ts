import {
    PushNotifications,
    Token,
    PushNotificationSchema,
    ActionPerformed
} from "@capacitor/push-notifications";
import { Capacitor } from "@capacitor/core";
import { useState } from "react";
import { addDeviceToken } from "../features/users/users-api";

export const usePushNotifications = () => {
    const [isEnabled, setIsEnabled] = useState<boolean>(false);
    const [deviceToken, setDeviceToken] = useState<string | undefined>();

    const registerNotifications = async (autosave = false) => {
        if (!Capacitor.isNativePlatform()) {
            return;
        }

        try {
            PushNotifications.addListener(
                "registration",
                async (token: Token) => {
                    console.log(
                        "Push registration success, token: " + token.value
                    );
                    if (autosave) {
                        await addDeviceToken(token.value);
                    }
                    setDeviceToken(token.value);
                }
            );

            PushNotifications.addListener("registrationError", (error: any) => {
                console.log("registrationError: " + JSON.stringify(error));
            });
        } catch (error) {
            console.error("Error initializing push notifications:", error);
        }
    };

    const registerNotificationReceivedListener = () => {
        if (!Capacitor.isNativePlatform()) {
            return;
        }

        try {
            PushNotifications.addListener(
                "pushNotificationReceived",
                async (notification: PushNotificationSchema) => {
                    console.log(
                        "Push received: " + JSON.stringify(notification)
                    );
                }
            );

            PushNotifications.addListener(
                "pushNotificationActionPerformed",
                async (notification: ActionPerformed) => {
                    const data = notification.notification.data;
                    // Interventions - when user clicks on the notification for an intervention
                    if (
                        data.type === "intervention_reminder" &&
                        data.interventionId
                    ) {
                        const url = `/intervention/${data.interventionId}`;
                        // Window location is used here instead of router.push because we are not in Router context
                        // Adding a slight delay to ensure the app is fully ready before navigation
                        setTimeout(() => {
                            window.location.href = url;
                        }, 1000);
                    }
                }
            );
        } catch (error) {
            console.error("Error registering notification listener:", error);
        }
    };

    const requestPermissions = async (): Promise<boolean> => {
        if (!Capacitor.isNativePlatform()) {
            console.warn(
                "Push notifications are not supported on web platform"
            );
            // Keep previous behavior: effectively enabled on web to not block UX
            setIsEnabled(true);
            return true;
        }

        try {
            const permission = await PushNotifications.requestPermissions();
            console.log("Permission result: " + JSON.stringify(permission));
            const granted = permission.receive === "granted";
            if (granted) {
                PushNotifications.register();
                setIsEnabled(true);
            } else {
                console.error("Permission not granted");
                setIsEnabled(false);
            }
            return granted;
        } catch (error) {
            console.error("Permission error: " + JSON.stringify(error));
            setIsEnabled(false);
            return false;
        }
    };

    const checkForPermissions = async () => {
        if (!Capacitor.isNativePlatform()) {
            console.warn(
                "Push notifications are not supported on web platform"
            );
            return true;
        }

        const permStatus = await PushNotifications.checkPermissions();
        return permStatus.receive === "granted";
    };

    return {
        registerNotifications,
        isEnabled,
        requestPermissions,
        token: deviceToken,
        registerNotificationReceivedListener,
        checkForPermissions
    };
};
