import { Card } from "@mui/material";
import { useMemo } from "react";
import {
    Bar,
    BarChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis
} from "recharts";
import { useLocale } from "../../../db/db-hooks";
import { RangeBarChartDataItem } from "../Charts.type";
import { ProjectColors } from "../utils";

const CustomTooltip = ({
    active,
    payload,
    units
}: {
    active?: boolean;
    payload?: any;
    units: string;
    show?: boolean;
}) => {
    const { locale } = useLocale();

    if (active && payload?.length) {
        const date = payload[0].payload.date
            .toLocaleDateString(locale)
            .toString();
        return (
            <div>
                <Card
                    style={{
                        background: ProjectColors.darkestGrey,
                        color: "#FFFFFF",
                        borderRadius: 6,
                        marginTop: -70,
                        minWidth: 160
                    }}
                >
                    <p
                        style={{
                            color: "#aaaaaa",
                            margin: 0,
                            borderBottom: `1px solid ${ProjectColors.darkGrey}`,
                            padding: "10px 16px"
                        }}
                    >
                        {date}{" "}
                    </p>
                    <p
                        style={{
                            textAlign: "right",
                            margin: 0,
                            padding: "10px 16px 10px 46px",
                            position: "relative"
                        }}
                    >
                        <span
                            style={{
                                width: 8,
                                height: 8,
                                borderRadius: 4,
                                background: ProjectColors.green,
                                display: "block",
                                position: "absolute",
                                left: 16,
                                top: 14
                            }}
                        ></span>
                        {payload[0].payload.value[0]} /{" "}
                        {payload[0].payload.value[1]} {units}
                    </p>
                </Card>
            </div>
        );
    }

    return <></>;
};

type RangeBarChartProps = {
    data: RangeBarChartDataItem[];
    units: string;
};

export function RangeBarChart({ data, units }: RangeBarChartProps) {
    const { locale } = useLocale();

    const mappedData = useMemo(() => {
        return data.map((item) => ({
            date: new Date(item.date),
            value: [item.value.max, item.value.min]
        }));
    }, [data]);

    const yAxisMin =
        Math.floor(Math.min(...data.map((item) => item.value.min)) / 10) * 10 -
        10;
    const yAxisMax =
        Math.ceil(Math.max(...data.map((item) => item.value.max)) / 10) * 10 +
        10;

    return (
        <div className="line-chart chart-wrapper">
            <ResponsiveContainer width="100%" height={200}>
                <BarChart
                    data={mappedData}
                    margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
                >
                    <XAxis
                        dataKey="date"
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(value) => {
                            return value.toLocaleDateString(locale).toString();
                        }}
                        style={{
                            fontSize: 12,
                            color: ProjectColors.lightGrey,
                            fill: ProjectColors.lightGrey
                        }}
                    />
                    <YAxis
                        domain={[yAxisMin || 50, yAxisMax || 180]}
                        width={40}
                        axisLine={false}
                        tickLine={false}
                        style={{
                            fontSize: 12,
                            color: ProjectColors.lightGrey,
                            fill: ProjectColors.lightGrey
                        }}
                    />
                    <Tooltip
                        trigger={"hover"}
                        content={(props) => (
                            <CustomTooltip {...props} units={units} />
                        )}
                        cursor={{ fill: ProjectColors.wrapperGreyBg }}
                        allowEscapeViewBox={{ x: false, y: true }}
                        contentStyle={{
                            backgroundColor: ProjectColors.darkestGrey,
                            color: "#FFFFFF",
                            border: "none",
                            borderRadius: 8
                        }}
                    />
                    <CartesianGrid
                        vertical={true}
                        horizontal={true}
                        stroke={ProjectColors.darkGrey}
                    />
                    <Bar
                        dataKey="value"
                        fill={ProjectColors.green}
                        barSize={20}
                        activeBar={false}
                        isAnimationActive={false}
                        unit={` ${units}`}
                        radius={[10, 10, 10, 10]}
                    />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}
