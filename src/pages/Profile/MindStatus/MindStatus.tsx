import {
    IonContent,
    IonHeader,
    IonButtons,
    IonPage,
    IonRefresher,
    IonRefresherContent,
    IonSearchbar,
    IonToolbar,
    useIonRouter,
    IonButton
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
import { filterBiomarkerByQueryFactory } from "../../../features/biomarkers/biomarkers-utils";
import { BiomarkerId } from "../../../features/biomarkers/biomarkers-types";
import "./MindStatus.scss";

const NoSearchResults = () => {
    const { t } = useTranslation();

    return (
        <div className="empty-section">
            <p className="paragraph">{t("biomarkersPage.noRecordsFound")}</p>
        </div>
    );
};

const MindStatus: React.FC = () => {
    const { t } = useTranslation();
    const { locale } = useLocale();
    const router = useIonRouter();
    const [query, setQuery] = useState("");

    const handleInput = (ev: Event) => {
        const target = ev.target as HTMLIonSearchbarElement;
        setQuery(String(target.value ?? ""));
    };

    const { data: biomarkersWithRecords } = useAllBiomarkersWithAllRecords({
        omitEmpty: true
    });

    const categoryFiltered = useMemo(
        () =>
            biomarkersWithRecords.filter(
                (b) =>
                    b.id === BiomarkerId.SleepQuality ||
                    b.id === BiomarkerId.StressLevel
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
                            onClick={() => router.push("/add-record/mind")}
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

                <h1 className="headline-1">{t("profile.mindStatus")}</h1>
                {categoryFiltered.length === 0 ? (
                    <MainCard className="mind-status-empty__card">
                        <p className="mind-status-empty__text">
                            {t("profile.noRecordsYet")}
                        </p>
                        <IonButton
                            className="button white button-mini full"
                            expand="block"
                            onClick={() => router.push("/add-record/mind")}
                            mode="ios"
                        >
                            {t("profile.addNew")}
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

export default MindStatus;
