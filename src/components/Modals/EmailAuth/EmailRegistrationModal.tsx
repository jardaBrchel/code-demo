import { Device } from "@capacitor/device";
import {
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonPage,
    IonTitle,
    IonToolbar,
    useIonLoading
} from "@ionic/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { emailSignup } from "../../../features/auth/auth-utils";
import { useLocale } from "../../../db/db-hooks";
import { EmailAuthForm } from "../../../pages/Auth/components/EmailAuthForm";
import { RegistrationModalProps } from "../modals.type";
import { EmailAuthFormValues } from "./EmailAuth.type";
import "./EmailLoginModal.scss";
import { getWeekStartFromCountry } from "../../../utils/countries";

function EmailRegistrationModal({ dismiss, userData }: RegistrationModalProps) {
    const { t } = useTranslation();
    const [error, setError] = useState<string | null>(null);
    const [presentLoading, dismissLoading] = useIonLoading();
    const { locale } = useLocale();

    const showLoading = async () => {
        presentLoading({
            message: t("general.loading") + "..."
        });
    };

    const onSubmit = async (formValues: EmailAuthFormValues) => {
        showLoading();

        try {
            const info = await Device.getInfo();
            await emailSignup({
                ...userData,
                name: userData.name as string,
                platform: info.platform,
                language: locale,
                email: formValues.email,
                password: formValues.password,
                weekStart: getWeekStartFromCountry(userData.country)
            });
            dismissLoading();
            dismiss(
                { email: formValues.email, password: formValues.password },
                "success"
            );
        } catch (err: any) {
            dismissLoading();
            if (err instanceof Error) {
                if (err.message.toString().includes("403")) {
                    setError("An error occurred, please try again");
                }
            } else {
                setError("An unexpected error occurred.");
            }
            console.error("Registration failed:", err);
        }
    };

    return (
        <IonPage className="email-login-modal">
            <IonContent className="ion-padding">
                <IonHeader>
                    <IonToolbar>
                        <IonButtons slot="start">
                            <IonButton onClick={() => dismiss(null, "cancel")}>
                                <img
                                    src="/assets/icons/modals/close_white.svg"
                                    alt=""
                                    className="close-btn"
                                    onClick={() => dismiss(null, "cancel")}
                                />
                            </IonButton>
                        </IonButtons>
                        <IonTitle>{t("authPage.registrationTitle")}</IonTitle>
                    </IonToolbar>
                </IonHeader>
                <EmailAuthForm
                    formType="signup"
                    onSubmit={onSubmit}
                    error={error || undefined}
                />
            </IonContent>
        </IonPage>
    );
}

export default EmailRegistrationModal;
