import { axisClasses } from "@mui/x-charts/ChartsAxis";
import { markElementClasses } from "@mui/x-charts/LineChart";

export enum ProjectColors {
    purple = "#9586FB",
    green = "#5DD8D0",
    darkGrey = "#30333A",
    darkestGrey = "#101218",
    lightGrey = "#75818F",
    wrapperGreyBg = "#1A1D25",
    backgroundBg = "#01040D",
    pink = "#ECB0CD"
}

export const LineChartSx = () => ({
    [`.${axisClasses.root}`]: {
        [`.${axisClasses.tick}`]: {
            stroke: ProjectColors.darkGrey,
            strokeWidth: 0
        },
        [`.${axisClasses.line}`]: {
            stroke: ProjectColors.darkGrey,
            strokeWidth: 1
        },
        [`.${axisClasses.tickLabel}`]: {
            fill: ProjectColors.lightGrey
        }
    },
    backgroundSize: "35px 35px",
    backgroundPosition: "3px 3px, 13px 20px",
    "& .MuiAreaElement-series-data": {
        fill: "url('#myGradient')"
    },
    [`& .${markElementClasses.root}`]: {
        stroke: "#FFFFFF",
        scale: 1,
        fill: ProjectColors.purple,
        strokeWidth: 2
    },
    "& .MuiChartsTooltip-mark": {
        display: "none"
    },
    "& .MuiChartsTooltip": {
        display: "none"
    },
    ".ChartsTooltipRoot": {
        display: "none"
    }
});

export const DetailLineChartSx = () => ({
    [`.${axisClasses.root}`]: {
        [`.${axisClasses.tick}`]: {
            stroke: ProjectColors.darkGrey,
            strokeWidth: 0
        },
        [`.${axisClasses.line}`]: {
            stroke: ProjectColors.darkGrey,
            strokeWidth: 1
        },
        [`.${axisClasses.tickLabel}`]: {
            fill: ProjectColors.lightGrey
        }
    },
    [`& .${markElementClasses.root}`]: {
        stroke: "transparent",
        scale: "1",
        fill: ProjectColors.purple,
        strokeWidth: 0
    },
    backgroundSize: "35px 35px",
    backgroundPosition: "3px 3px, 13px 20px",
    "& .MuiAreaElement-series-data": {
        // fill: "url('#myGradient')",
    },
    "& .MuiChartsTooltip-mark": {
        display: "none"
    },
    "& .MuiChartsTooltip": {
        display: "none"
    },
    ".ChartsTooltipRoot": {
        display: "none"
    }
});

export const BioAgeLineChartSx = () => ({
    [`.${axisClasses.root}`]: {
        [`.${axisClasses.tick}`]: {
            stroke: ProjectColors.darkGrey,
            strokeWidth: 0
        },
        [`.${axisClasses.line}`]: {
            stroke: ProjectColors.darkGrey,
            strokeWidth: 1
        },
        [`.${axisClasses.tickLabel}`]: {
            fill: ProjectColors.lightGrey
        }
    },
    [`& .${markElementClasses.root}`]: {
        stroke: "transparent",
        scale: "1",
        fill: ProjectColors.pink,
        strokeWidth: 0
    },
    backgroundSize: "35px 35px",
    backgroundPosition: "3px 3px, 13px 20px",
    "& .MuiAreaElement-series-data": {
        // fill: "url('#myGradient')",
    },
    "& .MuiChartsTooltip-mark": {
        display: "none"
    },
    "& .MuiChartsTooltip": {
        display: "none"
    },
    ".ChartsTooltipRoot": {
        display: "none"
    }
});

export const getPaddedMinMax = (data: number[]) => {
    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min;

    // Apply padding (here, we're adding 10% of the range as padding)
    const padding = range ? range * 0.1 : min * 0.1; // 10% padding

    // Adjust min and max with padding
    let paddedMin = min - padding;
    let paddedMax = max + padding;

    // Optionally, round to a nice number
    paddedMin =
        paddedMin > 10 ? Math.floor(paddedMin / 10) * 10 : paddedMin - 1; // Round down to nearest 10
    paddedMax = paddedMax > 10 ? Math.ceil(paddedMax / 10) * 10 : paddedMax + 1; // Round up to nearest 10

    return { paddedMin, paddedMax };
};

export const getDateRange = (dates: Date[]) => {
    const sortedDates = [...dates].sort((a, b) => a.getTime() - b.getTime());
    const firstDate = new Date(sortedDates[0]);
    const lastDate = new Date(sortedDates[sortedDates.length - 1]);
    return { firstDate, lastDate };
};
