import {
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonPage,
    IonTitle,
    IonToolbar
} from "@ionic/react";
import { useForm } from "react-hook-form";
import { EmailAuthFormValues } from "./EmailAuth.type";
import FormInput from "../../Form/FormInput";
import { DismisableModalProps } from "../modals.type";
import "./EmailLoginModal.scss";
import { useTranslation } from "react-i18next";
import { forgotPass } from "../../../features/users/users-api";
import { useState } from "react";
import Notification from "../../Notification/Notification";

function ForgotPassModal({ dismiss }: DismisableModalProps) {
    const { register, handleSubmit, formState } = useForm<EmailAuthFormValues>({
        reValidateMode: "onBlur",
        defaultValues: {
            email: ""
        }
    });
    const { errors } = formState;
    const { t } = useTranslation();
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    const onSubmit = async (formValues: EmailAuthFormValues) => {
        try {
            await forgotPass(formValues.email);
            setSuccessMessage(t("authPage.forgotPassPage.resetLinkSent"));
        } catch (err) {
            console.error("Forgot password failed:", err);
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
                        <IonTitle>
                            {t("authPage.forgotPassPage.title")}
                        </IonTitle>
                    </IonToolbar>
                </IonHeader>

                <form
                    className="aac-form"
                    onSubmit={handleSubmit(onSubmit)}
                    noValidate
                >
                    <FormInput
                        type="email"
                        field="email"
                        label={t("authPage.forgotPassPage.emailLabel")}
                        placeholder={t(
                            "authPage.forgotPassPage.emailPlaceholder"
                        )}
                        isRequired
                        register={register}
                        errors={errors}
                    />
                    {successMessage && (
                        <Notification
                            message={successMessage}
                            type="success"
                            iconSrc="/assets/icons/notification/email_sent_icon.svg"
                        ></Notification>
                    )}

                    <IonButton className="button primary" type="submit">
                        {t("authPage.forgotPassPage.resetButton")}
                    </IonButton>
                </form>
            </IonContent>
        </IonPage>
    );
}

export default ForgotPassModal;
