import { FieldErrors, UseFormRegister } from "react-hook-form";
import { useTranslation } from "react-i18next";
import FormInput from "../../components/Form/FormInput";
import { FormSelect } from "../../components/Form/FormSelect";
import { biomarkerValueOperators } from "../../features/biomarkers/biomarkers-utils";
import { hideKeyboardOnEnter } from "../../utils/keyboard";
import "./BiomarkerFormRecord.scss";

type Option = { value: string; label: string };

type BiomarkerFormRecordProps = {
    label: React.ReactNode;
    operatorField?: string;
    valueField: string;
    valueOptions?: Option[];
    unitField: string;
    unitsOptions: Option[];
    register: UseFormRegister<any>;
    errors: FieldErrors<any>;
};
export const BiomarkerFormRecord = ({
    label,
    operatorField,
    valueField,
    valueOptions,
    unitField,
    unitsOptions,
    register,
    errors
}: BiomarkerFormRecordProps) => {
    const { t } = useTranslation();

    return (
        <div className="biomarker-form-record">
            <div className="left-container">
                <div className="label">{label}</div>
                <div className="value">
                    {operatorField ? (
                        <FormSelect
                            field={operatorField}
                            label={t("general.valueOperator")}
                            isRequired
                            register={register}
                            errors={errors}
                            options={biomarkerValueOperators}
                            className="operator-select"
                            showCustomLabel={false}
                            showDefaultLabel={true}
                            dataTest="upload-form-operator-select"
                        />
                    ) : null}
                    {valueOptions ? (
                        <FormSelect
                            field={valueField}
                            label={t("general.value")}
                            isRequired
                            register={register}
                            errors={errors}
                            options={valueOptions}
                            className="value-select"
                            showCustomLabel={false}
                            showDefaultLabel={true}
                            dataTest="upload-form-value-select"
                        />
                    ) : (
                        <FormInput
                            type="number"
                            field={valueField}
                            placeholder={t("general.value")}
                            isRequired
                            onKeyPress={hideKeyboardOnEnter}
                            register={register}
                            errors={errors}
                            className="value-input"
                            dataTest="upload-form-value-input"
                        />
                    )}
                </div>
            </div>
            {unitsOptions.length > 0 ? (
                <div className="right-container">
                    <FormSelect
                        field={unitField}
                        label={t("general.unit")}
                        placeholder={t("general.unit")}
                        isRequired
                        register={register}
                        errors={errors}
                        options={unitsOptions}
                        className="unit-select"
                        showCustomLabel={false}
                        showDefaultLabel={true}
                        dataTest="upload-form-unit-select"
                    />
                </div>
            ) : null}
        </div>
    );
};
