import {
    IonButtons,
    IonContent,
    IonHeader,
    IonPage,
    IonToolbar,
    useIonLoading,
    useIonRouter
} from "@ionic/react";
import { useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import { RouteComponentProps } from "react-router";
import { match } from "ts-pattern";
import BackButton from "../../components/BackButton/BackButton";
import { PremiumFeatureModalPage } from "../../components/Modals/PremiumFeatureModalPage";
import {
    canAddBiomarkerRecord,
    useCanAddBiomarkerRecord
} from "../../features/access-control/access-control-utils";
import { useBiomarkerById } from "../../features/biomarkers/biomarkers-db-hooks";
import {
    createBiomarkerAgeRecord,
    createBiomarkerRecord
} from "../../features/biomarkers/biomarkers-db-queries";
import { useLastBiomarkerRecord } from "../../features/biomarkers/biomarkers-hooks";
import {
    BiomarkerId,
    isBioAgeRelevantBiomarker
} from "../../features/biomarkers/biomarkers-types";
import { usePremiumModal } from "../../hooks/usePremiumModal";
import { getBiomarkerDetailLink } from "../../utils/links";
import {
    BiomarkerForm,
    BiomarkerFormValues
} from "../Biomarkers/BiomarkerForm";
import { BloodPressureForm } from "../Biomarkers/components/BloodPressure/BloodPressureForm";
import { Co2ToleranceForm } from "../Biomarkers/components/Co2ToleranceForm";
import "./AddDetail.scss";
import { forceSyncDb } from "../../db/db-sync/db-sync";
import { SyncTaskKey } from "../../db/db-sync/db-sync-types";

export function AddDetail({
    match: { params }
}: RouteComponentProps<{
    id: string;
}>) {
    const router = useIonRouter();
    const [presentLoading, dismissLoading] = useIonLoading();
    const [presentPremiumModal] = usePremiumModal();
    const { t } = useTranslation();

    const { data: biomarker } = useBiomarkerById(params.id);
    const { data: lastRecord } = useLastBiomarkerRecord(
        biomarker?.id || params.id
    );

    // prevents showing premium modal right after creating of a new record
    const isCreatingRef = useRef(false);

    const onSubmit = async (formValues: BiomarkerFormValues) => {
        if (!biomarker?.id) {
            return;
        }

        // probably unreachable but just in case
        if (!(await canAddBiomarkerRecord(biomarker.id))) {
            presentPremiumModal();
            return;
        }

        isCreatingRef.current = true;

        presentLoading({
            message: t("addBiomarkerPage.savingRecord") + "...",
            cssClass: "aac-loading"
        });

        await createBiomarkerRecord({
            biomarkerId: biomarker.id,
            unitId: formValues.unit || "-",
            createdAt: formValues.date,
            value: formValues.value,
            valueOperator: formValues.valueOperator || "="
        });

        if (isBioAgeRelevantBiomarker(biomarker.id)) {
            await createBiomarkerAgeRecord();
        }

        forceSyncDb({
            taskKeys: [SyncTaskKey.SYNC_BIOMARKER_RECORDS]
        });

        setTimeout(() => {
            dismissLoading();

            router.push(
                getBiomarkerDetailLink({ biomarkerId: params.id }),
                "back"
            );
        }, 500);
    };

    const latestRecordValues = useMemo(
        (): Partial<BiomarkerFormValues> => ({
            unit: lastRecord?.unitId,
            value: lastRecord?.value,
            valueOperator: lastRecord?.valueOperator
        }),
        [lastRecord]
    );

    const isAllowedToAddRecord = useCanAddBiomarkerRecord(
        biomarker?.id || params.id
    );

    if (!isAllowedToAddRecord && !isCreatingRef.current) {
        return (
            <PremiumFeatureModalPage
                isClosable={false}
                dismiss={() => {
                    router.push("/purchase-premium");
                }}
            />
        );
    }

    return (
        <IonPage className="add-detail-page">
            <IonHeader>
                <IonToolbar>
                    <IonButtons slot="start">
                        <BackButton />
                    </IonButtons>
                </IonToolbar>
            </IonHeader>

            {biomarker ? (
                <IonContent>
                    {match({ biomarkerId: biomarker.id })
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
            ) : null}
        </IonPage>
    );
}
