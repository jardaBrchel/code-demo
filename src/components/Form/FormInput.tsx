import { IonIcon, IonInput, IonTextarea, useIonAlert } from "@ionic/react";
import { helpCircleOutline } from "ionicons/icons";
import { get } from "lodash";
import { ReactNode } from "react";
import { FieldErrors, UseFormRegister } from "react-hook-form";
import { useTranslation } from "react-i18next";

type FormInputProps = {
    field: string;
    label?: ReactNode;
    hint?: string;
    type: "text" | "date" | "number" | "textarea" | "email" | "password";
    placeholder?: string;
    isRequired?: boolean;
    register: ReturnType<UseFormRegister<any>> | ((...args: any[]) => void); // Allow register with options
    errors: FieldErrors<any>;
    onIonInput?: (event: CustomEvent) => void;
    onIonChange?: (event: CustomEvent) => void;
    onKeyPress?: (event: any) => void;
    max?: string | number;
    min?: string | number;
    minLength?: number;
    maxLength?: number;
    className?: string;
    dataTest?: string;
};

function FormInput({
    placeholder,
    label,
    hint,
    field,
    type,
    register,
    isRequired,
    errors,
    onIonInput,
    onIonChange,
    onKeyPress,
    max,
    min,
    minLength,
    maxLength,
    className,
    dataTest
}: FormInputProps) {
    const { t } = useTranslation();
    const error = get(errors, field);

    const [presentHint] = useIonAlert();

    return (
        <section className={`form-input ${className}`}>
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
            {type !== "textarea" && (
                <IonInput
                    data-test={dataTest}
                    className={type === "date" ? "date-input" : ""}
                    mode="ios"
                    type={type}
                    onIonInput={onIonInput}
                    onIonChange={onIonChange}
                    placeholder={placeholder}
                    onKeyPress={onKeyPress}
                    max={max || undefined}
                    min={min || undefined}
                    {...(typeof register === "function"
                        ? register(field, {
                              required: isRequired
                                  ? t("general.requiredField")
                                  : undefined,
                              minLength:
                                  minLength !== undefined
                                      ? {
                                            value: Number(minLength),
                                            message: t(
                                                "general.minLengthError",
                                                {
                                                    min: minLength
                                                }
                                            )
                                        }
                                      : undefined,
                              maxLength:
                                  maxLength !== undefined
                                      ? {
                                            value: Number(maxLength),
                                            message: t(
                                                "general.maxLengthError",
                                                {
                                                    maxLength
                                                }
                                            )
                                        }
                                      : undefined,
                              min:
                                  min !== undefined
                                      ? {
                                            value: Number(min),
                                            message: t("general.minError", {
                                                min
                                            })
                                        }
                                      : undefined,
                              max:
                                  max !== undefined
                                      ? {
                                            value: Number(max),
                                            message: t("general.maxError", {
                                                max
                                            })
                                        }
                                      : undefined,
                              pattern:
                                  type === "email"
                                      ? {
                                            value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                            message: t("general.invalidEmail")
                                        }
                                      : undefined
                          })
                        : register)}
                ></IonInput>
            )}
            {type === "textarea" && (
                <IonTextarea
                    data-test={dataTest}
                    mode="ios"
                    onIonInput={onIonInput}
                    placeholder={placeholder}
                    onKeyPress={onKeyPress}
                    rows={3}
                    {...(typeof register === "function"
                        ? register(field, {
                              required: isRequired
                                  ? t("general.requiredField")
                                  : undefined,
                              minLength:
                                  minLength !== undefined
                                      ? {
                                            value: Number(minLength),
                                            message: t(
                                                "general.minLengthError",
                                                {
                                                    min: minLength
                                                }
                                            )
                                        }
                                      : undefined,
                              maxLength:
                                  maxLength !== undefined
                                      ? {
                                            value: Number(maxLength),
                                            message: t(
                                                "general.maxLengthError",
                                                {
                                                    maxLength
                                                }
                                            )
                                        }
                                      : undefined
                          })
                        : register)}
                ></IonTextarea>
            )}

            {error && (
                <span className="validation-error">
                    {error.message?.toString()}
                </span>
            )}
        </section>
    );
}

export default FormInput;
