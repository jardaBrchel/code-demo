import {
    IonButtons,
    IonContent,
    IonHeader,
    IonPage,
    IonToolbar,
    useIonRouter
} from "@ionic/react";
import { useMemo } from "react";
import { RouteComponentProps } from "react-router";
import { match } from "ts-pattern";
import BackButton from "../../components/BackButton/BackButton";
import {
    useBiomarkerById,
    useBiomarkerRecordById
} from "../../features/biomarkers/biomarkers-db-hooks";
import {
    createBiomarkerAgeRecord,
    updateBiomarkerRecord
} from "../../features/biomarkers/biomarkers-db-queries";
import {
    BiomarkerId,
    isBioAgeRelevantBiomarker
} from "../../features/biomarkers/biomarkers-types";
import { formatDateToYmd } from "../../utils/date";
import { getBiomarkerDetailLink } from "../../utils/links";
import { BiomarkerForm, BiomarkerFormValues } from "./BiomarkerForm";
import { BloodPressureForm } from "./components/BloodPressure/BloodPressureForm";
export function BiomarkerEditRecord({
    match: { params }
}: RouteComponentProps<{
    id: string;
    recordId: string;
}>) {
    const router = useIonRouter();

    const { data: biomarker } = useBiomarkerById(params.id);
    const { data: recordToEdit } = useBiomarkerRecordById(params.recordId);

    const onSubmit = async (formValues: BiomarkerFormValues) => {
        if (!recordToEdit) return;

        updateBiomarkerRecord({
            id: recordToEdit?.id as string,
            biomarkerId: recordToEdit.biomarkerId as string,
            unitId: formValues.unit as string,
            createdAt: formValues.date,
            value: formValues.value,
            valueOperator: formValues.valueOperator || "="
        });

        if (isBioAgeRelevantBiomarker(recordToEdit.biomarkerId)) {
            await createBiomarkerAgeRecord();
        }

        router.canGoBack()
            ? router.goBack()
            : router.push(
                  getBiomarkerDetailLink({ biomarkerId: params.id }),
                  "back"
              );
    };

    const initialValues = useMemo(
        (): Partial<BiomarkerFormValues> => ({
            ...recordToEdit,
            date: recordToEdit?.createdAt
                ? formatDateToYmd(new Date(recordToEdit?.createdAt))
                : undefined,
            value: recordToEdit?.value,
            unit: recordToEdit?.unitId
        }),
        [recordToEdit]
    );

    return (
        <IonPage className="edit-biomarker-page">
            <IonHeader>
                <IonToolbar>
                    <IonButtons slot="start">
                        <BackButton />
                    </IonButtons>
                </IonToolbar>
            </IonHeader>

            {biomarker && recordToEdit ? (
                <IonContent>
                    {match({ biomarkerId: biomarker.id })
                        .with(
                            { biomarkerId: BiomarkerId.BloodPressure },
                            () => (
                                <BloodPressureForm
                                    onSubmit={onSubmit}
                                    initialValues={initialValues}
                                />
                            )
                        )
                        .otherwise(() => (
                            <BiomarkerForm
                                onSubmit={onSubmit}
                                biomarker={biomarker}
                                initialValues={initialValues}
                            />
                        ))}
                </IonContent>
            ) : null}
        </IonPage>
    );
}
