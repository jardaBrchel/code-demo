import { Capacitor } from "@capacitor/core";
import { FilePicker } from "@capawesome/capacitor-file-picker";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { pickedFileToFile } from "../../../../utils/pickedFileToFile";
import { GroupCoverCropModal } from "../GroupCoverCropModal/GroupCoverCropModal";
import "../GroupCoverUploader/GroupCoverUploader.scss";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

type GroupCoverPickerProps = {
    placeholderInitial: string;
    selectedFile: File | null;
    onFileChange: (file: File | null) => void;
    error?: string | null;
    disabled?: boolean;
};

export const GroupCoverPicker: React.FC<GroupCoverPickerProps> = ({
    placeholderInitial,
    selectedFile,
    onFileChange,
    error = null,
    disabled = false
}) => {
    const { t } = useTranslation();
    const inputRef = useRef<HTMLInputElement | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const [sizeError, setSizeError] = useState<string | null>(null);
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

    const handleCropConfirm = useCallback(
        (croppedFile: File) => {
            onFileChange(croppedFile);
            closeCropModal();
        },
        [onFileChange, closeCropModal]
    );

    useEffect(() => {
        if (!selectedFile) {
            setPreviewUrl(null);
            return;
        }
        const url = URL.createObjectURL(selectedFile);
        setPreviewUrl(url);
        return () => URL.revokeObjectURL(url);
    }, [selectedFile]);

    const handlePickClick = async () => {
        setSizeError(null);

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
                    setSizeError(t("rankingsPage.form.imageTooLarge"));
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

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        if (file.size > MAX_FILE_SIZE_BYTES) {
            setSizeError(t("rankingsPage.form.imageTooLarge"));
            onFileChange(null);
            if (inputRef.current) {
                inputRef.current.value = "";
            }
            return;
        }

        setSizeError(null);
        openCropModal(file);
        if (inputRef.current) {
            inputRef.current.value = "";
        }
    };

    const handleRemove = () => {
        setSizeError(null);
        onFileChange(null);
        if (inputRef.current) {
            inputRef.current.value = "";
        }
    };

    const displayInitial = placeholderInitial.charAt(0).toUpperCase() || "?";

    return (
        <div className="group-cover-uploader">
            <div className="group-cover-uploader__preview">
                {previewUrl ? (
                    <img
                        src={previewUrl}
                        alt=""
                        className="group-cover-uploader__image"
                    />
                ) : (
                    <div className="group-cover-uploader__placeholder">
                        {displayInitial}
                    </div>
                )}
            </div>

            <div className="group-cover-uploader__controls">
                <button
                    type="button"
                    className="group-cover-uploader__button"
                    onClick={handlePickClick}
                    disabled={disabled}
                >
                    {selectedFile
                        ? t("rankingsPage.form.changeCover")
                        : t("rankingsPage.form.addCover")}
                </button>
                {selectedFile && (
                    <button
                        type="button"
                        className="group-cover-uploader__button group-cover-uploader__button--secondary"
                        onClick={handleRemove}
                        disabled={disabled}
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

            {(error || sizeError) && (
                <p className="group-cover-uploader__error" role="alert">
                    {sizeError ?? error}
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
