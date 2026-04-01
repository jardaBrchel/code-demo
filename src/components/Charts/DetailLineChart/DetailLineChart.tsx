import { ThemeProvider } from "@emotion/react";
import { createTheme } from "@mui/material";
import { ChartsYAxis } from "@mui/x-charts";
import { LineChart as MuiLineChart } from "@mui/x-charts/LineChart";
import { useMemo } from "react";
import { useLocale } from "../../../db/db-hooks";
import { LineChartDataItem } from "../Charts.type";
import { DetailLineChartSx, getDateRange, getPaddedMinMax } from "../utils";
import "./DetailLineChart.scss";

const darkTheme = createTheme({
    palette: {
        mode: "dark",
        background: {
            default: "#101218",
            paper: "#101218"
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

export function DetailLineChart({ data, units }: LineChartProps) {
    const { locale } = useLocale();

    const dataArray = useMemo(() => {
        return data.map((item) => item.value);
    }, [data]);

    const { paddedMin, paddedMax } = getPaddedMinMax(dataArray);

    const datesArray = useMemo(() => {
        return data
            .map((item) => new Date(item.date))
            .sort((a, b) => a.getTime() - b.getTime());
    }, [data]);

    const { firstDate, lastDate } = useMemo(
        () => getDateRange(datesArray),
        [datesArray]
    );

    return (
        <div className="chart-wrapper detail-line-chart">
            <ThemeProvider theme={darkTheme}>
                <MuiLineChart
                    skipAnimation
                    series={[
                        {
                            id: "data",
                            data: dataArray,
                            color: "#9586FB",
                            showMark: true,
                            area: false,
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
                    height={240}
                    margin={{ top: 15, right: 35, left: 35, bottom: 25 }}
                    grid={{ horizontal: true }}
                    yAxis={[
                        {
                            id: "rightAxis",
                            min: paddedMin,
                            max: paddedMax
                        }
                    ]}
                    xAxis={[
                        {
                            scaleType: "time",
                            data: datesArray,
                            tickSize: 10,
                            tickNumber: 2,
                            min: firstDate,
                            max: lastDate,
                            valueFormatter: (date) =>
                                date.toLocaleDateString(locale).toString()
                        }
                    ]}
                    sx={DetailLineChartSx}
                >
                    <ChartsYAxis axisId="rightAxis" position="right" />
                </MuiLineChart>
            </ThemeProvider>
        </div>
    );
}
