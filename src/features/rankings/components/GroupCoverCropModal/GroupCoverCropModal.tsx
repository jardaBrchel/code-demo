import {
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonModal,
    IonTitle,
    IonToolbar
} from "@ionic/react";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import Cropper from "react-easy-crop";
import type { Area } from "react-easy-crop";
import { createCroppedImage } from "../../../../utils/createCroppedImage";
import "./GroupCoverCropModal.scss";

type GroupCoverCropModalProps = {
    imageSrc: string;
    isOpen: boolean;
    onConfirm: (file: File) => void;
    onCancel: () => void;
};

export const GroupCoverCropModal: React.FC<GroupCoverCropModalProps> = ({
    imageSrc,
    isOpen,
    onConfirm,
    onCancel
}) => {
    const { t } = useTranslation();
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(
        null
    );
    const [isProcessing, setIsProcessing] = useState(false);
    const hasConfirmedRef = useRef(false);

    useEffect(() => {
        if (isOpen) {
            hasConfirmedRef.current = false;
        }
    }, [isOpen]);

    const onCropComplete = useCallback((_croppedArea: Area, area: Area) => {
        setCroppedAreaPixels(area);
    }, []);

    const handleConfirm = useCallback(async () => {
        if (!croppedAreaPixels || isProcessing || hasConfirmedRef.current)
            return;
        hasConfirmedRef.current = true;
        setIsProcessing(true);
        try {
            const file = await createCroppedImage(imageSrc, croppedAreaPixels, "cover.jpg");
            onConfirm(file);
        } catch (err) {
            console.error("Failed to crop image:", err);
            hasConfirmedRef.current = false;
        } finally {
            setIsProcessing(false);
        }
    }, [imageSrc, croppedAreaPixels, onConfirm, isProcessing]);

    return (
        <IonModal
            isOpen={isOpen}
            onDidDismiss={onCancel}
            className="group-cover-crop-modal"
        >
            <IonHeader>
                <IonToolbar>
                    <IonTitle>{t("rankingsPage.form.cropCover")}</IonTitle>
                    <IonButtons slot="start">
                        <IonButton onClick={onCancel}>
                            {t("general.cancel")}
                        </IonButton>
                    </IonButtons>
                    <IonButtons slot="end">
                        <IonButton
                            onClick={handleConfirm}
                            disabled={!croppedAreaPixels || isProcessing}
                        >
                            {isProcessing
                                ? t("general.loading")
                                : t("general.done")}
                        </IonButton>
                    </IonButtons>
                </IonToolbar>
            </IonHeader>
            <IonContent className="group-cover-crop-modal__content">
                <div className="group-cover-crop-modal__crop-container">
                    <Cropper
                        image={imageSrc}
                        crop={crop}
                        zoom={zoom}
                        aspect={1}
                        cropShape="rect"
                        showGrid={true}
                        onCropChange={setCrop}
                        onZoomChange={setZoom}
                        onCropComplete={onCropComplete}
                    />
                </div>
            </IonContent>
        </IonModal>
    );
};
