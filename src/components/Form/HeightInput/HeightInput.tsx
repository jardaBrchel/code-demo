import { IonInput } from "@ionic/react";
import React, { useEffect, useState } from "react";
import {
    Control,
    Controller,
    FieldErrors,
    UseFormSetValue
} from "react-hook-form";
import styles from "./HeightInput.module.scss";

import { get } from "lodash";
import { useTranslation } from "react-i18next";
import { HeightUnitEnum, WeightUnitEnum } from "../../../db/db-schemas";

type HeightInputProps = {
    isImperial: boolean;
    errors: FieldErrors<any>;
    control: Control<any>;
    dataTest?: string;
    setValue: UseFormSetValue<{
        weightUnits: WeightUnitEnum;
        heightUnits: HeightUnitEnum;
        weight: number | undefined;
        height: number | undefined;
    }>; // Updated setValue type
};

const heightToCm = (feet: number, inches: number): number => {
    const feetToCm = feet * 30.48;
    const inchesToCm = inches * 2.54;
    return feetToCm + inchesToCm;
};

const FIELD_ID = "height";

export const HeightInput: React.FC<HeightInputProps> = ({
    isImperial,
    errors,
    control,
    setValue,
    dataTest
}) => {
    const [imperialHeight, setImperialHeight] = useState<{
        feet: number | "";
        inches: number | "";
    }>({ feet: "", inches: "" });
    const [metricHeight, setMetricHeight] = useState<number | "">("");
    const error = get(errors, FIELD_ID);
    const { t } = useTranslation();

    useEffect(() => {
        setImperialHeight({ feet: "", inches: "" });
        setMetricHeight("");

        setValue(FIELD_ID, undefined);
    }, [isImperial, setValue]);

    const handleMetricChange = (event: CustomEvent, field: any) => {
        const value = event.detail.value;
        if (!value || isNaN(Number(value))) {
            setMetricHeight("");
            field.onChange(0);
            return;
        }
        const height = Number(value);
        setMetricHeight(height);
        field.onChange(height);
    };

    const handleFeetChange = (event: CustomEvent, field: any) => {
        let value = event.detail.value;
        if (value === "") {
            setImperialHeight((prev) => ({ ...prev, feet: "" }));
            field.onChange(0);
            return;
        }
        value = Number(value);
        if (isNaN(value) || !Number.isInteger(value)) {
            setImperialHeight((prev) => ({ ...prev, feet: 0 }));
            field.onChange(0);
            return;
        }
        value = Math.max(4, Math.min(8, value));
        setImperialHeight((prev) => {
            const newHeight = { ...prev, feet: value };
            field.onChange(heightToCm(newHeight.feet, newHeight.inches || 0));
            return newHeight;
        });
    };

    const handleInchesChange = (event: CustomEvent, field: any) => {
        let value = event.detail.value;
        if (value === "") {
            setImperialHeight((prev) => ({ ...prev, inches: "" }));
            field.onChange(0);
            return;
        }
        value = Number(value);
        if (isNaN(value) || !Number.isInteger(value)) {
            setImperialHeight((prev) => ({ ...prev, inches: 0 }));
            field.onChange(0);
            return;
        }
        value = Math.max(0, Math.min(11, value));
        setImperialHeight((prev) => {
            const newHeight = { ...prev, inches: value };
            field.onChange(heightToCm(newHeight.feet || 0, newHeight.inches));
            return newHeight;
        });
    };

    return (
        <section className="form-input">
            <Controller
                data-test={dataTest}
                name={FIELD_ID}
                control={control}
                rules={{ required: t("general.requiredField") }}
                render={({ field }) => (
                    <div className={styles.heightInputContainer}>
                        {isImperial ? (
                            <div className={styles.imperialInputs}>
                                <IonInput
                                    type="number"
                                    placeholder={t("general.feet")}
                                    value={imperialHeight.feet}
                                    onIonInput={(event) =>
                                        handleFeetChange(event, field)
                                    }
                                    className={styles.input}
                                />
                                <IonInput
                                    data-test={dataTest}
                                    type="number"
                                    placeholder={t("general.inches")}
                                    value={imperialHeight.inches}
                                    onIonInput={(event) =>
                                        handleInchesChange(event, field)
                                    }
                                    className={styles.input}
                                />
                            </div>
                        ) : (
                            <IonInput
                                data-test={dataTest}
                                type="number"
                                placeholder={t("profilePage.enterHeight")}
                                value={metricHeight}
                                onIonInput={(event) =>
                                    handleMetricChange(event, field)
                                }
                                className={styles.input}
                            />
                        )}
                    </div>
                )}
            />

            {error && (
                <span className="validation-error">
                    {error.message?.toString()}
                </span>
            )}
        </section>
    );
};
