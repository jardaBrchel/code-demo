import { useTranslation } from "react-i18next";

export function BioAgeStatusDetail({ value }: { value: number }) {
    const { t } = useTranslation();

    return (
        <div className="biomarker-state">
            <section className="header">
                <h2>{t("biomarkersPage.bioAgeStatus.whatIs")}</h2>
            </section>
            <p className="paragraph">
                {t("biomarkersPage.bioAgeStatus.description")}
            </p>
            <p className="paragraph">
                {t("biomarkersPage.biomarkerYourValue")}
                <strong className="value">{value}</strong>
            </p>
        </div>
    );
}
