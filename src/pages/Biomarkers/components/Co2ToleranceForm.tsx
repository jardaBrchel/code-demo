import Co2ToleranceTest from "../../../components/Co2ToleranceTest/Co2ToleranceTest";
import { BiomarkerUnitIds } from "../../../features/biomarkers/biomarkers-types";
import { BiomarkerFormValues } from "../BiomarkerForm";

type Co2ToleranceFormProps = {
    onSubmit: (data: BiomarkerFormValues) => void;
};

export function Co2ToleranceForm({ onSubmit }: Co2ToleranceFormProps) {
    const save = async (holdTime: number | null) => {
        if (holdTime !== null) {
            onSubmit({
                date: new Date().toISOString().split("T")[0],
                value: holdTime,
                valueOperator: "=",
                unit: BiomarkerUnitIds.SECONDS
            });
        }
    };

    return (
        <Co2ToleranceTest inOnboarding={false} onSave={(time) => save(time)} />
    );
}
