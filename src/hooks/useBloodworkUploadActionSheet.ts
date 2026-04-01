import { useIonActionSheet, useIonAlert, useIonRouter } from "@ionic/react";
import { useTranslation } from "react-i18next";
import { canUseAiParser } from "../features/access-control/access-control-utils";
import { useFileBrowser } from "./useFileBrowser";
import { usePremiumModal } from "./usePremiumModal";
import { stashPickedFile } from "../store/store";

/**
 * Shared hook for the bloodwork "add" flow: pick file → stash → upload route,
 * with safety disclaimer and premium gating. Use when presenting the
 * "Add manually" / "Upload file" action sheet for blood biomarkers.
 */
export function useBloodworkUploadActionSheet() {
    const { t } = useTranslation();
    const router = useIonRouter();
    const [presentActionSheet] = useIonActionSheet();
    const [presentAlert, dismissAlert] = useIonAlert();
    const [presentPremium] = usePremiumModal();
    const { pickFile } = useFileBrowser();

    const uploadFileHandler = async () => {
        const file = await pickFile();
        if (!file) return;
        const fileId = stashPickedFile(file);
        router.push(`/upload/${fileId}`);
    };

    const showSafetyDisclaimer = () => {
        presentAlert({
            header: t("addAction.safetyDisclaimer.title"),
            message: t("addAction.safetyDisclaimer.text"),
            backdropDismiss: false,
            buttons: [
                {
                    text: t("general.ok"),
                    handler: async () => {
                        await dismissAlert();
                        uploadFileHandler();
                    }
                }
            ]
        });
    };

    const onUploadFileClick = async () => {
        const canUpload = await canUseAiParser();
        if (!canUpload) {
            presentPremium({ cssClass: "floating-modal premium-feature" });
        } else {
            showSafetyDisclaimer();
        }
    };

    const presentBloodworkActionSheet = () => {
        presentActionSheet({
            header: t("addBiomarkerPage.bloodwork"),
            buttons: [
                {
                    text: t("addBiomarkerPage.addManually"),
                    handler: () => {
                        router.push("/add-record/blood");
                    }
                },
                {
                    text: t("addBiomarkerPage.uploadFile"),
                    handler: () => {
                        onUploadFileClick();
                    }
                },
                { text: t("general.cancel"), role: "cancel" }
            ]
        });
    };

    return { presentBloodworkActionSheet };
}
