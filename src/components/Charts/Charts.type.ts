export type LineChartDataItem = {
    value: number;
    date: string;
};

export type RangeBarChartDataItem = {
    value: {
        min: number;
        max: number;
    };
    date: string;
};
