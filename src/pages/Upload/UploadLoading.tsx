import { IonIcon, IonProgressBar, IonSpinner } from "@ionic/react";
import {
    desktopOutline,
    documentAttachOutline,
    glassesOutline,
    magnetOutline,
    searchOutline
} from "ionicons/icons";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import "./UploadLoading.scss";

export const UploadLoading = () => {
    const { t } = useTranslation();
    const [index, setIndex] = useState(0);

    const icons = useMemo(
        () => [
            documentAttachOutline,
            searchOutline,
            magnetOutline,
            glassesOutline,
            desktopOutline
        ],
        []
    );

    const messages = useMemo(
        () => [
            t("uploadPage.parserLoading.0"),
            t("uploadPage.parserLoading.1"),
            t("uploadPage.parserLoading.2"),
            t("uploadPage.parserLoading.3"),
            t("uploadPage.parserLoading.4")
        ],
        [t]
    );

    const activeIcon = icons[index] ?? icons[0];
    const activeMessage = messages[index] ?? messages[0];
    const activeProgress = (index + 1) / messages.length;

    useEffect(() => {
        const interval = setInterval(() => {
            setIndex((prev) => Math.min(prev + 1, messages.length - 1));
        }, 5000);

        return () => clearInterval(interval);
    }, [messages.length]);

    return (
        <div className="upload-loading" data-test="upload-loading">
            <IonIcon className="icon" size="large" icon={activeIcon}></IonIcon>
            <p>{activeMessage}</p>
            <IonProgressBar value={activeProgress}></IonProgressBar>
            <p>
                {index + 1} / {messages.length}
            </p>

            <IonSpinner></IonSpinner>
        </div>
    );
};
