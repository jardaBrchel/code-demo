import { IonIcon, IonRadio, IonRadioGroup, useIonAlert } from "@ionic/react";
import { helpCircleOutline } from "ionicons/icons";
import { get } from "lodash";
import { ReactNode } from "react";
import { Control, Controller, FieldErrors } from "react-hook-form";
import { useTranslation } from "react-i18next";

type Props = {
    field: string;
    label: ReactNode;
    hint?: string;
    isRequired?: boolean;
    control: Control<any>;
    errors: FieldErrors<any>;
    options: FormRadioOption[];
    defaultValue?: string;
};

export type FormRadioOption = {
    value: string;
    label: string;
};

export function FormRadio({
    label,
    hint,
    field,
    control,
    isRequired,
    errors,
    options = []
}: Props) {
    const { t } = useTranslation();
    const error = get(errors, field);

    const [presentHint] = useIonAlert();

    return (
        <section className="form-input">
            {label ? (
                <span className="label">
                    {label}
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
                        : undefined,
                    validate: isRequired
                        ? (value) => {
                              if (!options.some((o) => o.value === value)) {
                                  return t("general.requiredField");
                              }
                              return true;
                          }
                        : undefined
                }}
                render={({ field: { onChange, value } }) => (
                    <IonRadioGroup value={value} onIonChange={onChange}>
                        {options.map((option) => (
                            <IonRadio key={option.value} value={option.value}>
                                {option.label}
                            </IonRadio>
                        ))}
                    </IonRadioGroup>
                )}
            />
            {error && (
                <span className="validation-error">
                    {error.message?.toString()}
                </span>
            )}
        </section>
    );
}
