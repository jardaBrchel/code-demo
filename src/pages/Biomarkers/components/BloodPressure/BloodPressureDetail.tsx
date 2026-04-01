import { useCallback, useMemo } from "react";
import { Trans, useTranslation } from "react-i18next";
import { useBiomarkerWithAllRecords } from "../../../../features/biomarkers/biomarkers-hooks";
import { BiomarkerId } from "../../../../features/biomarkers/biomarkers-types";
import { decodeBloodPressureValue } from "../../../../features/biomarkers/biomarkers-utils";
import { useCurrentUser } from "../../../../features/users/users-db-hooks";
import { createdAtSorterDesc } from "../../../../utils/date";
import { RecordsList } from "../RecordsList";
import { BloodPressureDetailChart } from "./BloodPressureChart";
import {
    StatusTag,
    StatusTagType
} from "../../../../features/common/components/StatusTag/StatusTag";
import { useInterventionsByIds } from "../../../../features/interventions/interventions-db-hooks";
import { RelatedActivities } from "../RelatedActivities";

export const BloodPressureDetail = () => {
    const { user } = useCurrentUser();

    const { data: biomarker } = useBiomarkerWithAllRecords({
        biomarkerId: BiomarkerId.BloodPressure
    });

    const { t } = useTranslation();

    const relatedInterventionsIds = useMemo(() => {
        if (!biomarker?.interventionsToBiomarkers?.length) return [];
        return biomarker.interventionsToBiomarkers.map(
            (intervention) => intervention.interventionId
        );
    }, [biomarker]);

    const { data: relatedInterventions } = useInterventionsByIds(
        relatedInterventionsIds
    );

    const getIndicatorValue = useCallback(
        (
            sys: number,
            dia: number
        ): {
            indicator: string;
            indicatorClass: StatusTagType;
        } => {
            const isSysLow = sys < 90;
            const isSysGood = sys >= 90 && sys <= 130;
            const isSysElevated = sys > 130 && sys < 140;
            const isSysHypertension1 = sys >= 140 && sys < 159;
            const isSysHypertension2 = sys >= 160 && sys < 179;
            const isSysHypertensiveCrisis = sys >= 180;

            const isDiaLow = dia < 60;
            const isDiaGood = dia >= 60 && dia < 90;
            const isDiaElevated = dia >= 90 && dia < 95;
            const isDiaHypertension1 = dia >= 95 && dia < 100;
            const isDiaHypertension2 = dia >= 100 && dia < 110;
            const isDiaHypertensiveCrisis = dia >= 110;

            if (isSysGood && isDiaGood) {
                return {
                    indicator: t("biomarkersPage.bloodPressureState.good"),
                    indicatorClass: "normal"
                };
            }
            if (isSysElevated || isDiaElevated) {
                return {
                    indicator: t("biomarkersPage.bloodPressureState.elevated"),
                    indicatorClass: "borderline-high" as StatusTagType
                };
            }
            if (isSysHypertension1 || isDiaHypertension1) {
                return {
                    indicator: t("biomarkersPage.bloodPressureState.hyperLvl1"),
                    indicatorClass: "high"
                };
            }
            if (isSysHypertension2 || isDiaHypertension2) {
                return {
                    indicator: t("biomarkersPage.bloodPressureState.hyperLvl2"),
                    indicatorClass: "high"
                };
            }
            if (isSysHypertensiveCrisis || isDiaHypertensiveCrisis) {
                return {
                    indicator: t(
                        "biomarkersPage.bloodPressureState.hyperCrisis"
                    ),
                    indicatorClass: "high"
                };
            }
            if (isSysLow || isDiaLow) {
                return {
                    indicator: t("biomarkersPage.bloodPressureState.low"),
                    indicatorClass: "low"
                };
            }
            return {
                indicator: t("biomarkersPage.bloodPressureState.veryLow"),
                indicatorClass: "low"
            };
        },
        [t]
    );

    const stateInfo = useMemo(() => {
        const lastOne = biomarker?.records.sort(createdAtSorterDesc).at(0);

        if (!lastOne || !user?.gender) {
            return;
        }

        const { systolic, diastolic } = decodeBloodPressureValue(lastOne.value);

        const { indicator, indicatorClass } = getIndicatorValue(
            systolic,
            diastolic
        );

        return {
            lastSys: systolic,
            lastDia: diastolic,
            indicator,
            indicatorClass,
            unitId: lastOne.unitId
        };
    }, [user, biomarker, getIndicatorValue]);

    if (!stateInfo || !biomarker) {
        return null;
    }
    return (
        <>
            <BloodPressureDetailChart />

            <div className="biomarker-state">
                <section className="header">
                    <h2>{t("biomarkersPage.stateTitle")}</h2>
                    <StatusTag
                        type={stateInfo.indicatorClass}
                        text={stateInfo.indicator}
                    />
                </section>
                <p className="paragraph">
                    {t("biomarkersPage.bloodPressureRange", {
                        sysMin: 80,
                        sysMax: 130,
                        diaMin: 60,
                        diaMax: 90
                    })}
                </p>
                <p className="paragraph">
                    <Trans
                        i18nKey="biomarkersPage.bloodPressureYourValue"
                        values={{
                            lastSys: stateInfo.lastSys,
                            lastDia: stateInfo.lastDia,
                            unit: stateInfo.unitId
                        }}
                        components={{
                            strong: <strong />
                        }}
                    />
                </p>
            </div>

            {!!relatedInterventions?.length && (
                <RelatedActivities interventions={relatedInterventions} />
            )}

            <RecordsList
                isEditable={biomarker.isEditable}
                isAddable={biomarker.isAddable}
                unit={"mmHg"}
                records={biomarker.records}
                biomarker={biomarker}
            />
        </>
    );
};
