import { ThemeProvider } from "@emotion/react";
import { createTheme } from "@mui/material";
import { LineChart as MuiLineChart } from "@mui/x-charts/LineChart";
import { useMemo } from "react";
import { useLocale } from "../../../db/db-hooks";
import { LineChartDataItem } from "../Charts.type";
import {
    LineChartSx,
    ProjectColors,
    getDateRange,
    getPaddedMinMax
} from "../utils";
import "./LineChart.scss";

const darkTheme = createTheme({
    palette: {
        mode: "dark",
        background: {
            default: ProjectColors.darkestGrey,
            paper: ProjectColors.darkestGrey
        },
        text: {
            primary: "#ffffff",
            secondary: "#aaaaaa"
        }
    }
});

type LineChartProps = {
    data: LineChartDataItem[];
    units: string;
};

export function LineChart({ data, units }: LineChartProps) {
    const { locale } = useLocale();

    const dataArray = useMemo(() => {
        return data.map((item) => item.value);
    }, [data]);

    const datesArray = useMemo(() => {
        return data.map((item) => {
            const date = new Date(item.date);
            date.setHours(0, 0, 0, 0);
            return date;
        });
    }, [data]);

    const { paddedMin, paddedMax } = getPaddedMinMax(dataArray);

    const { firstDate, lastDate } = useMemo(
        () => getDateRange(datesArray),
        [datesArray]
    );

    return (
        <div className="line-chart chart-wrapper">
            <ThemeProvider theme={darkTheme}>
                <MuiLineChart
                    skipAnimation
                    series={[
                        {
                            id: "data",
                            data: dataArray,
                            color: "#9586FB",
                            area: true,
                            baseline: paddedMin, // added baseline to fill area down to paddedMin
                            valueFormatter: (v) =>
                                v === null ? "" : `${v} ${units}`
                        }
                    ]}
                    tooltip={{
                        trigger: "axis",
                        classes: {
                            root: "custom-line-chart-tooltip"
                        }
                    }}
                    axisHighlight={{
                        y: "none"
                    }}
                    height={180}
                    margin={{ top: 10, right: 15, left: 38, bottom: 25 }}
                    grid={{ horizontal: true, vertical: true }}
                    yAxis={[
                        {
                            tickSize: 10,
                            min: paddedMin,
                            max: paddedMax
                        }
                    ]}
                    xAxis={[
                        {
                            scaleType: "time",
                            tickSize: 10,
                            data: datesArray,
                            tickNumber: 3,
                            min: firstDate,
                            max: lastDate,
                            valueFormatter: (value) =>
                                value.toLocaleDateString(locale).toString()
                        }
                    ]}
                    sx={LineChartSx}
                >
                    <defs>
                        <linearGradient
                            id="myGradient"
                            gradientTransform="rotate(90)"
                        >
                            <stop
                                offset="5%"
                                stopColor="rgba(149,134,251,0.3)"
                            />
                            <stop
                                offset="95%"
                                stopColor="rgba(149,134,251,0)"
                            />
                        </linearGradient>
                    </defs>
                </MuiLineChart>
            </ThemeProvider>
        </div>
    );
}
