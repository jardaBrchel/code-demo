import { IonIcon } from "@ionic/react";
import { alertCircleOutline } from "ionicons/icons";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useLocale } from "../../db/db-hooks";
import { DetectedRecord } from "../../features/biomarkers/biomarkers-api";
import { useAllBiomarkers } from "../../features/biomarkers/biomarkers-db-hooks";
import { getBiomarkerName } from "../../features/biomarkers/biomarkers-utils";
import "./UploadCertaintyBanner.scss";
import { isUncertainRecord } from "./utils";

type UploadCertaintyBannerProps = {
    records?: DetectedRecord[];
};

// Warning banner component to display when certainty is low
export function UploadCertaintyBanner({ records }: UploadCertaintyBannerProps) {
    const { t } = useTranslation();
    const { locale } = useLocale();
    const { data: biomarkers = [] } = useAllBiomarkers();

    const uncertainRecords = useMemo(
        () => records?.filter(isUncertainRecord),
        [records]
    );

    if (!uncertainRecords?.length) {
        return null;
    }

    // Display warning banner if any record has low certainty
    return (
        <div
            className="upload-certainty-banner"
            data-test="upload-certainty-banner"
        >
            <div className="banner-content">
                <IonIcon icon={alertCircleOutline} className="warning-icon" />
                <div className="warning-message">
                    <p className="warning-title">
                        {t("uploadPage.lowCertaintyWarning")}
                    </p>
                    <ul className="warning-list">
                        {uncertainRecords.map((record) => {
                            const biomarker = biomarkers.find(
                                (b) => b.id === record.id
                            );

                            const defaultName = record.name || record.id;

                            return (
                                <li key={record.id}>
                                    {biomarker
                                        ? getBiomarkerName(biomarker, locale)
                                        : defaultName}
                                </li>
                            );
                        })}
                    </ul>
                </div>
            </div>
        </div>
    );
}

export default UploadCertaintyBanner;
