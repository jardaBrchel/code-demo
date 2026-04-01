import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
    appId: "app.antiageaclub",
    appName: "Anti Age Club",
    webDir: "build",
    plugins: {
        SplashScreen: {
            launchShowDuration: 1000,
            launchAutoHide: false,
            backgroundColor: "#01040D",
            androidSplashResourceName: "splash",
            showSpinner: false,
            splashFullScreen: true,
            splashImmersive: false,
            layoutName: "launch_screen",
            useDialog: false
        },
        PushNotifications: {
            presentationOptions: ["badge", "sound", "alert"]
        },
        Keyboard: {
            resizeOnFullScreen: false
        },
        EdgeToEdge: {
            backgroundColor: "#01040D"
        },
        HealthKit: {
            // HealthKit configuration (permissions handled in Info.plist)
        }
    }
};

export default config;
