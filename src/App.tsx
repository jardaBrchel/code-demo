import { SplashScreen } from "@capacitor/splash-screen";
import { NavigationBar } from "@hugotomazi/capacitor-navigation-bar";
import { IonApp, isPlatform, setupIonicReact } from "@ionic/react";
import React, { useEffect } from "react";
import { AppRouter } from "./AppRouter";
import { DBProvider } from "./db/db-provider";
import { useMembership } from "./features/memberships/memberships-hooks";
import { usePushNotifications } from "./hooks/usePushNotifications";
import { useUpdatingRef } from "./hooks/useUpdatingRef";
import { initAppsFlyer } from "./libs/apps-flyer/initAppsFlyer";
import { SWRProvider } from "./Swr";
import "./theme/global.scss";

setupIonicReact({
    rippleEffect: false,
    hardwareBackButton: false,
    swipeBackEnabled: true
});

const App: React.FC = () => {
    const { configurePurchasing } = useMembership();
    const { registerNotificationReceivedListener } = usePushNotifications();

    const onMountRef = useUpdatingRef(() => {
        const initStore = async () => {
            try {
                if (isPlatform("cordova")) {
                    // Wait for the Capacitor platform to be ready
                    document.addEventListener("deviceready", () => {
                        configurePurchasing();
                    });
                } else {
                    // On localhost, we can configure purchasing immediately
                    configurePurchasing();
                }
            } catch (error) {
                console.error("Error initializing platform:", error);
            }
        };

        const initPlatform = async () => {
            if (isPlatform("android")) {
                setTimeout(() => {
                    NavigationBar.setColor({ color: "#01040D" });
                }, 700);
            }
        };

        const init = async () => {
            initStore();
            initPlatform();
            initAppsFlyer();
            registerNotificationReceivedListener();
        };

        init();
    });

    useEffect(() => {
        onMountRef.current();
    }, [onMountRef]);

    return (
        <IonApp>
            <DBProvider
                onReady={() => {
                    SplashScreen.hide();
                }}
            >
                <SWRProvider>
                    <AppRouter />
                </SWRProvider>
            </DBProvider>
        </IonApp>
    );
};

export default App;
