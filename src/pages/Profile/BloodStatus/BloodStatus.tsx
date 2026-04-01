import {
    IonButton,
    IonContent,
    IonHeader,
    IonButtons,
    IonPage,
    IonRefresher,
    IonRefresherContent,
    IonSearchbar,
    IonToolbar,
    useIonRouter
} from "@ionic/react";
import React, { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import BackButton from "../../../components/BackButton/BackButton";
import MainCard from "../../../components/MainCard/MainCard";
import { Charts } from "../../../features/biomarkers/components/BiomarkersCharts/BiomarkersCharts";
import { useAllBiomarkersWithAllRecords } from "../../../features/biomarkers/biomarkers-hooks";
import { useLocale } from "../../../db/db-hooks";
import { forceSyncDb } from "../../../db/db-sync/db-sync";
import { SyncTaskKey } from "../../../db/db-sync/db-sync-types";
import {
    BLOOD_WORK_CATEGORIES,
    filterBiomarkerByQueryFactory
} from "../../../features/biomarkers/biomarkers-utils";
import { useBloodworkUploadActionSheet } from "../../../hooks/useBloodworkUploadActionSheet";
import "./BloodStatus.scss";

const NoSearchResults = () => {
    const { t } = useTranslation();

    return (
        <div className="empty-section">
            <p className="paragraph">{t("biomarkersPage.noRecordsFound")}</p>
        </div>
    );
};

const BloodStatus: React.FC = () => {
    const { t } = useTranslation();
    const { locale } = useLocale();
    const router = useIonRouter();
    const [query, setQuery] = useState("");
    const { presentBloodworkActionSheet } = useBloodworkUploadActionSheet();

    const handleInput = (ev: Event) => {
        const target = ev.target as HTMLIonSearchbarElement;
        setQuery(String(target.value ?? ""));
    };

    const { data: biomarkersWithRecords } = useAllBiomarkersWithAllRecords({
        omitEmpty: true
    });

    const categoryFiltered = useMemo(
        () =>
            biomarkersWithRecords.filter((b) =>
                BLOOD_WORK_CATEGORIES.includes(b.category)
            ),
        [biomarkersWithRecords]
    );

    const filteredBiomarkers = useMemo(() => {
        const filterBiomarkerByQuery = filterBiomarkerByQueryFactory({
            locale,
            query
        });
        return categoryFiltered.filter(filterBiomarkerByQuery);
    }, [categoryFiltered, locale, query]);

    const handleRefresh = async (event: CustomEvent) => {
        forceSyncDb({
            taskKeys: [SyncTaskKey.SYNC_BIOMARKERS],
            onFinished: () => {
                (event.target as HTMLIonRefresherElement).complete();
            }
        });
    };

    const handleSeeDetails = (id: string) => {
        router.push(`/biomarker/${id}`);
    };

    return (
        <IonPage>
            <IonHeader>
                <IonToolbar>
                    <IonButtons slot="start">
                        <BackButton />
                    </IonButtons>
                    <IonButtons slot="end">
                        <IonButton
                            className="button white button-mini full"
                            expand="block"
                            onClick={presentBloodworkActionSheet}
                            mode="ios"
                        >
                            {t("profile.addNew")}
                        </IonButton>
                    </IonButtons>
                </IonToolbar>
            </IonHeader>
            <IonContent className="status-detail-page">
                <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
                    <IonRefresherContent></IonRefresherContent>
                </IonRefresher>

                <h1 className="headline-1">{t("profile.bloodStatus")}</h1>
                {categoryFiltered.length === 0 ? (
                    <MainCard className="blood-status-empty__card">
                        <p className="blood-status-empty__text">
                            {t("profile.noRecordsYet")}
                        </p>
                        <IonButton
                            className="button white button-mini full"
                            expand="block"
                            onClick={presentBloodworkActionSheet}
                            mode="ios"
                        >
                            {t("profile.addNewRecord")}
                        </IonButton>
                    </MainCard>
                ) : (
                    <>
                        <IonSearchbar
                            placeholder={t("addBiomarkerPage.searchBiomarker")}
                            mode="ios"
                            debounce={600}
                            onIonInput={handleInput}
                        ></IonSearchbar>
                        {!!query && filteredBiomarkers.length === 0 && (
                            <NoSearchResults />
                        )}
                        <Charts
                            data={filteredBiomarkers}
                            onSeeDetails={handleSeeDetails}
                        />
                    </>
                )}
            </IonContent>
        </IonPage>
    );
};

export default BloodStatus;
