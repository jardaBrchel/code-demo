import { IonButton } from "@ionic/react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import FormDatepicker from "../../../../components/Form/FormDatepicker";
import FormInput from "../../../../components/Form/FormInput";
import { useLocale } from "../../../../db/db-hooks";
import { useBiomarkerById } from "../../../../features/biomarkers/biomarkers-db-hooks";
import { BiomarkerId } from "../../../../features/biomarkers/biomarkers-types";
import {
    decodeBloodPressureValue,
    encodeBloodPressureValue,
    getBiomarkerName
} from "../../../../features/biomarkers/biomarkers-utils";
import { hideKeyboardOnEnter } from "../../../../utils/keyboard";
import { BiomarkerFormValues } from "../../BiomarkerForm";
import "../../BiomarkerForm.scss";

type BloodPressureFormValues = BiomarkerFormValues & {
    value_systolic: number;
    value_diastolic: number;
};

type BloodPressureFormProps = {
    initialValues?: Partial<BiomarkerFormValues>;
    onSubmit: (data: BiomarkerFormValues) => void;
};

export const BloodPressureForm = ({
    onSubmit,
    initialValues
}: BloodPressureFormProps) => {
    const { data: biomarker } = useBiomarkerById(BiomarkerId.BloodPressure);

    const { systolic: initialSystolic, diastolic: initialDiastolic } =
        decodeBloodPressureValue(initialValues?.value || 0);

    const { register, handleSubmit, formState, control } =
        useForm<BloodPressureFormValues>({
            reValidateMode: "onBlur",
            defaultValues: {
                date:
                    initialValues?.date ||
                    new Date().toISOString().split("T")[0],
                value: initialValues?.value || undefined,
                valueOperator: initialValues?.valueOperator || undefined,
                unit:
                    initialValues?.unit ||
                    biomarker?.units.at(0)?.id ||
                    undefined,
                value_systolic: initialSystolic || undefined,
                value_diastolic: initialDiastolic || undefined
            }
        });

    const { errors } = formState;
    const [maxDate] = useState(new Date().toISOString().split("T")[0]); // Sets the max date to today
    const { t } = useTranslation();
    const { locale } = useLocale();

    return (
        <form
            className="aac-form"
            onSubmit={handleSubmit(
                ({ value_systolic, value_diastolic, ...formValues }) =>
                    onSubmit({
                        ...formValues,
                        value: encodeBloodPressureValue(
                            value_systolic,
                            value_diastolic
                        ),
                        unit:
                            formValues.unit ||
                            biomarker?.units.at(0)?.id ||
                            "mmHg"
                    })
            )}
            noValidate
        >
            {biomarker ? (
                <h1 className="headline-1">
                    {getBiomarkerName(biomarker, locale)}
                </h1>
            ) : null}
            <FormDatepicker
                field="date"
                label={t("addBiomarkerPage.dateOfRecord")}
                placeholder={t("addBiomarkerPage.selectADate")}
                isRequired
                errors={errors}
                max={maxDate}
                control={control}
            />
            <FormInput
                type="number"
                field="value_systolic"
                label={t("biomarkers.bloodPressure.systolic")}
                placeholder={
                    initialSystolic && typeof initialSystolic === "number"
                        ? t("addBiomarkerPage.lastValue") +
                          `: ${initialSystolic}`
                        : t("addBiomarkerPage.enterValue")
                }
                isRequired
                onKeyPress={(e: any) => {
                    hideKeyboardOnEnter(e);
                }}
                register={register}
                errors={errors}
                min={0}
                max={300}
            />
            <FormInput
                type="number"
                field="value_diastolic"
                label={t("biomarkers.bloodPressure.diastolic")}
                placeholder={
                    initialDiastolic && typeof initialDiastolic === "number"
                        ? t("addBiomarkerPage.lastValue") +
                          `: ${initialDiastolic}`
                        : t("addBiomarkerPage.enterValue")
                }
                isRequired
                onKeyPress={(e: any) => {
                    hideKeyboardOnEnter(e);
                }}
                register={register}
                errors={errors}
                min={0}
                max={200}
            />

            <IonButton className="button primary" type="submit">
                {t("general.save")}
            </IonButton>
        </form>
    );
};
