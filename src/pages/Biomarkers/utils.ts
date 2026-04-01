import { LineChartDataItem } from "../../components/Charts/Charts.type";
import { BiomarkerRecordModel } from "../../features/biomarkers/biomarkers-db-schemas";
import { createdAtSorterAsc } from "../../utils/date";

export const mapLineChartItems = (
    records: BiomarkerRecordModel[] = []
): LineChartDataItem[] => {
    return records
        .filter(
            (record) =>
                !Array.isArray(record.value) && record.value !== undefined
        )
        .sort(createdAtSorterAsc)
        .map((record: BiomarkerRecordModel) => {
            return {
                value: Number(record.value) as number,
                date: record.createdAt
            };
        })
        .filter(Boolean);
};
