import React from "react";
import { useTranslation } from "react-i18next";
import { LEVEL_NAME_KEYS } from "../../pages/Profile/ProfileLevelCard/ProfileLevelCard";
import { BaseModalProps } from "./modals.type";
import { TopImageModalWrapper } from "./TopImageModalWrapper";

export function LevelsInfoModal({
    isOpen,
    onClosed,
    presentingElement
}: BaseModalProps) {
    const { t } = useTranslation();

    const LEVEL_IDS = Object.keys(LEVEL_NAME_KEYS)
        .map(Number)
        .sort((a, b) => a - b) as number[];

    return (
        <TopImageModalWrapper
            isOpen={isOpen}
            onClosed={onClosed}
            presentingElement={presentingElement}
            title={t("profile.levels.title")}
            imgSrc="/assets/imgs/profile/levels_modal_cover.jpg"
        >
            <p className="paragraph secondary mb-30">
                {t("profile.levels.description")}
            </p>

            <div className="levels-info-table">
                {LEVEL_IDS.map((levelId, index) => {
                    const nameKey = LEVEL_NAME_KEYS[levelId];
                    const name = nameKey ? t(nameKey) : `Level ${levelId}`;
                    return (
                        <React.Fragment key={levelId}>
                            <div className="levels-info-table__row">
                                <span className="levels-info-table__level">
                                    {t("profile.levels.levelLabel")} {levelId}
                                </span>
                                <div className="levels-info-table__name-wrap">
                                    <span className="levels-info-table__name">
                                        {name}
                                    </span>
                                </div>
                            </div>
                            {index < LEVEL_IDS.length - 1 && (
                                <div
                                    className="levels-info-table__divider"
                                    aria-hidden="true"
                                />
                            )}
                        </React.Fragment>
                    );
                })}
            </div>
        </TopImageModalWrapper>
    );
}
