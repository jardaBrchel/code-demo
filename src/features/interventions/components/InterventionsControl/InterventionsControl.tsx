import { IonButton, IonContent, IonModal, useIonLoading } from "@ionic/react";
import { t } from "i18next";
import { useCallback, useMemo, useRef } from "react";
import { forceSyncDb } from "../../../../db/db-sync/db-sync";
import { SyncTaskKey } from "../../../../db/db-sync/db-sync-types";
import { ChevronButton } from "../../../common/components/buttons/ChevronButton";
import { StatusCard } from "../../../common/components/StatusCard/StatusCard";
import { createInterventionActivity } from "../../interventions-db-queries";
import {
    InterventionModel,
    InterventionPlanModel
} from "../../interventions-db-schemas";
import { InterventionCategory } from "../../interventions-types";
import { BreathworkControl } from "../Breathwork/BreathworkControl/BreathworkControl";
import "./InterventionsControl.scss";
import { match } from "ts-pattern";
import { BloodPressureForm } from "../../../../pages/Biomarkers/components/BloodPressure/BloodPressureForm";
import { Co2ToleranceForm } from "../../../../pages/Biomarkers/components/Co2ToleranceForm";
import {
    BiomarkerId,
    isBioAgeRelevantBiomarker
} from "../../../biomarkers/biomarkers-types";
import {
    BiomarkerForm,
    BiomarkerFormValues
} from "../../../../pages/Biomarkers/BiomarkerForm";
import { canAddBiomarkerRecord } from "../../../access-control/access-control-utils";
import { usePremiumModal } from "../../../../hooks/usePremiumModal";
import {
    createBiomarkerAgeRecord,
    createBiomarkerRecord
} from "../../../biomarkers/biomarkers-db-queries";
import { useBiomarkerById } from "../../../biomarkers/biomarkers-db-hooks";
import { useLastBiomarkerRecord } from "../../../biomarkers/biomarkers-hooks";

type DefaultControlProps = {
    onDone: () => void;
};

const DefaultControl = ({ onDone }: DefaultControlProps) => {
    const modal = useRef<HTMLIonModalElement>(null);

    return (
        <>
            <ChevronButton
                label={t("interventionDetail.markAsDone")}
                id="open-interventions-default-finish-modal"
            />
            <IonModal
                id="interventions-default-finish-modal"
                ref={modal}
                trigger="open-interventions-default-finish-modal"
                onDidPresent={() => onDone()}
            >
                <IonContent
                    className="ion-padding centered content"
                    scrollY={false}
                >
                    <StatusCard
                        title={t("interventionDetail.congratulations")}
                        description={t(
                            "interventionDetail.congratulationsDescription"
                        )}
                        icon="/assets/icons/list/green_check.svg"
                        iconClassName="large"
                        button={
                            <IonButton
                                className="button primary"
                                onClick={() => modal.current?.dismiss()}
                                expand="block"
                            >
                                {t("general.close")}
                            </IonButton>
                        }
                    />
                </IonContent>
            </IonModal>
        </>
    );
};

const WithRecordControl = ({
    onDone,
    biomarkerId
}: DefaultControlProps & { biomarkerId: string }) => {
    const { data: biomarker } = useBiomarkerById(biomarkerId);
    const { data: lastRecord } = useLastBiomarkerRecord(
        biomarker?.id || biomarkerId
    );

    const latestRecordValues = useMemo(
        (): Partial<BiomarkerFormValues> => ({
            unit: lastRecord?.unitId,
            value: lastRecord?.value,
            valueOperator: lastRecord?.valueOperator
        }),
        [lastRecord]
    );
    const modal = useRef<HTMLIonModalElement>(null);
    const [presentPremiumModal] = usePremiumModal();
    const isCreatingRef = useRef(false);
    const [presentLoading, dismissLoading] = useIonLoading();

    const onSubmit = async (formValues: BiomarkerFormValues) => {
        if (!biomarkerId) {
            return;
        }

        if (!(await canAddBiomarkerRecord(biomarkerId))) {
            presentPremiumModal();
            return;
        }

        isCreatingRef.current = true;

        presentLoading({
            message: t("addBiomarkerPage.savingRecord") + "...",
            cssClass: "aac-loading"
        });

        await createBiomarkerRecord({
            biomarkerId: biomarkerId,
            unitId: formValues.unit || "-",
            createdAt: formValues.date,
            value: formValues.value,
            valueOperator: formValues.valueOperator || "="
        });

        if (isBioAgeRelevantBiomarker(biomarkerId)) {
            await createBiomarkerAgeRecord();
        }

        forceSyncDb({
            taskKeys: [SyncTaskKey.SYNC_BIOMARKER_RECORDS]
        });

        setTimeout(() => {
            dismissLoading();
            onDone();
            isCreatingRef.current = false;
            modal.current?.dismiss();
        }, 500);
    };

    return (
        <>
            <ChevronButton
                label={t("interventionDetail.addRecordAndFinish")}
                id="open-interventions-with-record-finish-modal"
            />
            <IonModal
                id="interventions-with-record-finish-modal"
                ref={modal}
                trigger="open-interventions-with-record-finish-modal"
            >
                <IonContent
                    className="ion-padding centered content"
                    scrollY={false}
                >
                    <img
                        src="/assets/icons/modals/close_white.svg"
                        alt=""
                        className="close-btn"
                        onClick={() => modal.current?.dismiss()}
                    />
                    {match({ biomarkerId: biomarkerId })
                        .with(
                            { biomarkerId: BiomarkerId.BloodPressure },
                            () => <BloodPressureForm onSubmit={onSubmit} />
                        )
                        .with({ biomarkerId: BiomarkerId.CO2Tolerance }, () => (
                            <Co2ToleranceForm onSubmit={onSubmit} />
                        ))
                        .otherwise(() => (
                            <BiomarkerForm
                                onSubmit={onSubmit}
                                biomarker={biomarker}
                                latestValues={latestRecordValues}
                            />
                        ))}
                </IonContent>
            </IonModal>
        </>
    );
};

type InterventionsControlProps = {
    plan: InterventionPlanModel;
    intervention: InterventionModel;
};

export const InterventionsControl = ({
    plan,
    intervention
}: InterventionsControlProps) => {
    const onDone = useCallback(() => {
        createInterventionActivity({
            interventionsPlanId: plan.id
        });

        forceSyncDb({
            taskKeys: [
                SyncTaskKey.SYNC_INTERVENTION_ACTIVITIES,
                SyncTaskKey.SYNC_INTERVENTION_NOTIFICATIONS
            ]
        });
    }, [plan.id]);

    if (intervention.category === InterventionCategory.Breathwork) {
        return (
            <BreathworkControl
                intervention={intervention}
                plan={plan}
                onDone={onDone}
            />
        );
    }

    if (intervention.recordBiomarkerId) {
        return (
            <WithRecordControl
                onDone={onDone}
                biomarkerId={intervention.recordBiomarkerId}
            />
        );
    }

    return <DefaultControl onDone={onDone} />;
};
