import {
    IonButtons,
    IonContent,
    IonHeader,
    IonPage,
    IonToolbar,
    useIonRouter
} from "@ionic/react";
import { useTranslation } from "react-i18next";
import { RouteComponentProps } from "react-router";
import BackButton from "../../components/BackButton/BackButton";
import "./Upload.scss";
import { UploadSection } from "./UploadSection";

export function Upload({
    match: pageProps
}: RouteComponentProps<{
    id: string;
}>) {
    const router = useIonRouter();

    const fileId =
        pageProps.params.id && pageProps.params.id !== "new"
            ? pageProps.params.id
            : null;
    const { t } = useTranslation();

    return (
        <IonPage className="upload-page">
            <IonHeader>
                <IonToolbar>
                    <IonButtons slot="start">
                        <BackButton />
                    </IonButtons>
                </IonToolbar>
            </IonHeader>
            <IonContent>
                <h1 className="headline-1">{t("uploadPage.title")}</h1>
                <UploadSection
                    fileId={fileId}
                    onSaved={() => router.push(`/app/profile`, "back")}
                />
            </IonContent>
        </IonPage>
    );
}
