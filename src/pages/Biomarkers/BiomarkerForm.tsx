import { IonButton } from "@ionic/react";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import FormDatepicker from "../../components/Form/FormDatepicker";
import { FormSelectOption } from "../../components/Form/FormSelect";
import { useLocale } from "../../db/db-hooks";
import {
    BiomarkerModel,
    BiomarkerRecordModel
} from "../../features/biomarkers/biomarkers-db-schemas";
import {
    formatBiomarkerRecordUnit,
    formatBiomarkerRecordValue,
    getBiomarkerName,
    getBiomarkerValueOptionsFactory,
    hasBiomarkerValueOperatorOptions
} from "../../features/biomarkers/biomarkers-utils";
import "./BiomarkerForm.scss";
import { BiomarkerFormRecord } from "./BiomarkerFormRecord";

const LatestValues = ({
    biomarker,
    values
}: {
    biomarker: BiomarkerModel;
    values: Partial<BiomarkerFormValues>;
}) => {
    const { t } = useTranslation();

    const lastValue = values?.value;
    const lastValueOperator = values?.valueOperator;
    const lastUnit = values?.unit;

    if (!lastValue) {
        return null;
    }

    return (
        <div className="latest-values">
            <div className="helper-text">
                {t("addBiomarkerPage.lastValue")}:{" "}
                {formatBiomarkerRecordValue({
                    biomarkerId: biomarker.id,
                    value: lastValue,
                    valueOperator: lastValueOperator
                })}{" "}
                {lastUnit ? formatBiomarkerRecordUnit(lastUnit) : ""}
            </div>
        </div>
    );
};
export type BiomarkerFormValues = {
    date: BiomarkerRecordModel["createdAt"];
    value: BiomarkerRecordModel["value"];
    valueOperator: BiomarkerRecordModel["valueOperator"];
    unit: BiomarkerRecordModel["unitId"];
};

type BiomarkerFormProps = {
    biomarker?: BiomarkerModel;
    latestValues?: Partial<BiomarkerFormValues>;
    initialValues?: Partial<BiomarkerFormValues>;
    onSubmit: (data: BiomarkerFormValues) => void;
};

export function BiomarkerForm({
    biomarker,
    latestValues,
    initialValues,
    onSubmit
}: BiomarkerFormProps) {
    const unitsOptions: FormSelectOption[] = useMemo(() => {
        return (
            biomarker?.units.map((unit) => ({
                value: unit.id,
                label: unit.name
            })) ?? []
        );
    }, [biomarker]);

    const { register, handleSubmit, formState, setValue, control } =
        useForm<BiomarkerFormValues>({
            reValidateMode: "onBlur",
            defaultValues: {
                date:
                    initialValues?.date ||
                    new Date().toISOString().split("T")[0],
                value: initialValues?.value ?? undefined,
                valueOperator: initialValues?.valueOperator || "=",
                unit: initialValues?.unit || unitsOptions[0]?.value || "-"
            }
        });

    const { errors } = formState;
    const [maxDate] = useState(new Date().toISOString().split("T")[0]); // Sets the max date to today
    const { t } = useTranslation();
    const { locale } = useLocale();

    useEffect(() => {
        if (!setValue) {
            return;
        }

        if (unitsOptions?.length === 1) {
            // Set the only available unit
            setValue("unit", unitsOptions[0].value);
            return;
        }
        if (latestValues) {
            setValue("unit", latestValues.unit as string);
        }
    }, [unitsOptions, setValue, latestValues]);

    if (!biomarker) {
        return null;
    }

    const getValueOptions = getBiomarkerValueOptionsFactory(t);
    const hasOperatorOptions = hasBiomarkerValueOperatorOptions(biomarker.id);

    return (
        <form
            className="aac-form biomarker-form"
            onSubmit={handleSubmit(onSubmit)}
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

            <BiomarkerFormRecord
                label={t("general.record")}
                operatorField={hasOperatorOptions ? "valueOperator" : undefined}
                valueField="value"
                valueOptions={getValueOptions(biomarker.id)}
                unitField="unit"
                unitsOptions={unitsOptions}
                register={register}
                errors={errors}
            />

            {latestValues ? (
                <LatestValues biomarker={biomarker} values={latestValues} />
            ) : null}

            <IonButton className="button primary" type="submit">
                {t("general.save")}
            </IonButton>
        </form>
    );
}
