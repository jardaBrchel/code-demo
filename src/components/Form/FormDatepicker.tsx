import { IonIcon, IonInput, useIonAlert } from "@ionic/react";
import { helpCircleOutline } from "ionicons/icons";
import { get } from "lodash";
import { useState } from "react";
import { Control, Controller, FieldErrors } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useLocale } from "../../db/db-hooks";
import { formatDateToDmy } from "../../utils/date";
import DatePickerModal from "../Modals/DatePickerModal";

type FormDatepickerProps = {
    field: string;
    label?: string;
    hint?: string;
    placeholder?: string;
    isRequired?: boolean;
    errors: FieldErrors<any>;
    onIonInput?: (event: CustomEvent) => void;
    onKeyPress?: (event: any) => void;
    max?: string | number;
    min?: string | number;
    control: Control<any>;
    initialDate?: string;
    dataTest?: string;
};

function FormDatepicker({
    placeholder,
    label,
    hint,
    field,
    control,
    isRequired,
    errors,
    onIonInput,
    onKeyPress,
    max,
    min,
    initialDate,
    dataTest
}: FormDatepickerProps) {
    const { t } = useTranslation();
    const error = get(errors, field);
    const [isDateOpened, setIsDateOpened] = useState(false);
    const { locale } = useLocale();

    const [presentHint] = useIonAlert();

    const handleDateChange = (date: string, field: any) => {
        field.onChange(date.split("T")[0]);
    };

    const handleInputClick = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDateOpened(true);
    };

    return (
        <section className="form-input">
            {label ? (
                <span className="label">
                    {label}{" "}
                    {hint ? (
                        <IonIcon
                            className="label-hint"
                            onClick={() => {
                                presentHint(hint);
                            }}
                            icon={helpCircleOutline}
                        />
                    ) : null}
                </span>
            ) : null}

            <Controller
                name={field}
                control={control}
                rules={{
                    required: isRequired
                        ? t("general.requiredField")
                        : undefined
                }}
                render={({ field }) => (
                    <div className="date-picker-container">
                        <div
                            className="input-overlay"
                            onClick={handleInputClick}
                        ></div>
                        <IonInput
                            data-test={dataTest}
                            mode="ios"
                            type="text"
                            onIonInput={onIonInput}
                            placeholder={placeholder}
                            onKeyPress={onKeyPress}
                            max={max || undefined}
                            min={min || undefined}
                            value={
                                field.value
                                    ? formatDateToDmy(
                                          new Date(field.value),
                                          locale
                                      )
                                    : ""
                            }
                        ></IonInput>
                        {error && (
                            <span className="validation-error">
                                {error.message?.toString()}
                            </span>
                        )}
                        {isDateOpened && (
                            <DatePickerModal
                                onSaved={(date) => {
                                    handleDateChange(date, field);
                                    setIsDateOpened(false);
                                }}
                                isOpen={isDateOpened}
                                onClosed={() => setIsDateOpened(false)}
                                initialDate={
                                    initialDate || field.value || undefined
                                }
                                title={label}
                                max={String(max)}
                                min={String(min)}
                            />
                        )}
                    </div>
                )}
            />
        </section>
    );
}

export default FormDatepicker;
