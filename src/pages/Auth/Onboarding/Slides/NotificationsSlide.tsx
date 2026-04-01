import {
    IonButton,
    IonDatetime,
    IonDatetimeButton,
    IonModal
} from "@ionic/react";
import { useTranslation } from "react-i18next";
import Notification from "../../../../components/Notification/Notification";
import { useMemo, useState } from "react";
import { useLocale } from "../../../../db/db-hooks";
import { OnboardingUserData } from "../Onboarding.type";
import { DEFAULT_JOURNAL_REMINDER_TIME } from "../Onboarding.utils";

type NotificationsSlideProps = {
    goToNextSlide: () => void;
    isEnabled: boolean;
    requestPermissions: () => Promise<boolean>;
    userData: OnboardingUserData;
    onUserDataChange: (newData: Partial<OnboardingUserData>) => void;
};

function NotificationsSlide({
    goToNextSlide,
    isEnabled,
    requestPermissions,
    userData,
    onUserDataChange
}: NotificationsSlideProps) {
    const { t, i18n } = useTranslation();
    const { locale } = useLocale();
    const [time, setTime] = useState<string>(DEFAULT_JOURNAL_REMINDER_TIME);

    const handleTimeChange = (val: string | string[] | null | undefined) => {
        if (!val) return;
        if (Array.isArray(val)) {
            val = val[0];
        }
        let result = val;
        if (val.includes("T")) {
            const timePart = val.split("T")[1];
            result = timePart.slice(0, 5);
        } else if (val.length >= 5) {
            result = val.slice(0, 5);
        }
        setTime(result);
        onUserDataChange({
            aboutUser: {
                ...userData.aboutUser,
                journalReminderTime: result
            }
        });
    };

    const is24Hour = useMemo(() => {
        try {
            return !new Intl.DateTimeFormat(locale || "en", {
                hour: "numeric"
            }).resolvedOptions().hour12;
        } catch {
            return true; // fallback to 24h
        }
    }, [locale]);

    return (
        <>
            <div className="blood-check-slide">
                <section className="upload-success">
                    <section>
                        <p className="paragraph">
                            {t("authPage.notifications.description")}
                        </p>

                        <section className="upload-section">
                            <div className="reminder-time">
                                <span className="label">
                                    {t(
                                        "authPage.notifications.dailyReminderTime"
                                    )}
                                </span>

                                <span className="time">
                                    <IonDatetimeButton datetime="timePicker" />
                                    <img
                                        src="/assets/icons/pencil-blue-gradient.svg"
                                        className="time-edit-icon"
                                        alt=""
                                        aria-hidden="true"
                                    />
                                    <IonModal
                                        keepContentsMounted={true}
                                        mode="ios"
                                    >
                                        <IonDatetime
                                            id="timePicker"
                                            presentation="time"
                                            value={time}
                                            hourCycle={is24Hour ? "h23" : "h12"}
                                            locale={i18n.language}
                                            showDefaultButtons={true}
                                            doneText={t("general.ok") || "OK"}
                                            cancelText={
                                                t("general.cancel") || "Cancel"
                                            }
                                            onIonChange={(e) =>
                                                handleTimeChange(e.detail.value)
                                            }
                                        />
                                    </IonModal>
                                </span>
                            </div>

                            {isEnabled && (
                                <Notification
                                    type="success"
                                    message={t(
                                        "authPage.notifications.permissionsGranted"
                                    )}
                                    iconSrc="/assets/icons/check_green_gradient.svg"
                                ></Notification>
                            )}

                            {!isEnabled && (
                                <IonButton
                                    data-test="upload-button"
                                    className="button white"
                                    onClick={requestPermissions}
                                >
                                    {t("authPage.notifications.allowButton")}
                                </IonButton>
                            )}
                            <p className="paragraph secondary">
                                {t("authPage.notifications.additionalInfo")}
                            </p>
                        </section>
                    </section>

                    <section className="bottom">
                        {isEnabled && (
                            <IonButton
                                className="button primary"
                                type="submit"
                                onClick={goToNextSlide}
                            >
                                {t("general.next")}
                            </IonButton>
                        )}
                    </section>
                </section>
            </div>
        </>
    );
}

export default NotificationsSlide;
