import React from "react";
import "./DashedIndicator.scss";

export type DashedIndicatorVariant = "good" | "bad";

type DashedIndicatorProps = {
    value: number | string;
    size?: number;
    variant?: DashedIndicatorVariant;
};

const NUM_DASHES = 26;
const DASH_STROKE_WIDTH = 2.5;

const VARIANT_COLORS: Record<
    DashedIndicatorVariant,
    { start: string; end: string }
> = {
    good: { start: "#5DD893", end: "#5DD8D7" },
    bad: { start: "#FBA62F", end: "#EF5378" }
};

function hexToRgb(hex: string): [number, number, number] {
    return [
        parseInt(hex.slice(1, 3), 16),
        parseInt(hex.slice(3, 5), 16),
        parseInt(hex.slice(5, 7), 16)
    ];
}

function interpolateColor(hex1: string, hex2: string, t: number): string {
    const [r1, g1, b1] = hexToRgb(hex1);
    const [r2, g2, b2] = hexToRgb(hex2);
    return `rgb(${Math.round(r1 + (r2 - r1) * t)}, ${Math.round(g1 + (g2 - g1) * t)}, ${Math.round(b1 + (b2 - b1) * t)})`;
}

const DashedIndicator: React.FC<DashedIndicatorProps> = ({
    value,
    size = 66,
    variant = "bad"
}) => {
    const cx = size / 2;
    const cy = size / 2;
    // Outer edge sits just inside the component boundary
    const outerR = size / 2 - 1.5;
    // Dash radial length is ~9.5% of total size
    const innerR = outerR - size * 0.095;
    const { start, end } = VARIANT_COLORS[variant];

    const dashes = Array.from({ length: NUM_DASHES }, (_, i) => {
        // Start at 12 o'clock (−90°), proceed clockwise
        const angleDeg = (i / NUM_DASHES) * 360 - 90;
        const angleRad = (angleDeg * Math.PI) / 180;

        // Normalised: 0 = top, 0.5 = bottom, 1 = top (symmetric around vertical axis)
        const norm = ((angleDeg + 90 + 360) % 360) / 360;
        const colorT = norm <= 0.5 ? norm * 2 : (1 - norm) * 2;
        const color = interpolateColor(start, end, colorT);

        return {
            key: i,
            x1: cx + Math.cos(angleRad) * outerR,
            y1: cy + Math.sin(angleRad) * outerR,
            x2: cx + Math.cos(angleRad) * innerR,
            y2: cy + Math.sin(angleRad) * innerR,
            color
        };
    });

    return (
        <div className="dashed-indicator" style={{ width: size, height: size }}>
            <svg
                width={size}
                height={size}
                viewBox={`0 0 ${size} ${size}`}
                className="dashed-indicator__svg"
            >
                {dashes.map(({ key, x1, y1, x2, y2, color }) => (
                    <line
                        key={key}
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke={color}
                        strokeWidth={DASH_STROKE_WIDTH}
                        strokeLinecap="round"
                    />
                ))}
            </svg>
            <span className="dashed-indicator__value">{value}</span>
        </div>
    );
};

export default DashedIndicator;
