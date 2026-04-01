import { IonButton, IonContent, IonPage, useIonToast } from "@ionic/react";
import { useTranslation } from "react-i18next";
import "./Intro.scss";
import { useState } from "react";
import AuthModal from "../../../components/Modals/AuthModal";
import { useIonRouter } from "@ionic/react";
import { socialLogin } from "../../../features/auth/auth-utils";

export function Intro() {
    const { t } = useTranslation();
    const [isAuthModalOpen, setAuthModalOpen] = useState(false);
    const router = useIonRouter();
    const [present] = useIonToast();

    const openAuthModal = () => {
        setAuthModalOpen(true);
    };

    const closeAuthModal = (result: any) => {
        if (result === "success") {
            router.push("/app/home", "root");
        }
        setAuthModalOpen(false);
    };

    const doSocialLogin = async (provider: "google" | "apple") => {
        try {
            await socialLogin(provider);
            closeAuthModal("success");
        } catch (error) {
            const anyErr: any = error as any;
            const status =
                anyErr?.status ||
                anyErr?.response?.status ||
                anyErr?.body?.status;

            if (status === 404) {
                present({
                    message: t("authPage.userNotFound"),
                    duration: 4000,
                    swipeGesture: "vertical",
                    position: "top"
                });
            } else {
                try {
                    console.error(
                        "Social login failed:",
                        JSON.parse(JSON.stringify(error))
                    );
                } catch (e) {
                    console.error(
                        "Social login failed (could not stringify error):",
                        error
                    );
                }
            }

            closeAuthModal("error");
            throw error;
        }
    };

    return (
        <IonPage className="intro-page-component">
            <IonContent fullscreen scrollY={false}>
                <div className="intro-page">
                    <div className="welcome-container">
                        <img
                            className="logo"
                            src="/assets/imgs/auth/aac_logo.svg"
                            alt=""
                        />
                        <h1 className="title">{t("authPage.headline")}</h1>
                        <p className="description">
                            {t("authPage.subheadline")}
                        </p>
                    </div>
                    <IonButton
                        className="button primary begin-btn"
                        routerLink="/auth/onboarding"
                        data-test="begin-btn"
                    >
                        {t("authPage.letsStart")}
                    </IonButton>
                    <p className="paragraph sign-in-label">
                        {t("authPage.alreadyHaveAccount")}{" "}
                        <span onClick={openAuthModal} data-test="sign-button">
                            {t("authPage.signIn")}
                        </span>
                    </p>
                    <div className="gradient-overlay"></div>
                </div>
            </IonContent>
            <AuthModal
                isOpen={isAuthModalOpen}
                onClosed={closeAuthModal}
                onAuth={doSocialLogin}
            />
        </IonPage>
    );
}
