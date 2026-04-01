import { Device } from "@capacitor/device";
import {
    IonButton,
    isPlatform,
    useIonLoading,
    useIonModal
} from "@ionic/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import EmailRegistrationModal from "../../../../components/Modals/EmailAuth/EmailRegistrationModal";
import { useLocale } from "../../../../db/db-hooks";
import { emailLogin, socialSignup } from "../../../../features/auth/auth-utils";
import { OnboardingUserData } from "../Onboarding.type";
import { getWeekStartFromCountry } from "../../../../utils/countries";
import Notification from "../../../../components/Notification/Notification";

type SlideAccountProps = {
    goToNextSlide: () => void;
    userData: Required<OnboardingUserData>;
};

function AccountSlide({ goToNextSlide, userData }: SlideAccountProps) {
    const { t } = useTranslation();
    const [email, setEmail] = useState<string | null>(null);
    const [password, setPassword] = useState<string | null>(null);
    const [needsEmailVerification, setNeedsEmailVerification] = useState(false);
    const [verificationStillNotDone, setVerificationStillNotDone] =
        useState(false);
    const { locale } = useLocale();

    const [registrationModalPresent, registrationModalDismiss] = useIonModal(
        EmailRegistrationModal,
        {
            dismiss: (
                data: { email: string; password: string },
                role: string
            ) => {
                if (data) {
                    setEmail(data.email);
                    setPassword(data.password);
                    setNeedsEmailVerification(true);
                }

                registrationModalDismiss(data, role);
            },
            userData: userData
        }
    );
    const [presentLoading, dismissLoading] = useIonLoading();

    const showLoading = async () => {
        presentLoading({
            message: t("general.loading") + "..."
        });
    };

    const getUserData = async () => {
        const info = await Device.getInfo();

        return {
            ...userData,
            email: "",
            platform: info.platform,
            language: locale,
            weekStart: getWeekStartFromCountry(userData.country)
        };
    };

    const socialAuth = async (provider: "google" | "apple") => {
        try {
            const userData = await getUserData();
            const { email } = await socialSignup({
                provider,
                userData
            });

            setEmail(email);
        } catch (error) {
            console.error("Google authentication failed:", error);
        }
    };

    const checkEmailVerification = async () => {
        if (!email || !password) {
            return;
        }

        try {
            await emailLogin(email, password);
            setVerificationStillNotDone(false);
            setNeedsEmailVerification(false);
        } catch (error) {
            console.log("error", error);
            throw error;
        }
    };

    const emailAuth = async () => {
        registrationModalPresent();
    };

    const handleSubmit = async () => {
        if (needsEmailVerification) {
            showLoading();
            checkEmailVerification()
                .then(() => {
                    dismissLoading();
                    goToNextSlide();
                })
                .catch((error) => {
                    console.error("Error checking email verification:", error);
                    dismissLoading();
                    setVerificationStillNotDone(true);
                });
        } else {
            goToNextSlide();
        }
    };

    return (
        <>
            <div className="slide-content slide-account">
                <div className="slide-texts">
                    <p className="paragraph">{t("authPage.yourAccountText")}</p>
                    {!!needsEmailVerification && (
                        <Notification
                            message={t("authPage.verifyEmailMessage", {
                                email
                            })}
                            type="success"
                            iconSrc="/assets/icons/notification/email_sent_icon.svg"
                        />
                    )}
                    {!!verificationStillNotDone && (
                        <Notification
                            message={t("authPage.emailNotVerifiedMessage")}
                            type="error"
                        />
                    )}
                    {email && !needsEmailVerification && (
                        <Notification
                            message={t("authPage.emailVerifiedContinue")}
                            type="success"
                            iconSrc="/assets/icons/notification/email_verified_icon.svg"
                        />
                    )}
                </div>
                {!email && (
                    <div
                        className={`auth-types-buttons in-onboarding ${isPlatform("ios") ? "ios" : "android"}`}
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
                            {t("authPage.signUpWithGoogle")}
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
                                {t("authPage.signUpWithApple")}
                            </IonButton>
                        )}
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
                            {t("authPage.signUpWithEmail")}
                        </IonButton>
                    </div>
                )}
            </div>
            {!!email && (
                <IonButton
                    className="button primary"
                    type="submit"
                    onClick={handleSubmit}
                    disabled={false}
                    data-test="account-slide-next-button"
                >
                    {t("general.next")}
                </IonButton>
            )}
        </>
    );
}

export default AccountSlide;
