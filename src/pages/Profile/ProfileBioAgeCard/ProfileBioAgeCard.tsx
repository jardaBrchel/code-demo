import { IonIcon, useIonRouter } from "@ionic/react";
import { arrowDownOutline, arrowUpOutline } from "ionicons/icons";
import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";
import ChevronRight from "../../../components/ChevronRight/ChevronRight";
import DashedIndicator from "../../../components/DashedIndicator/DashedIndicator";
import MainCard from "../../../components/MainCard/MainCard";
import { useLastBiomarkerRecord } from "../../../features/biomarkers/biomarkers-hooks";
import { BiomarkerId } from "../../../features/biomarkers/biomarkers-types";
import { getUserAge } from "../../../features/users/users-utils";
import "./ProfileBioAgeCard.scss";

const ProfileBioAgeCard: React.FC<{ userBirthDate: string | null }> = ({
    userBirthDate
}) => {
    const router = useIonRouter();
    const { t } = useTranslation();
    const { data: bioAgeRecord } = useLastBiomarkerRecord(
        BiomarkerId.BiologicalAge
    );

    const userAge = useMemo(
        () => (userBirthDate ? getUserAge(userBirthDate) : null),
        [userBirthDate]
    );
    const bioAge = useMemo(() => bioAgeRecord?.value ?? null, [bioAgeRecord]);

    const ageDiff = useMemo(() => {
        if (userAge === null || bioAge === null) return null;
        return +(bioAge - userAge).toFixed(1);
    }, [userAge, bioAge]);

    const handleClick = () => {
        router.push(`/biomarker/${BiomarkerId.BiologicalAge}`, "forward");
    };

    return (
        <MainCard className="profile-bio-age-card" onClick={handleClick}>
            <div className="profile-bio-age-card__content">
                <div className="profile-bio-age-card__left">
                    <div className="profile-bio-age-card__title-row">
                        <span className="profile-bio-age-card__title">
                            {t("profile.bioAge.title")}
                        </span>
                        <ChevronRight color="var(--text-primary)" size={8} />
                    </div>
                    {ageDiff !== null && (
                        <p className="profile-bio-age-card__diff">
                            <IonIcon
                                icon={
                                    ageDiff > 0
                                        ? arrowUpOutline
                                        : arrowDownOutline
                                }
                                className={`profile-bio-age-card__diff-icon ${ageDiff > 0 ? "profile-bio-age-card__diff-icon--bad" : "profile-bio-age-card__diff-icon--good"}`}
                            />
                            <span
                                className={`profile-bio-age-card__diff-value ${ageDiff > 0 ? "profile-bio-age-card__diff-value--bad" : "profile-bio-age-card__diff-value--good"}`}
                            >
                                {Math.abs(ageDiff)}
                            </span>
                            <span className="profile-bio-age-card__diff-label">
                                {ageDiff > 0
                                    ? ` ${t("profile.bioAge.yearsOlder")}`
                                    : ` ${t("profile.bioAge.yearsYounger")}`}
                            </span>
                        </p>
                    )}
                </div>
                <DashedIndicator
                    value={bioAge !== null ? bioAge.toFixed(1) : "?"}
                    size={68}
                    variant={ageDiff !== null && ageDiff > 0 ? "bad" : "good"}
                />
            </div>
        </MainCard>
    );
};

export default React.memo(ProfileBioAgeCard);
