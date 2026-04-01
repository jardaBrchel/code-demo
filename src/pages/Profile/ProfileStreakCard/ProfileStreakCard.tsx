import React from "react";
import { useTranslation } from "react-i18next";
import MainCard from "../../../components/MainCard/MainCard";
import "./ProfileStreakCard.scss";

type ProfileStreakCardProps = {
    currentStreak?: number;
    bestStreak?: number;
};

const CurrentStreakIcon = () => (
    <img
        src="/assets/icons/profile/streak-current.svg"
        alt=""
        className="profile-streak-card__fire-icon"
        width="16"
        height="18"
    />
);

const BestStreakIcon = () => (
    <img
        src="/assets/icons/profile/streak-best.svg"
        alt=""
        className="profile-streak-card__fire-icon"
        width="16"
        height="18"
    />
);

const ProfileStreakCard: React.FC<ProfileStreakCardProps> = ({
    currentStreak = 0,
    bestStreak = 0
}) => {
    const { t } = useTranslation();
    return (
        <MainCard className="profile-streak-card">
            <div className="profile-streak-card__content">
                <div className="profile-streak-card__item">
                    <div className="profile-streak-card__value-row">
                        <CurrentStreakIcon />
                        <span className="profile-streak-card__value">
                            {currentStreak}
                        </span>
                    </div>
                    <span className="profile-streak-card__label">
                        {t("profile.streak.current")}
                    </span>
                </div>
                <div className="profile-streak-card__item">
                    <div className="profile-streak-card__value-row">
                        <BestStreakIcon />
                        <span className="profile-streak-card__value">
                            {bestStreak}
                        </span>
                    </div>
                    <span className="profile-streak-card__label">
                        {t("profile.streak.best")}
                    </span>
                </div>
            </div>
        </MainCard>
    );
};

export default ProfileStreakCard;
