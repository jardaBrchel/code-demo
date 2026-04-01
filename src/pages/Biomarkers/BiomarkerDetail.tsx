import {
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonIcon,
    IonPage,
    IonToolbar,
    useIonRouter
} from "@ionic/react";
import { informationCircleOutline, star, starOutline } from "ionicons/icons";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { RouteComponentProps } from "react-router";
import { match, P } from "ts-pattern";
import BackButton from "../../components/BackButton/BackButton";
import { LineChartDataItem } from "../../components/Charts/Charts.type";
import { DetailLineChart } from "../../components/Charts/DetailLineChart/DetailLineChart";
import { BiologicalAgeModal } from "../../components/Modals/BiologicalAgeModal";
import { useLocale } from "../../db/db-hooks";
import { BiomarkerModel } from "../../features/biomarkers/biomarkers-db-schemas";
import { useBiomarkerWithAllRecords } from "../../features/biomarkers/biomarkers-hooks";
import {
    BiomarkerId,
    BiomarkerWithRecords
} from "../../features/biomarkers/biomarkers-types";
import {
    getBiomarkerName,
    getBiomarkerTimePeriod,
    getLastBiomarkerRecord,
    toggleBiomarkerFavourite
} from "../../features/biomarkers/biomarkers-utils";
import { BioAgeStatusDetail } from "../../features/status/BioAgeStatusDetail/BioAgeStatusDetail";
import { getBiomarkerAddRecordLink } from "../../utils/links";
import "./BiomarkerDetail.scss";
import { BiomarkerState } from "./components/BiomarkerState";
import { BloodPressureDetail } from "./components/BloodPressure/BloodPressureDetail";
import { RecordsList } from "./components/RecordsList";
import { Vo2MaxState } from "./components/Vo2MaxState";
import { WeightState } from "./components/WeightState";
import { mapLineChartItems } from "./utils";
import { useInterventionsByIds } from "../../features/interventions/interventions-db-hooks";
import { RelatedActivities } from "./components/RelatedActivities";
import { AboutBiomarker } from "./components/AboutBiomarker";

const NoRecords = ({ biomarker }: { biomarker: BiomarkerModel }) => {
    const router = useIonRouter();
    const { t } = useTranslation();

    const goToAddNew = useCallback(() => {
        if (biomarker) {
            router.push(
                getBiomarkerAddRecordLink({ biomarkerId: biomarker.id }),
                "forward"
            );
        }
    }, [biomarker, router]);

    return (
        <>
            <p className="paragraph">
                {t("biomarkersPage.noRecordsAvailable")}
            </p>
            <IonButton className="button primary" onClick={() => goToAddNew()}>
                {t("biomarkersPage.addFirstRecord")}
            </IonButton>
        </>
    );
};

const DefaultDetail = ({
    biomarker,
    state
}: {
    biomarker: BiomarkerWithRecords;
    state?: React.ReactNode;
}) => {
    const chartData: LineChartDataItem[] = useMemo(() => {
        if (!biomarker) return [];
        return mapLineChartItems(biomarker.records);
    }, [biomarker]);

    const unit =
        getLastBiomarkerRecord(biomarker.records)?.unitId ??
        biomarker.units.at(0)?.id ??
        "";

    const timePeriod = useMemo(() => {
        return getBiomarkerTimePeriod(biomarker.id);
    }, [biomarker.id]);

    const relatedInterventionsIds = useMemo(() => {
        if (!biomarker?.interventionsToBiomarkers?.length) return [];
        return biomarker.interventionsToBiomarkers.map(
            (intervention) => intervention.interventionId
        );
    }, [biomarker]);

    const { data: relatedInterventions } = useInterventionsByIds(
        relatedInterventionsIds
    );

    return (
        <>
            <DetailLineChart
                units={biomarker?.units[0]?.name || ""}
                data={chartData}
            />

            {state ? (
                state
            ) : (
                <BiomarkerState biomarker={biomarker} timePeriod={timePeriod} />
            )}

            {!!relatedInterventions?.length && (
                <RelatedActivities interventions={relatedInterventions} />
            )}

            <RecordsList
                isEditable={biomarker.isEditable}
                isAddable={biomarker.isAddable}
                unit={unit}
                records={biomarker.records}
                biomarker={biomarker}
            />

            <AboutBiomarker biomarker={biomarker} />
        </>
    );
};

export function BiomarkerDetail({
    match: { params }
}: RouteComponentProps<{
    id: string;
}>) {
    const [isBioAgeOpen, setIsBioAgeOpen] = useState(false);
    const [presentingElement, setPresentingElement] =
        useState<HTMLElement | null>(null);
    const page = useRef(null);
    const { locale } = useLocale();

    useEffect(() => {
        setPresentingElement(page.current);
    }, []);

    const { data: biomarker } = useBiomarkerWithAllRecords({
        biomarkerId: params.id
    });

    if (!biomarker) {
        return null;
    }

    const lastRecord = getLastBiomarkerRecord(biomarker.records);

    return (
        <IonPage className="biomarker-detail-page" ref={page}>
            <IonHeader>
                <IonToolbar>
                    <IonButtons slot="start">
                        <BackButton />
                    </IonButtons>
                    <IonButtons slot="end">
                        <IonIcon
                            icon={biomarker.isFavourite ? star : starOutline}
                            className="star-icon"
                            onClick={() => toggleBiomarkerFavourite(biomarker)}
                        ></IonIcon>
                        {biomarker.id === BiomarkerId.BiologicalAge && (
                            <IonIcon
                                icon={informationCircleOutline}
                                className="info-icon"
                                onClick={() => setIsBioAgeOpen(true)}
                            ></IonIcon>
                        )}
                    </IonButtons>
                </IonToolbar>
            </IonHeader>
            <IonContent className="biomarker-detail-page">
                <h1 className="headline-1">
                    {getBiomarkerName(biomarker, locale)}
                </h1>

                {match({
                    biomarkerId: biomarker.id,
                    records: biomarker.records.length ? biomarker.records : null
                })
                    .with({ biomarkerId: BiomarkerId.BloodPressure }, () => (
                        <BloodPressureDetail />
                    ))
                    .with({ biomarkerId: BiomarkerId.Vo2Max }, () => (
                        <DefaultDetail
                            biomarker={biomarker}
                            state={<Vo2MaxState />}
                        />
                    ))
                    .with({ biomarkerId: BiomarkerId.BiologicalAge }, () => (
                        <DefaultDetail
                            biomarker={biomarker}
                            state={
                                <BioAgeStatusDetail
                                    value={lastRecord?.value ?? 0}
                                />
                            }
                        />
                    ))
                    .with({ biomarkerId: BiomarkerId.Weight }, () => (
                        <DefaultDetail
                            biomarker={biomarker}
                            state={
                                <WeightState
                                    value={lastRecord?.value ?? 0}
                                    unit={lastRecord?.unitId ?? ""}
                                />
                            }
                        />
                    ))
                    .with({ records: P.not(P.nullish) }, () => (
                        <DefaultDetail biomarker={biomarker} />
                    ))
                    .otherwise(() => (
                        <NoRecords biomarker={biomarker} />
                    ))}
            </IonContent>
            <BiologicalAgeModal
                isOpen={isBioAgeOpen}
                onClosed={() => setIsBioAgeOpen(false)}
                presentingElement={presentingElement}
            />
        </IonPage>
    );
}
