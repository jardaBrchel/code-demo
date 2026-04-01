import { useTranslation } from "react-i18next";
import { BaseModalProps } from "./modals.type";
import { TopImageModalWrapper } from "./TopImageModalWrapper";

export function DurabilityInfoModal({
    isOpen,
    onClosed,
    presentingElement
}: BaseModalProps) {
    const { t } = useTranslation();

    return (
        <TopImageModalWrapper
            isOpen={isOpen}
            onClosed={onClosed}
            presentingElement={presentingElement}
            title={t("durability.info.title")}
            imgSrc="/assets/imgs/home/durability_modal_cover.jpg"
        >
            <p className="paragraph secondary mb-30">
                {t("durability.info.intro")}
            </p>

            <h2 className="section-headline">
                {t("durability.info.compositionTitle")}
            </h2>

            <ul className="durability-composition-breakdown">
                <li className="durability-composition-breakdown__column">
                    <div
                        className="durability-composition-breakdown__bar"
                        aria-hidden="true"
                    />
                    <span className="durability-composition-breakdown__label">
                        {t("durability.info.breakdownBody")}
                    </span>
                    <span className="durability-composition-breakdown__percent">
                        {t("durability.info.percent20")}
                    </span>
                </li>
                <li className="durability-composition-breakdown__column">
                    <div
                        className="durability-composition-breakdown__bar"
                        aria-hidden="true"
                    />
                    <span className="durability-composition-breakdown__label">
                        {t("durability.info.breakdownMind")}
                    </span>
                    <span className="durability-composition-breakdown__percent">
                        {t("durability.info.percent20")}
                    </span>
                </li>
                <li className="durability-composition-breakdown__column">
                    <div
                        className="durability-composition-breakdown__bar"
                        aria-hidden="true"
                    />
                    <span className="durability-composition-breakdown__label">
                        {t("durability.info.breakdownBlood")}
                    </span>
                    <span className="durability-composition-breakdown__percent">
                        {t("durability.info.percent30")}
                    </span>
                </li>
                <li className="durability-composition-breakdown__column">
                    <div
                        className="durability-composition-breakdown__bar"
                        aria-hidden="true"
                    />
                    <span className="durability-composition-breakdown__label">
                        {t("durability.info.breakdownBreath")}
                    </span>
                    <span className="durability-composition-breakdown__percent">
                        {t("durability.info.percent30")}
                    </span>
                </li>
            </ul>

            <p className="paragraph secondary mb-30">
                {t("durability.info.weightsNote")}
            </p>
        </TopImageModalWrapper>
    );
}
