import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import MainCard from "../../../components/MainCard/MainCard";
import type { XpSummary } from "../../../features/xp/xp-api";
import "./ProfileLevelCard.scss";
import { LevelsInfoModal } from "../../../components/Modals/LevelsInfoModal";

export const LEVEL_NAME_KEYS: Record<number, string> = {
    0: "profilePage.levels.0",
    1: "profilePage.levels.1",
    2: "profilePage.levels.2",
    3: "profilePage.levels.3",
    4: "profilePage.levels.4",
    5: "profilePage.levels.5",
    6: "profilePage.levels.6",
    7: "profilePage.levels.7",
    8: "profilePage.levels.8",
    9: "profilePage.levels.9",
    10: "profilePage.levels.10"
};

type ProfileLevelCardProps = {
    xpSummary: XpSummary | null;
    presentingElement?: HTMLElement | null;
};

const ProfileLevelCard: React.FC<ProfileLevelCardProps> = ({
    xpSummary,
    presentingElement
}) => {
    const { t } = useTranslation();
    const level = xpSummary?.level ?? 0;
    const nextLevelXp = xpSummary?.nextLevelXp;
    const levelNameKey = LEVEL_NAME_KEYS[level];
    const levelName = levelNameKey ? t(levelNameKey) : `Level ${level}`;
    const [isLevelsInfoModalOpen, setIsLevelsInfoModalOpen] = useState(false);

    return (
        <>
            <MainCard
                className="profile-level-card"
                onClick={() => setIsLevelsInfoModalOpen(true)}
            >
                <div className="profile-level-card__content">
                    <div className="profile-level-card__text">
                        <div className="profile-level-card__title-row">
                            <span className="profile-level-card__level">
                                {t("profilePage.level")} {level}
                            </span>
                            <span className="profile-level-card__name">
                                {levelName}
                            </span>
                        </div>
                        <p className="profile-level-card__subtitle">
                            {nextLevelXp !== null && nextLevelXp !== undefined
                                ? t("profilePage.xpLeftToLevelUp", {
                                      xp: nextLevelXp
                                  })
                                : t("profilePage.maxLevel")}
                        </p>
                    </div>
                    <img
                        src="/assets/icons/profile/level-icon.svg"
                        alt=""
                        className="profile-level-card__icon"
                        aria-hidden="true"
                    />
                </div>
            </MainCard>
            <LevelsInfoModal
                isOpen={isLevelsInfoModalOpen}
                onClosed={() => setIsLevelsInfoModalOpen(false)}
                presentingElement={presentingElement}
            />
        </>
    );
};

export default ProfileLevelCard;
