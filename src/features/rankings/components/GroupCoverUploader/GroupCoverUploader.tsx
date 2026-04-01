import { Capacitor } from "@capacitor/core";
import { FilePicker } from "@capawesome/capacitor-file-picker";
import React, { useCallback, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
    deleteGroupCover,
    uploadGroupCover
} from "../../../../services/firebase/firebase-client";
import { pickedFileToFile } from "../../../../utils/pickedFileToFile";
import { updateCustomGroup } from "../../rankings-api";
import { GroupCoverCropModal } from "../GroupCoverCropModal/GroupCoverCropModal";
import "./GroupCoverUploader.scss";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

type GroupCoverUploaderProps = {
    groupId: string;
    groupName: string;
    isPublic: boolean;
    coverImageUrl: string | null;
    onCoverChange?: (url: string | null) => void;
};

export const GroupCoverUploader: React.FC<GroupCoverUploaderProps> = ({
    groupId,
    groupName,
    isPublic,
    coverImageUrl,
    onCoverChange
}) => {
    const { t } = useTranslation();
    const inputRef = useRef<HTMLInputElement | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [imageToCropUrl, setImageToCropUrl] = useState<string | null>(null);
    const [isCropModalOpen, setIsCropModalOpen] = useState(false);

    const openCropModal = useCallback((file: File) => {
        const url = URL.createObjectURL(file);
        setImageToCropUrl(url);
        setIsCropModalOpen(true);
    }, []);

    const closeCropModal = useCallback(() => {
        if (imageToCropUrl) {
            URL.revokeObjectURL(imageToCropUrl);
        }
        setImageToCropUrl(null);
        setIsCropModalOpen(false);
    }, [imageToCropUrl]);

    const handlePickClick = async () => {
        if (Capacitor.isNativePlatform()) {
            try {
                const result = await FilePicker.pickFiles({
                    types: ["image/png", "image/jpg", "image/jpeg"],
                    limit: 1,
                    readData: false
                });
                const picked = result.files?.[0];
                if (!picked) return;

                if (picked.size > MAX_FILE_SIZE_BYTES) {
                    setError(t("rankingsPage.form.imageTooLarge"));
                    return;
                }

                const file = await pickedFileToFile(picked);
                openCropModal(file);
            } catch (e) {
                const msg = e instanceof Error ? e.message : String(e);
                if (msg !== "pickFiles canceled.") {
                    console.error("File picker error:", e);
                }
            }
            return;
        }

        inputRef.current?.click();
    };

    const handleCropConfirm = useCallback(
        async (croppedFile: File) => {
            closeCropModal();

            const optimisticUrl = URL.createObjectURL(croppedFile);
            onCoverChange?.(optimisticUrl);

            setError(null);
            setIsUploading(true);

            try {
                const url = await uploadGroupCover({
                    groupId,
                    file: croppedFile
                });

                await updateCustomGroup(groupId, {
                    name: groupName,
                    isPublic,
                    coverImageUrl: url
                });

                URL.revokeObjectURL(optimisticUrl);
                onCoverChange?.(url);
            } catch (err) {
                console.error(err);
                URL.revokeObjectURL(optimisticUrl);
                onCoverChange?.(coverImageUrl);
                setError(t("rankingsPage.toast.failedToUploadImage"));
            } finally {
                setIsUploading(false);
            }
        },
        [
            closeCropModal,
            groupId,
            groupName,
            isPublic,
            coverImageUrl,
            onCoverChange,
            t
        ]
    );

    const handleFileChange = async (
        event: React.ChangeEvent<HTMLInputElement>
    ) => {
        const file = event.target.files?.[0];
        if (!file) return;

        if (file.size > MAX_FILE_SIZE_BYTES) {
            setError(t("rankingsPage.form.imageTooLarge"));
            if (inputRef.current) {
                inputRef.current.value = "";
            }
            return;
        }

        openCropModal(file);
        if (inputRef.current) {
            inputRef.current.value = "";
        }
    };

    const handleRemove = async () => {
        setError(null);
        setIsUploading(true);

        try {
            if (coverImageUrl) {
                try {
                    await deleteGroupCover(coverImageUrl);
                } catch (deleteErr) {
                    console.warn(
                        "Failed to delete cover from storage:",
                        deleteErr
                    );
                }
            }
            await updateCustomGroup(groupId, {
                name: groupName,
                isPublic,
                coverImageUrl: null
            });
            onCoverChange?.(null);
        } catch (err) {
            console.error(err);
            setError(t("rankingsPage.toast.failedToRemoveCover"));
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="group-cover-uploader">
            <div className="group-cover-uploader__preview">
                {coverImageUrl ? (
                    <img
                        src={coverImageUrl}
                        alt=""
                        className="group-cover-uploader__image"
                    />
                ) : (
                    <div className="group-cover-uploader__placeholder">
                        {groupName.charAt(0).toUpperCase()}
                    </div>
                )}
                {isUploading && (
                    <div className="group-cover-uploader__overlay">
                        <span className="group-cover-uploader__spinner" />
                    </div>
                )}
            </div>

            <div className="group-cover-uploader__controls">
                <button
                    type="button"
                    className="group-cover-uploader__button"
                    onClick={handlePickClick}
                    disabled={isUploading}
                >
                    {coverImageUrl
                        ? t("rankingsPage.form.changeCover")
                        : t("rankingsPage.form.addCover")}
                </button>
                {coverImageUrl && (
                    <button
                        type="button"
                        className="group-cover-uploader__button group-cover-uploader__button--secondary"
                        onClick={handleRemove}
                        disabled={isUploading}
                    >
                        {t("rankingsPage.form.removeCover")}
                    </button>
                )}
                {!Capacitor.isNativePlatform() && (
                    <input
                        ref={inputRef}
                        type="file"
                        accept="image/*"
                        className="group-cover-uploader__file-input"
                        onChange={handleFileChange}
                    />
                )}
            </div>

            {error && (
                <p className="group-cover-uploader__error" role="alert">
                    {error}
                </p>
            )}

            {imageToCropUrl && (
                <GroupCoverCropModal
                    imageSrc={imageToCropUrl}
                    isOpen={isCropModalOpen}
                    onConfirm={handleCropConfirm}
                    onCancel={closeCropModal}
                />
            )}
        </div>
    );
};
