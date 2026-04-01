import { IonButton, useIonModal } from "@ionic/react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import FormInput from "../../../components/Form/FormInput";
import { EmailAuthFormValues } from "../../../components/Modals/EmailAuth/EmailAuth.type";
import ForgotPassModal from "../../../components/Modals/EmailAuth/ForgotPassModal";
import Notification from "../../../components/Notification/Notification";

type EmailAuthFormProps = {
    onSubmit: (data: EmailAuthFormValues) => void;
    formType?: "login" | "signup";
    error?: string;
};

export function EmailAuthForm({
    onSubmit,
    formType = "login",
    error
}: EmailAuthFormProps) {
    const { register, handleSubmit, formState } = useForm<EmailAuthFormValues>({
        reValidateMode: "onBlur",
        defaultValues: {
            email: "",
            password: ""
        }
    });
    const [forgotPassModalPresent, forgotPassModalDismiss] = useIonModal(
        ForgotPassModal,
        {
            dismiss: (data: string, role: string) => {
                forgotPassModalDismiss(data, role);
            }
        }
    );
    const { t } = useTranslation();

    const { errors } = formState;

    return (
        <form className="aac-form" onSubmit={handleSubmit(onSubmit)} noValidate>
            <FormInput
                type="email"
                field="email"
                label={t("authPage.emailLabel")}
                placeholder={t("authPage.emailPlaceholder")}
                isRequired
                register={register}
                errors={errors}
                dataTest="email-input"
            />
            <FormInput
                type="password"
                field="password"
                label={t("authPage.passwordLabel")}
                placeholder={t("authPage.passwordPlaceholder")}
                isRequired
                register={register}
                errors={errors}
                minLength={8}
                dataTest="password-input"
            />
            {error && <Notification message={error} type="error" />}

            <IonButton
                className="button primary"
                type="submit"
                data-test="submit-button"
            >
                {formType === "signup"
                    ? t("authPage.signUp")
                    : t("authPage.logIn")}
            </IonButton>
            {formType === "login" && (
                <p
                    className="paragraph centered forgot-password"
                    onClick={() => forgotPassModalPresent()}
                    data-test="forgot-password-link"
                >
                    {t("authPage.forgotPassword")}
                </p>
            )}
        </form>
    );
}
