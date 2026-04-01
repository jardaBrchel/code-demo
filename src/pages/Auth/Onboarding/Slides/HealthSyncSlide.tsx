import { IonButton, isPlatform, useIonToast } from "@ionic/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { syncHealthToRecords } from "../../../../features/health-sync/health-sync-db-sync";
import {
    isHealthAvailable,
    requestHealthPermissions
} from "../../../../features/health-sync/health-sync-service";
import { getAllHealthIdentifiers } from "../../../../features/health-sync/health-sync-utils";
import { upsertUser } from "../../../../features/users/users-db-queries";
import { HealthPlatform } from "../../../../features/health-sync/health-sync-types";
import Notification from "../../../../components/Notification/Notification";

type HealthSyncSlideProps = {
    goToNextSlide: () => void;
};

function HealthSyncSlide({ goToNextSlide }: HealthSyncSlideProps) {
    const { t } = useTranslation();
    const [isEnabled, setIsEnabled] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [presentToast] = useIonToast();

    const platform: HealthPlatform = isPlatform("android") ? "android" : "ios";

    const handleEnableHealthSync = async () => {
        setIsLoading(true);
        try {
            // Check if health is available
            const available = await isHealthAvailable(platform);

            if (!available) {
                presentToast({
                    message: t("authPage.healthSync.notAvailable"),
                    duration: 3000,
                    color: "danger"
                });
                setIsLoading(false);
                return;
            }

            // Get all health identifiers needed
            const identifiers = await getAllHealthIdentifiers(platform);

            // Request permissions
            await requestHealthPermissions(platform, identifiers);

            // Enable health sync in user settings
            if (platform === "ios") {
                await upsertUser({ iosHealthSyncEnabled: true });
            } else {
                await upsertUser({ healthConnectSyncEnabled: true });
            }

            setIsEnabled(true);

            // Trigger initial sync
            try {
                await syncHealthToRecords({
                    force: true,
                    platform: platform
                });
            } catch (syncError) {
                // Sync errors are non-critical - permissions are granted
                console.error("Error during initial sync:", syncError);
            }
        } catch (error) {
            console.error("Error enabling health sync:", error);
            presentToast({
                message: t("authPage.healthSync.error"),
                duration: 3000,
                color: "danger"
            });
        } finally {
            setIsLoading(false);
        }
    };

    const healthAppName =
        platform === "android"
            ? t("general.healthConnect")
            : t("general.appleHealth");

    return (
        <>
            <div className="blood-check-slide health-sync-slide">
                <div className="health-sync-header">
                    <div className="health-icons">
                        <div className="health-icon-wrapper">
                            {platform === "android" && (
                                <div className="health-connect-icon">
                                    <img
                                        src="/assets/icons/logos/health_connect.svg"
                                        alt="Health Connect"
                                    />
                                </div>
                            )}
                            {platform === "ios" && (
                                <div className="health-icon">
                                    <img
                                        src="/assets/icons/logos/apple_health_icon.svg"
                                        alt="Apple Health"
                                    />
                                </div>
                            )}
                        </div>

                        <img
                            src="/assets/imgs/onboarding/grey_arrow_right.svg"
                            alt="Apple Health"
                        />
                        <img
                            src="/assets/icons/logos/aac_logo_60.svg"
                            alt="Apple Health"
                        />
                    </div>

                    {isEnabled && (
                        <Notification
                            type="success"
                            iconSrc="/assets/icons/check_green_gradient.svg"
                            message={t("authPage.healthSync.success", {
                                platform: healthAppName
                            })}
                        ></Notification>
                    )}

                    {!isEnabled && (
                        <section>
                            <h1 className="section-headline">
                                {t("authPage.healthSync.heading", {
                                    platform: healthAppName
                                })}
                            </h1>
                            <p className="paragraph secondary">
                                {t("authPage.healthSync.description")}
                            </p>
                        </section>
                    )}
                </div>
                {!isEnabled && (
                    <IonButton
                        data-test="enable-health-sync-button"
                        className="button primary"
                        onClick={handleEnableHealthSync}
                        disabled={isLoading}
                    >
                        {isLoading
                            ? t("general.loading")
                            : t("authPage.healthSync.enableButton", {
                                  platform: healthAppName
                              })}
                    </IonButton>
                )}
                {isEnabled && (
                    <IonButton
                        data-test="enable-health-sync-button"
                        className="button primary"
                        onClick={() => goToNextSlide()}
                        disabled={isLoading}
                    >
                        {t("general.next")}
                    </IonButton>
                )}
            </div>
        </>
    );
}

export default HealthSyncSlide;
