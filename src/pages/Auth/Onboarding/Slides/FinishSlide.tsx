import { IonButton } from "@ionic/react";
import React, { useState } from "react";
import PrivacyPolicyModal from "../../../../components/Modals/PrivacyPolicyModal";
import { useTranslation } from "react-i18next";

type Slide5Props = {
    goToNextSlide: () => void;
    presentingElement?: HTMLElement | null;
    disabledSend: boolean;
};

function FinishSlide({
    goToNextSlide,
    presentingElement,
    disabledSend
}: Slide5Props) {
    const [isOpen, setIsOpen] = useState(false);
    const { t } = useTranslation();

    return (
        <>
            <div className="slide-content">
                <h1 className="section-headline">
                    {t("authPage.medicalLiability")}
                </h1>
                <p className="paragraph secondary">
                    {t("authPage.medicalLiabilityText")}{" "}
                    <span className="link" onClick={() => setIsOpen(true)}>
                        {t("authPage.privacyPolicy")}
                    </span>
                </p>
                <section className="sports-img-wrapper align-top">
                    {/* <img
                        className="sports-img"
                        src="/assets/imgs/auth/onboarding_liability.png"
                        alt=""
                    /> */}
                </section>

                <section className="full-height-slide"></section>
            </div>

            <IonButton
                className="button primary"
                type="submit"
                onClick={goToNextSlide}
                disabled={disabledSend}
            >
                {t("authPage.finishOnboarding")}
            </IonButton>
            <PrivacyPolicyModal
                isOpen={isOpen}
                onClosed={() => setIsOpen(false)}
                presentingElement={presentingElement}
            />
        </>
    );
}

export default FinishSlide;
