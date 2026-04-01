import React from "react";
import { useTranslation } from "react-i18next";
import styles from "./Bmi.module.scss";

type BmiProps = {
    height?: number;
    weight?: number;
    weightUnits?: "kg" | "lbs";
};

export const calculateBmi = (
    height?: number,
    weight?: number,
    weightUnits?: "kg" | "lbs"
): number | undefined => {
    if (!height || !weight || !weightUnits) return undefined;
    if (weightUnits === "lbs") {
        weight = weight * 0.453592;
    }
    const heightInMeters = height / 100;
    return weight / (heightInMeters * heightInMeters);
};

const BMI_RANGES = {
    MIN: 10,
    UNDERWEIGHT: 18.5,
    NORMAL: 25,
    OVERWEIGHT: 30,
    MAX: 40
};

export const Bmi: React.FC<BmiProps> = ({ height, weight, weightUnits }) => {
    const { t } = useTranslation();

    const bmi = calculateBmi(height, weight, weightUnits);

    const getBmiColor = (bmi: number): string => {
        if (bmi < BMI_RANGES.UNDERWEIGHT) return styles.underweight;
        if (bmi >= BMI_RANGES.UNDERWEIGHT && bmi < BMI_RANGES.NORMAL)
            return styles.normal;
        if (bmi >= BMI_RANGES.NORMAL && bmi < BMI_RANGES.OVERWEIGHT)
            return styles.overweight;
        return styles.obese;
    };

    const getArrowPosition = (bmi: number): number => {
        if (bmi < BMI_RANGES.MIN) return 0;
        if (bmi > BMI_RANGES.MAX) return 100;
        return (
            ((bmi - BMI_RANGES.MIN) / (BMI_RANGES.MAX - BMI_RANGES.MIN)) * 100
        );
    };

    const getArrowClass = (bmi: number): string => {
        if (bmi < BMI_RANGES.UNDERWEIGHT) return styles.underweightArrow;
        if (bmi >= BMI_RANGES.UNDERWEIGHT && bmi < BMI_RANGES.NORMAL)
            return styles.normalArrow;
        if (bmi >= BMI_RANGES.NORMAL && bmi < BMI_RANGES.OVERWEIGHT)
            return styles.overweightArrow;
        return styles.obeseArrow;
    };

    const arrowPosition = bmi !== undefined ? getArrowPosition(bmi) : 0;
    const bmiColor = bmi !== undefined ? getBmiColor(bmi) : undefined;

    const getBmiStateClass = (bmi: number) => {
        if (bmi < BMI_RANGES.UNDERWEIGHT) return styles.bmiStateUnderweight;
        if (bmi >= BMI_RANGES.UNDERWEIGHT && bmi < BMI_RANGES.NORMAL)
            return styles.bmiStateNormal;
        if (bmi >= BMI_RANGES.NORMAL && bmi < BMI_RANGES.OVERWEIGHT)
            return styles.bmiStateOverweight;
        return styles.bmiStateObese;
    };

    const isValidHeight = (height?: number): boolean => {
        return height !== undefined && height > 100;
    };

    const isValidBmi = bmi !== undefined && isValidHeight(height);

    return (
        <div className={styles.bmiContainer}>
            <div className={styles.topRow}>
                <div className={styles.bmiValue}>
                    <span className={styles.yourBmiLabel}>
                        {t("authPage.bmi.yourBmi")}
                    </span>
                    <span className={styles.yourBmiValue}>
                        {isValidBmi ? bmi.toFixed(1) : "?"}
                    </span>
                </div>
                {isValidBmi && (
                    <span
                        className={`${styles.yourBmiState} ${getBmiStateClass(bmi)}`}
                    >
                        {bmi < BMI_RANGES.UNDERWEIGHT
                            ? t("authPage.bmi.underweight")
                            : bmi < BMI_RANGES.NORMAL
                              ? t("authPage.bmi.normal")
                              : bmi < BMI_RANGES.OVERWEIGHT
                                ? t("authPage.bmi.overweight")
                                : t("authPage.bmi.obese")}
                    </span>
                )}
            </div>

            <div className={styles.bmiBarContainer}>
                <div className={styles.bmiBar}>
                    <div className={styles.underweight}></div>
                    <div className={styles.normal}></div>
                    <div className={styles.overweight}></div>
                    <div className={styles.obese}></div>
                </div>
                {isValidBmi && (
                    <div
                        className={`${styles.bmiArrow} ${getArrowClass(bmi)}`}
                        style={{ left: `${arrowPosition}%`, color: bmiColor }}
                    >
                        ▼
                    </div>
                )}
            </div>
            <div className={styles.bmiLabels}>
                <span style={{ left: "0%" }}>{BMI_RANGES.MIN}</span>
                <span style={{ left: "28%" }}>{BMI_RANGES.UNDERWEIGHT}</span>
                <span style={{ left: "50%" }}>{BMI_RANGES.NORMAL}</span>
                <span style={{ left: "66%" }}>{BMI_RANGES.OVERWEIGHT}</span>
                <span style={{ left: "100%" }}>{BMI_RANGES.MAX}</span>
            </div>
        </div>
    );
};
