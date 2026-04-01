import { useTranslation } from "react-i18next";
import { useLocale } from "../../../db/db-hooks";
import { BiomarkerWithRecords } from "../../../features/biomarkers/biomarkers-types";
import { getBiomarkerDescriptions } from "../../../features/biomarkers/biomarkers-utils";

type BiomarkerStateProps = {
    biomarker: BiomarkerWithRecords;
};

export const AboutBiomarker = ({ biomarker }: BiomarkerStateProps) => {
    const { locale } = useLocale();
    const { t } = useTranslation();

    const { about, ranges, recommendations } = getBiomarkerDescriptions(
        biomarker,
        locale
    );

    return (
        <>
            {!!about && (
                <div className="biomarker-state">
                    <section className="header">
                        <h2>{t("biomarkersPage.whatIs")}</h2>
                    </section>
                    <p className="paragraph primary">{about}</p>
                </div>
            )}
            {!!ranges && (
                <div className="biomarker-state">
                    <section className="header">
                        <h2>{t("biomarkersPage.outsideHealthyRange")}</h2>
                    </section>
                    <p className="paragraph primary">{ranges}</p>
                </div>
            )}
            {!!recommendations && (
                <div className="biomarker-state">
                    <section className="header">
                        <h2>{t("biomarkersPage.recommendations")}</h2>
                    </section>
                    <p className="paragraph primary">{recommendations}</p>
                </div>
            )}
        </>
    );
};
