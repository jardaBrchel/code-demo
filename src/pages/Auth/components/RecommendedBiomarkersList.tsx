import { useMemo } from "react";
import { useLocale } from "../../../db/db-hooks";
import { useBiomarkersByIds } from "../../../features/biomarkers/biomarkers-db-hooks";
import { getBiomarkerName } from "../../../features/biomarkers/biomarkers-utils";
import "./RecommendedBiomarkersList.scss";

type RecommendedBiomarkersListProps = {
    typeLabel: string;
    biomarkers: string[];
};

export const RecommendedBiomarkersList = ({
    typeLabel,
    biomarkers
}: RecommendedBiomarkersListProps) => {
    const { locale } = useLocale();
    const { data: biomarkerData = [] } = useBiomarkersByIds(biomarkers);

    const biomarkerLabels = useMemo(
        () =>
            biomarkerData
                .filter((biomarker) => biomarkers.includes(biomarker.id))
                .map((biomarker) => getBiomarkerName(biomarker, locale)),
        [biomarkers, biomarkerData, locale]
    );

    return (
        <>
            <h2 className="headline-3">{typeLabel}</h2>
            <div className="recommended-biomarkers-card main-card">
                <ul className="biomarkers-list">
                    {biomarkerLabels.map((label, index) => (
                        <li key={`${biomarkers[index]}`}>
                            <span className="section-headline">{label}</span>
                        </li>
                    ))}
                </ul>
            </div>
        </>
    );
};
