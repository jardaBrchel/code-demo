import {
    IonButton,
    IonModal,
    isPlatform,
    useIonLoading,
    useIonModal
} from "@ionic/react";
import { useTranslation } from "react-i18next";
import EmailLoginModal from "./EmailAuth/EmailLoginModal";
import { ModalWithResultProps } from "./modals.type";

type AuthModalProps = ModalWithResultProps & {
    onAuth: (provider: "apple" | "google") => Promise<unknown>;
    showEmail?: boolean;
};

function AuthModal({
    isOpen,
    onClosed,
    onAuth,
    showEmail = true
}: AuthModalProps) {
    const [loginModalPresent, loginModalDismiss] = useIonModal(
        EmailLoginModal,
        {
            dismiss: (data: string, role: string) => {
                loginModalDismiss(data, role);
                onClosed(role);
            }
        }
    );
    const { t } = useTranslation();
    const [loadingPresent, loadingDismiss] = useIonLoading();

    const socialAuth = async (provider: "apple" | "google") => {
        loadingPresent({
            message: t("profilePage.loggingIn") + "...",
            cssClass: "aac-loading"
        });

        try {
            await onAuth(provider);
            loadingDismiss();
            onClosed("success");
        } catch (error) {
            loadingDismiss();
            console.error("Error closing modal:", error);
        }
    };

    const emailAuth = async () => {
        onClosed();
        loginModalPresent();
    };

    return (
        <IonModal
            isOpen={isOpen}
            initialBreakpoint={1}
            breakpoints={[0, 1]}
            canDismiss={true}
            onDidDismiss={() => onClosed()}
            className="auto-height-modal"
        >
            <div
                className={`auth-types-buttons ${isPlatform("ios") ? "ios" : "android"}`}
            >
                <IonButton
                    mode="ios"
                    className="button white"
                    onClick={() => socialAuth("google")}
                    data-test="google-auth-button"
                >
                    <img
                        src="/assets/icons/buttons/google_logo_color.svg"
                        alt=""
                        className="auth-logo google"
                    />
                    {t("authPage.signInWithGoogle")}
                </IonButton>
                {isPlatform("ios") && (
                    <IonButton
                        mode="ios"
                        className="button white"
                        onClick={() => socialAuth("apple")}
                        data-test="apple-auth-button"
                    >
                        <img
                            src="/assets/icons/logos/apple_logo.svg"
                            alt=""
                            className="auth-logo apple"
                        />
                        {t("authPage.signInWithApple")}
                    </IonButton>
                )}
                {showEmail && (
                    <IonButton
                        mode="ios"
                        className="button white"
                        onClick={emailAuth}
                        data-test="email-auth-button"
                    >
                        <img
                            src="/assets/icons/buttons/mail_icon_color.svg"
                            alt=""
                            className="auth-logo email"
                        />
                        {t("authPage.signInWithEmail")}
                    </IonButton>
                )}
            </div>
        </IonModal>
    );
}

export default AuthModal;
