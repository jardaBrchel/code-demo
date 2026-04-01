import React, { useEffect, useMemo, useState } from "react";
import { IonRange } from "@ionic/react";
import "./StressPicker.scss";
import { useTranslation } from "react-i18next";

type StressPickerProps = {
    onChange: (value: number) => void;
    value?: number;
};

const clampValue = (value: number) => {
    if (Number.isNaN(value)) {
        return 0;
    }
    return Math.min(5, Math.max(0, Math.round(value)));
};

const extractRangeValue = (
    value: number | { lower: number; upper: number } | null | undefined
) => {
    if (typeof value === "number") {
        return value;
    }
    if (value && typeof value === "object" && "lower" in value) {
        return value.lower;
    }
    return 0;
};

const StressPicker: React.FC<StressPickerProps> = ({ onChange, value }) => {
    const { t } = useTranslation();
    const [currentValue, setCurrentValue] = useState(() =>
        clampValue(value ?? 0)
    );

    useEffect(() => {
        if (typeof value === "number") {
            setCurrentValue(clampValue(value));
        }
    }, [value]);

    const emoji = useMemo(() => {
        const emojis = ["😌", "🙂", "😐", "😕", "😣", "😫"];
        return emojis[currentValue] ?? emojis[0];
    }, [currentValue]);

    const handleInput = (
        event: CustomEvent<{
            value: number | { lower: number; upper: number } | null;
        }>
    ) => {
        const nextValue = clampValue(extractRangeValue(event.detail?.value));
        setCurrentValue(nextValue);
    };

    const handleChange = (
        event: CustomEvent<{
            value: number | { lower: number; upper: number } | null;
        }>
    ) => {
        const nextValue = clampValue(extractRangeValue(event.detail?.value));
        setCurrentValue(nextValue);
        onChange(nextValue);
    };

    const rangeColor = useMemo(() => {
        if (currentValue <= 1) {
            return "green";
        }
        if (currentValue <= 3) {
            return "orange";
        }
        return "red";
    }, [currentValue]);

    return (
        <div className="stress-picker">
            <div className="stress-emoji" aria-live="polite">
                {emoji}
            </div>
            <span
                className={`section-headline stress-headline stress-headline--${rangeColor}`}
            >
                {t(`stressLevel.value.${currentValue}`)}
            </span>
            <IonRange
                className={`stress-range stress-range--${rangeColor}`}
                min={0}
                max={5}
                step={1}
                snaps
                value={currentValue}
                onIonInput={handleInput}
                onIonChange={handleChange}
            />
        </div>
    );
};

export default StressPicker;
