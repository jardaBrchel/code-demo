import {
    IonButton,
    IonIcon,
    IonItem,
    IonItemOption,
    IonItemOptions,
    IonItemSliding,
    IonList,
    useIonAlert,
    useIonLoading,
    useIonPicker
} from "@ionic/react";
import { alertCircleOutline, trash } from "ionicons/icons";
import { ReactNode, useMemo, useState } from "react";
import {
    FormProvider,
    useFieldArray,
    useForm,
    useFormContext
} from "react-hook-form";
import { useTranslation } from "react-i18next";
import FormDatepicker from "../../components/Form/FormDatepicker";
import { useLocale } from "../../db/db-hooks";
import { DetectedRecord } from "../../features/biomarkers/biomarkers-api";
import {
    useAllBiomarkers,
    useBiomarkerById
} from "../../features/biomarkers/biomarkers-db-hooks";
import {
    createBiomarkerAgeRecord,
    createBiomarkerRecord
} from "../../features/biomarkers/biomarkers-db-queries";
import { BiomarkerModel } from "../../features/biomarkers/biomarkers-db-schemas";
import { isBioAgeRelevantBiomarker } from "../../features/biomarkers/biomarkers-types";
import {
    BLOOD_WORK_CATEGORIES,
    getBiomarkerName
} from "../../features/biomarkers/biomarkers-utils";
import { BiomarkerFormRecord } from "../Biomarkers/BiomarkerFormRecord";
import { UploadCertaintyBanner } from "./UploadCertaintyBanner";
import "./UploadForm.scss";
import { isUncertainRecord } from "./utils";
import { forceSyncDb } from "../../db/db-sync/db-sync";
import { SyncTaskKey } from "../../db/db-sync/db-sync-types";

type BiomarkerFieldProps = {
    index: number;
    field: DetectedRecord;
};

function BiomarkerField({ index, field }: BiomarkerFieldProps) {
    const form = useFormContext();
    const { locale } = useLocale();
    const { data: biomarker } = useBiomarkerById(field.id);

    const label: ReactNode[] = [
        biomarker ? getBiomarkerName(biomarker, locale) : field.name
    ];

    if (isUncertainRecord(field)) {
        label.push(
            <IonIcon
                key="uncertain-icon"
                icon={alertCircleOutline}
                className="warning-icon"
            />
        );
    }

    return (
        <>
            <BiomarkerFormRecord
                label={label}
                operatorField={`records.${index}.value.operator`}
                valueField={`records.${index}.value.level`}
                unitField={`records.${index}.unit`}
                unitsOptions={
                    biomarker?.units.map((unit) => ({
                        value: unit.id,
                        label: unit.name
                    })) ?? []
                }
                register={form.register}
                errors={form.formState.errors}
            />
            <input type="hidden" {...form.register(`records.${index}.id`)} />
        </>
    );
}

function BiomarkersList({ inOnboarding }: { inOnboarding?: boolean }) {
    const [presentAddNewPicker] = useIonPicker();
    const { locale } = useLocale();
    const { data: biomarkers = [] } = useAllBiomarkers();

    const { t } = useTranslation();
    const form = useFormContext<UploadFormValues>();

    const { fields, append, remove } = useFieldArray({
        control: form.control, // control props comes from useForm (optional: if you are using FormContext)
        name: "records", // unique name for your Field Array
        keyName: "key",
        shouldUnregister: false // to keep the values when the form is unmounted
    });

    const missingBiomarkers = useMemo(() => {
        const canBeAdded = (biomarker: BiomarkerModel) => {
            if (!BLOOD_WORK_CATEGORIES.includes(biomarker.category)) {
                return false;
            }

            return true;
        };

        return biomarkers.filter(
            (biomarker) =>
                canBeAdded(biomarker) &&
                !fields.some(
                    (field) => "id" in field && field.id === biomarker.id
                )
        );
    }, [fields, biomarkers]);

    const onAdd = () => {
        presentAddNewPicker({
            columns: [
                {
                    name: "pickedRecord",
                    options: missingBiomarkers
                        .map((biomarker) => ({
                            text: getBiomarkerName(biomarker, locale),
                            value: biomarker.id
                        }))
                        .sort((a, b) => a.text.localeCompare(b.text))
                }
            ],
            buttons: [
                {
                    text: t("general.cancel"),
                    role: "cancel"
                },
                {
                    text: t("general.add"),
                    handler: ({ pickedRecord }) => {
                        const pickedBiomarker = biomarkers.find(
                            (biomarker) => biomarker.id === pickedRecord.value
                        );
                        if (pickedBiomarker) {
                            append({
                                id: pickedBiomarker.id,
                                unit: pickedBiomarker.units[0].id,
                                value: { level: 0, operator: "=" }
                            });
                        }
                    }
                }
            ]
        });
    };

    return (
        <IonList
            lines="none"
            className={`biomarker-list ${inOnboarding ? "spacing-bottom" : ""}`}
        >
            {fields.map((field, index) => (
                <IonItemSliding key={field.id}>
                    <IonItem>
                        <div className="biomarker-row">
                            <BiomarkerField field={field} index={index} />
                        </div>
                    </IonItem>
                    <IonItemOptions side="end">
                        <IonItemOption
                            color="transparent"
                            onClick={() => remove(index)}
                        >
                            <IonIcon slot="icon-only" icon={trash}></IonIcon>
                        </IonItemOption>
                    </IonItemOptions>
                </IonItemSliding>
            ))}

            {missingBiomarkers.length > 0 ? (
                <IonButton
                    className="button outlined"
                    onClick={onAdd}
                    data-test="upload-form-add-more-button"
                >
                    {t("uploadPage.formAddMore")}
                </IonButton>
            ) : null}
        </IonList>
    );
}

type UploadFormValues = { records: DetectedRecord[]; date: string };
type UploadFormProps = {
    onSuccess?: () => void;
    initialValues?: Partial<UploadFormValues>;
    inOnboarding?: boolean;
};

export const UploadForm = ({
    initialValues,
    onSuccess,
    inOnboarding
}: UploadFormProps) => {
    const form = useForm<UploadFormValues>({
        reValidateMode: "onBlur",
        defaultValues: initialValues
    });

    const { t } = useTranslation();

    const [presentLoading, dismissLoading] = useIonLoading();
    const [presentAlert] = useIonAlert();

    const [isSubmitDisabled, setSubmitDisabled] = useState(false);

    const onSubmit = async (formValues: UploadFormValues) => {
        setSubmitDisabled(true);

        presentLoading({
            message: t("uploadPage.formLoading"),
            cssClass: "aac-loading"
        });

        if (!formValues.records.length) {
            return;
        }

        formValues.records.forEach((record) => {
            createBiomarkerRecord({
                biomarkerId: record.id,
                unitId: record.unit,
                createdAt: formValues.date,
                value: record.value.level,
                valueOperator: record.value.operator
            });
        });

        if (
            formValues.records.some((record) =>
                isBioAgeRelevantBiomarker(record.id)
            )
        ) {
            await createBiomarkerAgeRecord();
        }

        forceSyncDb({
            taskKeys: [SyncTaskKey.SYNC_BIOMARKER_RECORDS]
        });

        setTimeout(() => {
            dismissLoading();

            presentAlert({
                header: t("general.congratulations"),
                message: t("uploadPage.formSuccess"),
                buttons: [t("general.ok")],
                cssClass: "aac-alert",
                htmlAttributes: {
                    "data-test": "alert-upload-success"
                },
                onDidDismiss: () => {
                    onSuccess?.();
                }
            });
        }, 1000);
    };

    return (
        <FormProvider {...form}>
            <form
                className="aac-form upload-form"
                onSubmit={form.handleSubmit(onSubmit)}
                noValidate
            >
                <UploadCertaintyBanner records={initialValues?.records} />

                <FormDatepicker
                    field="date"
                    label={t("uploadPage.dateOfRecord")}
                    placeholder={t("uploadPage.selectADate")}
                    isRequired
                    errors={form.formState.errors}
                    control={form.control}
                    dataTest="upload-form-datepicker"
                />

                <BiomarkersList inOnboarding={inOnboarding} />

                <IonButton
                    disabled={isSubmitDisabled}
                    className={`button primary ${inOnboarding ? "in-onboarding" : ""}`}
                    type="submit"
                    data-test="upload-form-submit-button"
                >
                    {t("general.save")}
                </IonButton>
            </form>
        </FormProvider>
    );
};
