import { AiSummaryModel } from "../ai-summaries/ai-summaries-db-schemas";

const MIN_RECORDS_COUNT = 3;

const DEFAULT_SUMMARY_DAY_OF_WEEK = 1; // Monday

export type AiSummaryStatus = {
    model?: AiSummaryModel;
    status: "ok" | "outdated" | "missing-records" | "unchanged";
    missingRecordsCount: number;
    latestRecordCreatedAt: number;
    nextSummaryRunAt: number | null;
};

type GetAiSummaryStatusProps = {
    model?: AiSummaryModel;
    records: Array<{ createdAt: string }>;
    summaryDayOfWeek?: number;
};

const normalizeDayOfWeek = (day?: number): number => {
    if (day === undefined || Number.isNaN(day)) {
        return DEFAULT_SUMMARY_DAY_OF_WEEK;
    }

    const normalized = Math.trunc(day) % 7;
    return normalized < 0 ? normalized + 7 : normalized;
};

const getNextSummaryRunDate = (
    createdAt: Date,
    summaryDayOfWeek: number
): Date => {
    const nextRun = new Date(createdAt);
    const createdDay = nextRun.getDay();
    let daysUntil = (summaryDayOfWeek - createdDay + 7) % 7;

    if (daysUntil === 0) {
        daysUntil = 7;
    }

    nextRun.setDate(nextRun.getDate() + daysUntil);
    nextRun.setHours(0, 0, 0, 0);

    return nextRun;
};

export const getAiSummaryStatus = ({
    model,
    records,
    summaryDayOfWeek
}: GetAiSummaryStatusProps): AiSummaryStatus => {
    const latestRecordCreatedAt = Math.max(
        ...records.map((record) =>
            record.createdAt ? new Date(record.createdAt).getTime() : 0
        )
    );

    const missingRecordsCount = Math.max(0, MIN_RECORDS_COUNT - records.length);

    const dayOfWeek = normalizeDayOfWeek(summaryDayOfWeek);
    const nextSummaryRunAt = model
        ? getNextSummaryRunDate(new Date(model.createdAt), dayOfWeek).getTime()
        : null;

    const getStatus = (): AiSummaryStatus["status"] => {
        // If there are missing records, the summary cannot be created = missing-records
        if (missingRecordsCount > 0) {
            return "missing-records";
        }

        // If there is no model, the summary is outdated
        if (!model) {
            return "outdated";
        }

        const modelCreatedAt = new Date(model.createdAt).getTime();

        const hasReachedNextSchedule =
            nextSummaryRunAt !== null ? Date.now() >= nextSummaryRunAt : true;

        if (hasReachedNextSchedule) {
            const hasNewRecords = latestRecordCreatedAt > modelCreatedAt;
            return hasNewRecords ? "outdated" : "unchanged";
        }

        return "ok";
    };

    return {
        model,
        status: getStatus(),
        missingRecordsCount,
        latestRecordCreatedAt,
        nextSummaryRunAt
    };
};
