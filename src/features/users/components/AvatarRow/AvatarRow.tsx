import { IonItem, IonLabel, useIonActionSheet } from "@ionic/react";
import React from "react";
import { useTranslation } from "react-i18next";
import { Capacitor } from "@capacitor/core";
import { AvatarCropModal } from "../AvatarCropModal/AvatarCropModal";
import { GeneratedAvatarModal } from "../GeneratedAvatarModal/GeneratedAvatarModal";
import { getInitials } from "../../users-utils";
import { useAvatarActions } from "../../hooks/useAvatarActions";
import "./AvatarRow.scss";

type AvatarRowProps = {
    userId: string;
    userName: string | null | undefined;
    avatarUrl: string | null | undefined;
    onAvatarChange?: (url: string | null) => void;
};

export const AvatarRow: React.FC<AvatarRowProps> = ({
    userId,
    userName,
    avatarUrl,
    onAvatarChange
}) => {
    const { t } = useTranslation();
    const [presentActionSheet] = useIonActionSheet();
    const {
        handlePick,
        handleRemove,
        handleGenerate,
        handleGenerateAnother,
        handleGeneratedAvatarClose,
        handleGeneratedAvatarConfirm,
        handleCropConfirm,
        handleFileChange,
        closeCropModal,
        inputRef,
        imageToCropUrl,
        isCropModalOpen,
        generatedAvatarPreviewUrl,
        isGeneratedAvatarModalOpen,
        isUploading,
        error
    } = useAvatarActions({
        userId,
        avatarUrl,
        onAvatarChange
    });

    const displayInitials = getInitials(userName ?? "?");

    const handleRowClick = () => {
        if (isUploading) return;

        const buttons = [
            {
                text: t("settingsPage.uploadAvatar"),
                handler: () => handlePick()
            },
            {
                text: t("settingsPage.generateAvatar"),
                handler: () => handleGenerate()
            },
            ...(avatarUrl
                ? [
                      {
                          text: t("settingsPage.removeAvatar"),
                          role: "destructive" as const,
                          handler: () => handleRemove()
                      }
                  ]
                : []),
            { text: t("general.cancel"), role: "cancel" as const }
        ];

        presentActionSheet({
            buttons,
            cssClass: "aac-action-sheet"
        });
    };

    return (
        <>
            <IonItem
                lines="none"
                onClick={handleRowClick}
                disabled={isUploading}
                className="avatar-row"
            >
                <IonLabel className="row-label">
                    {t("settingsPage.avatar")}
                </IonLabel>
                <div slot="end" className="avatar-row__value">
                    <span className="avatar-row__change">
                        {avatarUrl
                            ? t("settingsPage.change")
                            : t("general.add")}
                    </span>
                    <div className="avatar-row__avatar">
                        {avatarUrl ? (
                            <img
                                src={avatarUrl}
                                alt=""
                                className="avatar-row__image"
                            />
                        ) : (
                            <div className="avatar-row__placeholder">
                                {displayInitials}
                            </div>
                        )}
                        {isUploading && (
                            <div className="avatar-row__overlay">
                                <span className="avatar-row__spinner" />
                            </div>
                        )}
                    </div>
                </div>
            </IonItem>

            {!Capacitor.isNativePlatform() && (
                <input
                    ref={inputRef}
                    type="file"
                    accept="image/*"
                    className="avatar-row__file-input"
                    onChange={handleFileChange}
                />
            )}

            {imageToCropUrl && (
                <AvatarCropModal
                    imageSrc={imageToCropUrl}
                    isOpen={isCropModalOpen}
                    onConfirm={handleCropConfirm}
                    onCancel={closeCropModal}
                />
            )}

            <GeneratedAvatarModal
                avatarUrl={generatedAvatarPreviewUrl}
                isOpen={isGeneratedAvatarModalOpen}
                isLoading={isUploading}
                onClose={handleGeneratedAvatarClose}
                onConfirm={handleGeneratedAvatarConfirm}
                onGenerateAnother={handleGenerateAnother}
            />

            {error && (
                <p className="avatar-row__error" role="alert">
                    {error}
                </p>
            )}
        </>
    );
};
