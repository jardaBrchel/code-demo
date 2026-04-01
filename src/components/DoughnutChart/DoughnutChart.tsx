import React from "react";
import "./DoughnutChart.scss";

export type DoughnutSegment = {
    value: number;
    color: string;
};

type DoughnutChartProps = {
    segments: DoughnutSegment[];
    size?: number;
    strokeWidth?: number;
};

const DoughnutChart: React.FC<DoughnutChartProps> = ({
    segments,
    size = 60,
    strokeWidth = 6
}) => {
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const total = segments.reduce((sum, s) => sum + s.value, 0);

    if (total === 0) {
        return (
            <svg
                width={size}
                height={size}
                viewBox={`0 0 ${size} ${size}`}
                className="doughnut-chart"
            >
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke="rgba(255,255,255,0.1)"
                    strokeWidth={strokeWidth}
                />
            </svg>
        );
    }

    let cumulativeOffset = 0;

    return (
        <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            className="doughnut-chart"
        >
            <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
                {segments.map((segment, i) => {
                    const dashLength = (segment.value / total) * circumference;
                    const dashOffset = circumference - cumulativeOffset;
                    cumulativeOffset += dashLength;

                    return (
                        <circle
                            key={i}
                            cx={size / 2}
                            cy={size / 2}
                            r={radius}
                            fill="none"
                            stroke={segment.color}
                            strokeWidth={strokeWidth}
                            strokeDasharray={`${dashLength} ${circumference - dashLength}`}
                            strokeDashoffset={dashOffset}
                        />
                    );
                })}
            </g>
        </svg>
    );
};

export default DoughnutChart;
