import { Capacitor } from "@capacitor/core";
import React from "react";
import { useTranslation } from "react-i18next";
import { getInitials } from "../../users-utils";
import { useAvatarActions } from "../../hooks/useAvatarActions";
import { AvatarCropModal } from "../AvatarCropModal/AvatarCropModal";
import "./AvatarPicker.scss";

type AvatarPickerProps = {
    userId: string;
    userName: string | null | undefined;
    avatarUrl: string | null | undefined;
    onAvatarChange?: (url: string | null) => void;
};

export const AvatarPicker: React.FC<AvatarPickerProps> = ({
    userId,
    userName,
    avatarUrl,
    onAvatarChange
}) => {
    const { t } = useTranslation();
    const {
        handlePick,
        handleRemove,
        handleCropConfirm,
        handleFileChange,
        closeCropModal,
        inputRef,
        imageToCropUrl,
        isCropModalOpen,
        isUploading,
        error
    } = useAvatarActions({
        userId,
        avatarUrl,
        onAvatarChange
    });

    const displayInitials = getInitials(userName ?? "?");

    return (
        <div className="avatar-picker">
            <div className="avatar-picker__preview">
                {avatarUrl ? (
                    <img
                        src={avatarUrl}
                        alt=""
                        className="avatar-picker__image"
                    />
                ) : (
                    <div className="avatar-picker__placeholder">
                        {displayInitials}
                    </div>
                )}
                {isUploading && (
                    <div className="avatar-picker__overlay">
                        <span className="avatar-picker__spinner" />
                    </div>
                )}
            </div>

            <div className="avatar-picker__controls">
                <button
                    type="button"
                    className="avatar-picker__link"
                    onClick={handlePick}
                    disabled={isUploading}
                >
                    {avatarUrl
                        ? t("settingsPage.change")
                        : t("settingsPage.addAvatar")}
                </button>
                {avatarUrl && (
                    <button
                        type="button"
                        className="avatar-picker__link avatar-picker__link--secondary"
                        onClick={handleRemove}
                        disabled={isUploading}
                    >
                        {t("settingsPage.remove")}
                    </button>
                )}
                {!Capacitor.isNativePlatform() && (
                    <input
                        ref={inputRef}
                        type="file"
                        accept="image/*"
                        className="avatar-picker__file-input"
                        onChange={handleFileChange}
                    />
                )}
            </div>

            {error && (
                <p className="avatar-picker__error" role="alert">
                    {error}
                </p>
            )}

            {imageToCropUrl && (
                <AvatarCropModal
                    imageSrc={imageToCropUrl}
                    isOpen={isCropModalOpen}
                    onConfirm={handleCropConfirm}
                    onCancel={closeCropModal}
                />
            )}
        </div>
    );
};
