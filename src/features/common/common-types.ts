export enum TimePeriodType {
    Days = "days",
    Weeks = "weeks",
    Months = "months",
    Years = "years"
}

export enum FrequencyPeriod {
    Day = "day",
    Week = "week",
    Month = "month",
    Year = "year"
}

export type TimePeriod = {
    type: TimePeriodType;
    count: number;
    offset?: number;
};
