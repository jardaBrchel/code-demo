import React from "react";
import { useTranslation } from "react-i18next";
import "./DurabilityCircle.scss";

export type DurabilityCircleVariant = "good" | "medium" | "bad" | "neutral";

type DurabilityCircleProps = {
    value: number | null;
    variant: DurabilityCircleVariant;
    isLoading?: boolean;
};

const DurabilityCircle: React.FC<DurabilityCircleProps> = ({
    value,
    variant,
    isLoading = false
}) => {
    const { t } = useTranslation();
    const gradientId = `durability-circle-gradient-${variant}`;

    const displayValue = isLoading
        ? null
        : value === null
          ? t("durability.valueUnknown")
          : value;

    return (
        <div
            className={`durability-circle durability-circle--${variant}${isLoading ? " durability-circle--loading" : ""}`}
            aria-hidden
        >
            <svg
                className="durability-circle__svg"
                viewBox="0 0 94 94"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                <defs>
                    <linearGradient
                        id={gradientId}
                        gradientUnits="userSpaceOnUse"
                        x1="47"
                        y1="94"
                        x2="47"
                        y2="0"
                    >
                        <stop
                            offset="0"
                            className="durability-circle__gradient-start"
                        />
                        <stop
                            offset="1"
                            className="durability-circle__gradient-end"
                        />
                    </linearGradient>
                </defs>
                <circle
                    cx="47"
                    cy="47"
                    r="38"
                    className="durability-circle__solid"
                    stroke={`url(#${gradientId})`}
                />
                <circle
                    cx="47"
                    cy="47"
                    r="42"
                    className="durability-circle__dotted durability-circle__dotted--middle"
                    stroke={`url(#${gradientId})`}
                />
                <circle
                    cx="47"
                    cy="47"
                    r="46"
                    className="durability-circle__dotted durability-circle__dotted--outer"
                    stroke={`url(#${gradientId})`}
                />
            </svg>
            {displayValue !== null && (
                <span className="durability-circle__value">{displayValue}</span>
            )}
        </div>
    );
};

export default DurabilityCircle;
