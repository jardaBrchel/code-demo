import { useState } from "react";
import Co2ToleranceTest from "../../../../components/Co2ToleranceTest/Co2ToleranceTest";
import { createBiomarkerRecord } from "../../../../features/biomarkers/biomarkers-db-queries";
import {
    BiomarkerId,
    BiomarkerUnitIds
} from "../../../../features/biomarkers/biomarkers-types";

type Co2ToleranceSlideProps = {
    goToNextSlide: () => void;
    presentingElement?: HTMLElement | null;
};

function Co2ToleranceSlide({
    goToNextSlide,
    presentingElement
}: Co2ToleranceSlideProps) {
    const [isSaved, setIsSaved] = useState(false);

    const saveAndContinue = async (co2ToleranceTime: number | null) => {
        if (co2ToleranceTime !== null) {
            await createBiomarkerRecord({
                biomarkerId: BiomarkerId.CO2Tolerance,
                unitId: BiomarkerUnitIds.SECONDS,
                createdAt: new Date().toISOString(),
                value: co2ToleranceTime,
                valueOperator: "="
            });
            setIsSaved(true);
            goToNextSlide();
        }
    };

    return (
        <div className="co2-tolerance-slide">
            <Co2ToleranceTest
                inOnboarding={true}
                onSave={(time) => saveAndContinue(time)}
                isSaved={isSaved}
                onContinue={goToNextSlide}
                presentingElement={presentingElement}
            />
        </div>
    );
}

export default Co2ToleranceSlide;
