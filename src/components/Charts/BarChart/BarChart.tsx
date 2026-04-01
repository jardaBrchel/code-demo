import * as React from "react";
import {
    BarChart as MuiBarChart,
    barElementClasses
} from "@mui/x-charts/BarChart";
import { axisClasses } from "@mui/x-charts/ChartsAxis";
import { createTheme } from "@mui/material";
import { ThemeProvider } from "@emotion/react";
import { ProjectColors } from "../utils";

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

// type LineChartProps = {
//     data: LineChartDataItem[],
//     units: string,
// };

export function BarChart() {
    // const dataArray = useMemo(() => {
    //     return data.map((item) => item.value);
    // }, [data]);
    //
    // const datesArray = useMemo(() => {
    //     return data.map((item) => new Date(item.date));
    // }, [data]);

    const dataset = [
        [5, -5, "First"],
        [0, -5, "Second"],
        [10, 5, "Third"],
        [9, 6, "Fourth"]
    ].map(([high, low, order]) => ({
        high,
        low,
        order
    }));

    return (
        <div className="line-chart chart-wrapper">
            <ThemeProvider theme={darkTheme}>
                <MuiBarChart
                    skipAnimation
                    borderRadius={10}
                    dataset={dataset}
                    series={[
                        {
                            dataKey: "high",
                            layout: "vertical",
                            stack: "stack",
                            color: ProjectColors.green
                        },
                        {
                            dataKey: "low",
                            layout: "vertical",
                            stack: "stack",
                            color: ProjectColors.green
                        }
                    ]}
                    xAxis={[{ scaleType: "band", dataKey: "order" }]}
                    yAxis={undefined}
                    height={200}
                    sx={{
                        [`& .${axisClasses.directionY} .${axisClasses.label}`]:
                            {
                                transform: "translateX(-10px)"
                            },
                        [`.${barElementClasses.root}`]: {
                            // width: 8,
                        },
                        [`.MuiBarElement-root`]: {
                            width: 8
                        }
                    }}
                    slotProps={{
                        legend: {
                            direction: "row",
                            position: {
                                vertical: "bottom",
                                horizontal: "middle"
                            },
                            padding: -5
                        }
                    }}
                ></MuiBarChart>
            </ThemeProvider>
        </div>
    );
}
