import { useMemo } from "react";
import { DetailRangeBarChart } from "../../../../components/Charts/DetailRangeBarChart/DetailRangeBarChart";
import { RangeBarChart } from "../../../../components/Charts/RangeBarChart/RangeBarChart";
import { useBiomarkerWithAllRecords } from "../../../../features/biomarkers/biomarkers-hooks";
import { BiomarkerId } from "../../../../features/biomarkers/biomarkers-types";
import { decodeBloodPressureValue } from "../../../../features/biomarkers/biomarkers-utils";

const useBloodPressureChartData = () => {
    const { data: biomarker } = useBiomarkerWithAllRecords({
        biomarkerId: BiomarkerId.BloodPressure
    });

    const chartData = useMemo(() => {
        if (!biomarker) {
            return [];
        }

        return biomarker?.records.map((record) => {
            const { systolic, diastolic } = decodeBloodPressureValue(
                record.value
            );
            return {
                date: record.createdAt,
                value: {
                    max: systolic,
                    min: diastolic
                }
            };
        });
    }, [biomarker]);

    return {
        data: chartData,
        unitName: biomarker?.units.at(0)?.name || ""
    };
};

export const BloodPressureDetailChart = () => {
    const { data, unitName } = useBloodPressureChartData();
    return <DetailRangeBarChart units={unitName} data={data} />;
};

export const BloodPressureChart = () => {
    const { data, unitName } = useBloodPressureChartData();

    return <RangeBarChart units={unitName} data={data} />;
};
