import { IonIcon } from "@ionic/react";
import { star } from "ionicons/icons";
import { Fragment, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { LineChartDataItem } from "../../../../components/Charts/Charts.type";
import { LineChart } from "../../../../components/Charts/LineChart/LineChart";
import { useLocale } from "../../../../db/db-hooks";
import { BloodPressureChart } from "../../../../pages/Biomarkers/components/BloodPressure/BloodPressureChart";
import { BiomarkerId, BiomarkerWithRecords } from "../../biomarkers-types";
import {
    getBiomarkerName,
    getLastBiomarkerRecord,
    groupBiomarkersByCategory
} from "../../biomarkers-utils";
import { mapLineChartItems } from "../../../../pages/Biomarkers/utils";

export const BiomarkerChart = ({
    biomarker
}: {
    biomarker: BiomarkerWithRecords;
}) => {
    const chartData: LineChartDataItem[] = useMemo(
        () => mapLineChartItems(biomarker.records),
        [biomarker]
    );
    return (
        <LineChart
            units={getLastBiomarkerRecord(biomarker.records)?.unitId || ""}
            data={chartData}
        />
    );
};

const BiomarkerHeader = ({
    name,
    biomarkerId,
    onSeeDetails
}: {
    name: string;
    biomarkerId: string;
    onSeeDetails: (id: string) => void;
}) => {
    const { t } = useTranslation();

    return (
        <section className="chart-section-header">
            <h2 className="headline-3">{name}</h2>
            <span onClick={() => onSeeDetails(biomarkerId)}>
                {t("biomarkersPage.seeDetails")}
            </span>
        </section>
    );
};

export const BiomarkerSection = ({
    biomarker,
    onSeeDetails
}: {
    biomarker: BiomarkerWithRecords;
    onSeeDetails: (id: string) => void;
}) => {
    const { locale } = useLocale();

    if (!biomarker.isVisible || biomarker.records.length === 0) {
        return null;
    }

    return (
        <div key={biomarker.id} className="chart-section">
            <BiomarkerHeader
                name={getBiomarkerName(biomarker, locale)}
                biomarkerId={biomarker.id}
                onSeeDetails={onSeeDetails}
            />
            {biomarker.id === BiomarkerId.BloodPressure && (
                <BloodPressureChart />
            )}
            {biomarker.id !== BiomarkerId.BloodPressure && (
                <BiomarkerChart biomarker={biomarker} />
            )}
        </div>
    );
};

type ChartsProps = {
    data: BiomarkerWithRecords[];
    onSeeDetails: (id: string) => void;
};

export const Charts = ({ data, onSeeDetails }: ChartsProps) => {
    const { t } = useTranslation();

    const biomarkersWithRecordsByCategory = useMemo(() => {
        const favourites = data.filter((biomarker) => biomarker.isFavourite);
        const nonFavourites = data.filter(
            (biomarker) => !biomarker.isFavourite
        );

        const groupedByCategory = groupBiomarkersByCategory(
            nonFavourites.sort((a, b) => a.name.localeCompare(b.name))
        );

        if (favourites.length > 0) {
            groupedByCategory["favourite"] = favourites;
        }

        return groupedByCategory;
    }, [data]);

    const categories = useMemo(() => {
        const items = Object.keys(biomarkersWithRecordsByCategory).map(
            (category) => ({
                id: category,
                name:
                    category === "favourite"
                        ? t("categories.favourite")
                        : t("categories." + category)
            })
        );

        return items.sort((a, b) => {
            if (a.id === "favourite") return -1;
            if (b.id === "favourite") return 1;
            if (a.id === "general") return -1;
            if (b.id === "general") return 1;
            return a.name.localeCompare(b.name);
        });
    }, [biomarkersWithRecordsByCategory, t]);

    return (
        <>
            {categories.map((category) => {
                const categoryBiomarkers =
                    biomarkersWithRecordsByCategory[category.id];

                if (!categoryBiomarkers.length) {
                    return null;
                }

                return (
                    <Fragment key={category.id}>
                        <h1 className="headline-2">
                            {category.id === "favourite" ? (
                                <IonIcon
                                    icon={star}
                                    className="icon-favourite"
                                ></IonIcon>
                            ) : (
                                ""
                            )}{" "}
                            {category.name}
                        </h1>
                        {categoryBiomarkers.map((biomarker) => (
                            <BiomarkerSection
                                key={biomarker.id}
                                biomarker={biomarker}
                                onSeeDetails={onSeeDetails}
                            />
                        ))}
                    </Fragment>
                );
            })}
        </>
    );
};
