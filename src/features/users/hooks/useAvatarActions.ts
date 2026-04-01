import { Capacitor } from "@capacitor/core";
import { FilePicker } from "@capawesome/capacitor-file-picker";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { forceSyncDb } from "../../../db/db-sync/db-sync";
import { SyncTaskKey } from "../../../db/db-sync/db-sync-types";
import {
    deleteUserAvatar,
    uploadUserAvatar
} from "../../../services/firebase/firebase-client";
import { pickedFileToFile } from "../../../utils/pickedFileToFile";
import { upsertUser } from "../users-db-queries";
import { getGeneratedAvatarUrl, isFirebaseStorageUrl } from "../users-utils";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

type UseAvatarActionsParams = {
    userId: string;
    avatarUrl: string | null | undefined;
    onAvatarChange?: (url: string | null) => void;
};

export function useAvatarActions({
    userId,
    avatarUrl,
    onAvatarChange
}: UseAvatarActionsParams) {
    const { t } = useTranslation();
    const inputRef = useRef<HTMLInputElement | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [imageToCropUrl, setImageToCropUrl] = useState<string | null>(null);
    const imageToCropUrlRef = useRef<string | null>(null);
    const [isCropModalOpen, setIsCropModalOpen] = useState(false);
    const [generatedAvatarPreviewUrl, setGeneratedAvatarPreviewUrl] = useState<
        string | null
    >(null);
    const [isGeneratedAvatarModalOpen, setIsGeneratedAvatarModalOpen] =
        useState(false);

    const buildGeneratedAvatarUrl = useCallback(
        () => getGeneratedAvatarUrl(`${userId}-${Date.now()}`),
        [userId]
    );

    const openCropModal = useCallback((file: File) => {
        if (imageToCropUrlRef.current) {
            URL.revokeObjectURL(imageToCropUrlRef.current);
        }
        const url = URL.createObjectURL(file);
        imageToCropUrlRef.current = url;
        setError(null);
        setImageToCropUrl(url);
        setIsCropModalOpen(true);
    }, []);

    const closeCropModal = useCallback(() => {
        if (imageToCropUrlRef.current) {
            URL.revokeObjectURL(imageToCropUrlRef.current);
            imageToCropUrlRef.current = null;
        }
        setImageToCropUrl(null);
        setIsCropModalOpen(false);
    }, []);

    useEffect(() => {
        return () => {
            if (imageToCropUrlRef.current) {
                URL.revokeObjectURL(imageToCropUrlRef.current);
                imageToCropUrlRef.current = null;
            }
        };
    }, []);

    const handlePick = useCallback(async () => {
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
                    setError(t("settingsPage.imageTooLarge"));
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
    }, [openCropModal, t]);

    const handleFileChange = useCallback(
        async (event: React.ChangeEvent<HTMLInputElement>) => {
            const file = event.target.files?.[0];
            if (!file) return;

            if (file.size > MAX_FILE_SIZE_BYTES) {
                setError(t("settingsPage.imageTooLarge"));
                if (inputRef.current) {
                    inputRef.current.value = "";
                }
                return;
            }

            openCropModal(file);
            if (inputRef.current) {
                inputRef.current.value = "";
            }
        },
        [openCropModal, t]
    );

    const handleCropConfirm = useCallback(
        async (croppedFile: File) => {
            closeCropModal();

            const optimisticUrl = URL.createObjectURL(croppedFile);
            onAvatarChange?.(optimisticUrl);

            setError(null);
            setIsUploading(true);

            try {
                const url = await uploadUserAvatar({
                    userId,
                    file: croppedFile
                });

                await upsertUser({ avatarUrl: url });

                URL.revokeObjectURL(optimisticUrl);
                onAvatarChange?.(url);

                forceSyncDb({
                    taskKeys: [SyncTaskKey.SYNC_CURRENT_USER]
                });
            } catch (err) {
                console.error(err);
                URL.revokeObjectURL(optimisticUrl);
                onAvatarChange?.(avatarUrl ?? null);
                setError(t("settingsPage.failedToUploadAvatar"));
            } finally {
                setIsUploading(false);
            }
        },
        [closeCropModal, userId, avatarUrl, onAvatarChange, t]
    );

    const handleRemove = useCallback(async () => {
        setError(null);
        setIsUploading(true);

        try {
            if (avatarUrl && isFirebaseStorageUrl(avatarUrl)) {
                try {
                    await deleteUserAvatar(avatarUrl);
                } catch (deleteErr) {
                    console.warn(
                        "Failed to delete avatar from storage:",
                        deleteErr
                    );
                }
            }
            await upsertUser({ avatarUrl: null });
            onAvatarChange?.(null);

            forceSyncDb({
                taskKeys: [SyncTaskKey.SYNC_CURRENT_USER]
            });
        } catch (err) {
            console.error(err);
            setError(t("settingsPage.failedToRemoveAvatar"));
        } finally {
            setIsUploading(false);
        }
    }, [avatarUrl, onAvatarChange, t]);

    const handleGenerate = useCallback(() => {
        setError(null);
        setGeneratedAvatarPreviewUrl(buildGeneratedAvatarUrl());
        setIsGeneratedAvatarModalOpen(true);
    }, [buildGeneratedAvatarUrl]);

    const handleGenerateAnother = useCallback(() => {
        setError(null);
        setGeneratedAvatarPreviewUrl(buildGeneratedAvatarUrl());
    }, [buildGeneratedAvatarUrl]);

    const handleGeneratedAvatarClose = useCallback(() => {
        if (isUploading) return;
        setGeneratedAvatarPreviewUrl(null);
        setIsGeneratedAvatarModalOpen(false);
    }, [isUploading]);

    const handleGeneratedAvatarConfirm = useCallback(async () => {
        const previousAvatarUrl = avatarUrl ?? null;
        const generatedAvatarUrl = generatedAvatarPreviewUrl;

        if (!generatedAvatarUrl) {
            return;
        }

        setError(null);
        setIsUploading(true);

        try {
            await upsertUser({ avatarUrl: generatedAvatarUrl });

            if (previousAvatarUrl && isFirebaseStorageUrl(previousAvatarUrl)) {
                try {
                    await deleteUserAvatar(previousAvatarUrl);
                } catch (deleteErr) {
                    console.warn(
                        "Failed to delete avatar from storage:",
                        deleteErr
                    );
                }
            }

            onAvatarChange?.(generatedAvatarUrl);
            setGeneratedAvatarPreviewUrl(null);
            setIsGeneratedAvatarModalOpen(false);
            forceSyncDb({
                taskKeys: [SyncTaskKey.SYNC_CURRENT_USER]
            });
        } catch (err) {
            console.error(err);
            onAvatarChange?.(previousAvatarUrl);
            setError(t("settingsPage.failedToGenerateAvatar"));
        } finally {
            setIsUploading(false);
        }
    }, [avatarUrl, generatedAvatarPreviewUrl, onAvatarChange, t]);

    return {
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
    };
}
