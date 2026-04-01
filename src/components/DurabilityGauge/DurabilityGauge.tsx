import React from "react";
import { useTranslation } from "react-i18next";
import { DurabilityCircleVariant } from "../DurabilityCircle/DurabilityCircle";
import "./DurabilityGauge.scss";

type DurabilityGaugeProps = {
    value: number | null;
    variant: DurabilityCircleVariant;
    lastUpdated?: string;
    isLoading?: boolean;
};

const CX = 110;
// Keep the longer (216deg) arc inside the current SVG `viewBox` height.
const CY = 101;
const R_INNER = 74;
// Move dotted rings slightly inward so they sit closer to the inner solid arc.
const R_MIDDLE = 82;
const R_OUTER = 90;

// Draw only part of the circle to leave open space at the bottom.
// 60% of the full circle circumference => 216 degrees total.
const ARC_PERCENT = 0.6;

// Keep the arc centered around the top.
const ARC_MID_ANGLE = -Math.PI / 2;
const ARC_HALF_SPAN = ARC_PERCENT * Math.PI; // (ARC_PERCENT * 2π) / 2
const ARC_START_ANGLE = ARC_MID_ANGLE - ARC_HALF_SPAN;
const ARC_END_ANGLE = ARC_MID_ANGLE + ARC_HALF_SPAN;

const getArcEndpoints = (r: number) => {
    const xStart = CX + r * Math.cos(ARC_START_ANGLE);
    const yStart = CY + r * Math.sin(ARC_START_ANGLE);
    const xEnd = CX + r * Math.cos(ARC_END_ANGLE);
    const yEnd = CY + r * Math.sin(ARC_END_ANGLE);
    return { xStart, yStart, xEnd, yEnd };
};

const buildArcPath = (r: number) => {
    const { xStart, yStart, xEnd, yEnd } = getArcEndpoints(r);
    // Use the correct SVG arc (small vs large) based on the span we want.
    const largeArcFlag = ARC_PERCENT > 0.5 ? 1 : 0;
    return `M ${xStart},${yStart} A ${r},${r} 0 ${largeArcFlag} 1 ${xEnd},${yEnd}`;
};

const DurabilityGauge: React.FC<DurabilityGaugeProps> = ({
    value,
    variant,
    lastUpdated,
    isLoading = false
}) => {
    const { t } = useTranslation();
    const gradientId = `durability-gauge-gradient-${variant}`;
    const displayValue = isLoading
        ? null
        : value === null
          ? t("durability.valueUnknown")
          : value;

    return (
        <div
            className={`durability-gauge durability-gauge--${variant}${isLoading ? " durability-gauge--loading" : ""}`}
            aria-hidden
        >
            <svg
                className="durability-gauge__svg"
                viewBox="0 0 220 130"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                preserveAspectRatio="xMidYMax meet"
            >
                <defs>
                    <linearGradient
                        id={gradientId}
                        gradientUnits="userSpaceOnUse"
                        x1={CX - R_OUTER}
                        y1={CY}
                        x2={CX + R_OUTER}
                        y2={CY}
                    >
                        <stop
                            offset="0"
                            className="durability-gauge__gradient-start"
                        />
                        <stop
                            offset="1"
                            className="durability-gauge__gradient-end"
                        />
                    </linearGradient>
                </defs>

                {/* Outer dotted arc - background */}
                <path
                    d={buildArcPath(R_OUTER)}
                    stroke="rgba(255,255,255,0.08)"
                    strokeWidth="1"
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray="1 5.3"
                />
                {/* Outer dotted arc */}
                <path
                    d={buildArcPath(R_OUTER)}
                    stroke={`url(#${gradientId})`}
                    strokeWidth="1"
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray="1 5.3"
                    className="durability-gauge__arc-outer"
                />

                {/* Middle dotted arc - background */}
                <path
                    d={buildArcPath(R_MIDDLE)}
                    stroke="rgba(255,255,255,0.08)"
                    strokeWidth="2"
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray="1 5"
                />
                {/* Middle dotted arc */}
                <path
                    d={buildArcPath(R_MIDDLE)}
                    stroke={`url(#${gradientId})`}
                    strokeWidth="2"
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray="1 5"
                    className="durability-gauge__arc-middle"
                />

                {/* Inner solid arc - background track */}
                <path
                    d={buildArcPath(R_INNER)}
                    stroke="rgba(255,255,255,0.08)"
                    strokeWidth="2"
                    fill="none"
                />
                {/* Inner solid arc — full stroke; variant controls color only */}
                <path
                    d={buildArcPath(R_INNER)}
                    stroke={`url(#${gradientId})`}
                    strokeWidth="2"
                    fill="none"
                    className="durability-gauge__arc-inner"
                />
            </svg>

            <div className="durability-gauge__content">
                {displayValue !== null && (
                    <span className="durability-gauge__value">
                        {displayValue}
                    </span>
                )}
                <span className="durability-gauge__label">
                    {t("durability.title")}
                </span>
                {lastUpdated && (
                    <span className="durability-gauge__date">
                        {lastUpdated}
                    </span>
                )}
            </div>
        </div>
    );
};

export default DurabilityGauge;
