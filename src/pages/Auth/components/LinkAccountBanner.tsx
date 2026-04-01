import { IonButton } from "@ionic/react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import AuthModal from "../../../components/Modals/AuthModal";
import { socialLinkAccout } from "../../../features/auth/auth-utils";
import { useCurrentUser } from "../../../features/users/users-db-hooks";
import "./LinkAccountBanner.scss";

type LinkAccountBannerProps = {
    title?: string;
    description?: string;
    buttonText?: string;
};

export const LinkAccountBanner = ({
    title,
    description,
    buttonText
}: LinkAccountBannerProps) => {
    const { t } = useTranslation();
    const { user: currentUser } = useCurrentUser();
    const [isAuthModalOpen, setAuthModalOpen] = useState(false);

    return (
        <div className="link-account-banner" data-test="link-account-banner">
            <div
                className="banner-wrapper"
                data-test="link-account-banner-wrapper"
            >
                {title && (
                    <h2 className="headline-3" data-test="link-account-title">
                        {title}
                    </h2>
                )}
                <p className="paragraph" data-test="link-account-paragraph">
                    {description || t("homePage.linkAccount.paragraph")}
                </p>
                <IonButton
                    className="button primary button-mini"
                    data-test="link-account-button"
                    onClick={() => {
                        setAuthModalOpen(true);
                    }}
                >
                    {buttonText || t("homePage.linkAccount.button")}
                </IonButton>
                <img
                    src="/assets/imgs/auth/link_account.svg"
                    alt=""
                    className="bg_img"
                    data-test="link-account-bg-img"
                />
            </div>

            <AuthModal
                isOpen={isAuthModalOpen}
                onClosed={() => setAuthModalOpen(false)}
                showEmail={false}
                onAuth={(provider) => {
                    if (!currentUser?.id) {
                        return Promise.resolve(null);
                    }

                    return socialLinkAccout({
                        provider,
                        userId: currentUser.id
                    });
                }}
            />
        </div>
    );
};
