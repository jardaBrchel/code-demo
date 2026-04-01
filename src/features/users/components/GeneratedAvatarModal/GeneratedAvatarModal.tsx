import { IonButton, IonContent, IonFooter, IonModal } from "@ionic/react";
import React from "react";
import { useTranslation } from "react-i18next";
import "./GeneratedAvatarModal.scss";

type GeneratedAvatarModalProps = {
    isOpen: boolean;
    avatarUrl: string | null;
    isLoading: boolean;
    onClose: () => void;
    onConfirm: () => void;
    onGenerateAnother: () => void;
};

export const GeneratedAvatarModal: React.FC<GeneratedAvatarModalProps> = ({
    isOpen,
    avatarUrl,
    isLoading,
    onClose,
    onConfirm,
    onGenerateAnother
}) => {
    const { t } = useTranslation();

    return (
        <IonModal
            isOpen={isOpen}
            canDismiss={!isLoading}
            onDidDismiss={onClose}
            className="floating-modal generated-avatar-modal"
        >
            <IonContent
                className="generated-avatar-modal__content ion-padding centered"
                scrollY={false}
            >
                <section className="generated-avatar-modal__body">
                    <IonButton
                        className="close-btn"
                        onClick={onClose}
                        data-test="generated-avatar-close"
                        aria-label={t("general.close")}
                        disabled={isLoading}
                        fill="clear"
                    >
                        <img
                            src="/assets/icons/modals/close_cross.svg"
                            alt=""
                            aria-hidden="true"
                        />
                    </IonButton>

                    <h2 className="generated-avatar-modal__title">
                        {t("settingsPage.generatedAvatarPreviewTitle")}
                    </h2>

                    <div className="generated-avatar-modal__preview">
                        {avatarUrl ? (
                            <img
                                src={avatarUrl}
                                alt=""
                                className="generated-avatar-modal__image"
                            />
                        ) : null}
                    </div>
                </section>
            </IonContent>
            <IonFooter>
                <div className="generated-avatar-modal__actions">
                    <IonButton
                        className="button primary"
                        onClick={onConfirm}
                        disabled={!avatarUrl || isLoading}
                    >
                        {isLoading
                            ? t("general.loading")
                            : t("settingsPage.useGeneratedAvatar")}
                    </IonButton>
                    <IonButton
                        className="button outlined"
                        onClick={onGenerateAnother}
                        disabled={isLoading}
                    >
                        {t("settingsPage.generateAnotherAvatar")}
                    </IonButton>
                </div>
            </IonFooter>
        </IonModal>
    );
};
