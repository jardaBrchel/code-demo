import { IonSelect, IonSelectOption } from "@ionic/react";
import { chevronDown } from "ionicons/icons";
import { get } from "lodash";
import { ReactNode } from "react";
import { FieldErrors, UseFormRegister } from "react-hook-form";
import { useTranslation } from "react-i18next";

type Props = {
    field: string;
    label?: ReactNode;
    placeholder?: string;
    isRequired?: boolean;
    register: UseFormRegister<any>;
    errors: FieldErrors<any>;
    options: FormSelectOption[];
    defaultValue?: string;
    onChange?: (value: string) => void;
    className?: string;
    showCustomLabel?: boolean;
    showDefaultLabel?: boolean;
    dataTest?: string;
};

export type FormSelectOption = {
    value: string;
    label: string;
};

export function FormSelect({
    placeholder,
    label,
    field,
    register,
    isRequired,
    errors,
    options = [],
    onChange,
    className,
    showCustomLabel = true,
    showDefaultLabel = false,
    dataTest
}: Props) {
    const { t } = useTranslation();
    const error = get(errors, field);

    return (
        <section className={`form-input ${className}`}>
            {label && showCustomLabel ? (
                <span className="label">{label}</span>
            ) : null}
            <IonSelect
                label={
                    typeof label === "string" && showDefaultLabel
                        ? label
                        : undefined
                }
                data-test={dataTest}
                toggleIcon={chevronDown}
                placeholder={placeholder}
                onIonChange={(e) => onChange?.(e.detail.value)}
                {...register(field, {
                    required: isRequired
                        ? t("general.requiredField")
                        : undefined,
                    validate: isRequired
                        ? (value) => {
                              if (!options.some((o) => o.value === value)) {
                                  return t("general.requiredField");
                              }

                              return true;
                          }
                        : undefined
                })}
                okText={t("general.ok")}
                cancelText={t("general.cancel")}
            >
                {options.map((option) => (
                    <IonSelectOption
                        key={option.value}
                        value={option.value}
                        data-test="form-select-option"
                    >
                        {option.label}
                    </IonSelectOption>
                ))}
            </IonSelect>
            {error && (
                <span className="validation-error">
                    {error.message?.toString()}
                </span>
            )}
        </section>
    );
}
