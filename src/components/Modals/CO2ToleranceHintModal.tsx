import { useTranslation } from "react-i18next";
import { BaseModalProps } from "./modals.type";
import { TopImageModalWrapper } from "./TopImageModalWrapper";

export function CO2ToleranceHintModal({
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
            title={t("authPage.co2Tolerance.hintModal.title")}
            imgSrc="/assets/imgs/onboarding/aac_onboarding_co2.jpg"
        >
            <p className="paragraph secondary mb-30">
                {t("authPage.co2Tolerance.hintModal.description")}:
            </p>

            <h3 className="section-headline">
                {t("authPage.co2Tolerance.hintModal.subTitle1")}
            </h3>
            <p className="paragraph secondary">
                {t("authPage.co2Tolerance.hintModal.text1")}
            </p>
        </TopImageModalWrapper>
    );
}
