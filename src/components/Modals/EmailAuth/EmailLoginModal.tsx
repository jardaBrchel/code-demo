import {
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonPage,
    IonTitle,
    IonToolbar
} from "@ionic/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { emailLogin } from "../../../features/auth/auth-utils";
import { EmailAuthForm } from "../../../pages/Auth/components/EmailAuthForm";
import { DismisableModalProps } from "../modals.type";
import { EmailAuthFormValues } from "./EmailAuth.type";
import "./EmailLoginModal.scss";

function EmailLoginModal({ dismiss }: DismisableModalProps) {
    const { t } = useTranslation();
    const [error, setError] = useState<string | null>(null);

    const onSubmit = async (formValues: EmailAuthFormValues) => {
        try {
            await emailLogin(formValues.email, formValues.password);
            dismiss(null, "success");
        } catch (err: any) {
            if (err instanceof Error) {
                if (err.message.toString().includes("403")) {
                    setError(t("authPage.errors.userNotVerified"));
                } else if (err.message.includes("401")) {
                    setError(t("authPage.errors.badCredentials"));
                } else {
                    setError(t("authPage.errors.unexpectedError"));
                }
            } else {
                setError(t("authPage.errors.unexpectedError"));
            }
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
                        <IonTitle>{t("authPage.loginTitle")}</IonTitle>
                    </IonToolbar>
                </IonHeader>
                <EmailAuthForm onSubmit={onSubmit} error={error || undefined} />
            </IonContent>
        </IonPage>
    );
}

export default EmailLoginModal;
