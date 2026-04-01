import {
    IonButtons,
    IonContent,
    IonHeader,
    IonPage,
    IonToolbar,
    useIonRouter
} from "@ionic/react";
import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import BackButton from "../../../components/BackButton/BackButton";
import { Dismissible } from "../../../components/Modals/modals.type";
import { DAILY_SURVEY_KEY } from "../../../config";
import { syncDb } from "../../../db/db-sync/db-sync";
import { SyncTaskKey } from "../../../db/db-sync/db-sync-types";
import { LinkAccountBanner } from "../../../pages/Auth/components/LinkAccountBanner";
import Survey from "../../../pages/Survey/components/Survey";
import { useCurrentUser } from "../../users/users-db-hooks";

export const DailySurvey = ({ dismiss }: Dismissible) => {
    const { t } = useTranslation();
    const router = useIonRouter();

    const onClose = useCallback(() => {
        dismiss ? dismiss() : router.goBack();
    }, [dismiss, router]);

    const onSuccess = useCallback(() => {
        syncDb({ taskKeys: [SyncTaskKey.SYNC_BIOMARKER_RECORDS] });
        onClose();
    }, [onClose]);

    const { isAuthenticated } = useCurrentUser();

    return (
        <IonPage>
            <IonHeader>
                <IonToolbar>
                    <IonButtons slot="start">
                        <BackButton onClick={onClose} />
                    </IonButtons>
                </IonToolbar>
            </IonHeader>
            <IonContent>
                {isAuthenticated ? (
                    <Survey
                        alreadyAnsweredMessage={t(
                            "dailySurvey.alreadyAnswered"
                        )}
                        successMessage={t("dailySurvey.form.successMessage")}
                        failMessage={t("dailySurvey.form.failMessage")}
                        surveyKey={DAILY_SURVEY_KEY}
                        onSuccess={onSuccess}
                    />
                ) : (
                    <LinkAccountBanner
                        title={t("alerts.authRequired.title")}
                        description={t("alerts.authRequired.description")}
                        buttonText={t("alerts.authRequired.button")}
                    />
                )}
            </IonContent>
        </IonPage>
    );
};
