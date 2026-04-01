import { useState, useRef } from "react";
import { useTranslation } from "react-i18next";
import "./Co2ToleranceTest.scss";
import { IonButton } from "@ionic/react";
import VerticalSteps from "../VerticalSteps/VerticalSteps";
import { getBiomarkerName } from "../../features/biomarkers/biomarkers-utils";
import { BiomarkerId } from "../../features/biomarkers/biomarkers-types";
import { useAllBiomarkers } from "../../features/biomarkers/biomarkers-db-hooks";
import { useLocale } from "../../db/db-hooks";
import Notification from "../Notification/Notification";
import { CO2ToleranceHintModal } from "../Modals/CO2ToleranceHintModal";

interface Co2ToleranceTestProps {
    onSave: (holdTime: number | null) => void;
    onContinue?: () => void;
    inOnboarding?: boolean;
    isSaved?: boolean;
    presentingElement?: HTMLElement | null;
}

interface Co2ToleranceTriggerProps {
    onTestDone: (holdTime: number | null) => void;
    inOnboarding?: boolean;
    onIsHolding?: (isHolding: boolean) => void;
}

const Co2ToleranceTrigger = ({
    onTestDone,
    onIsHolding
}: Co2ToleranceTriggerProps) => {
    const { t } = useTranslation();
    const [holdTime, setHoldTime] = useState<number | null>(null);
    const isHoldingRef = useRef(false);
    const [isTriggerActive, setIsTriggerActive] = useState(false);

    const handleMouseDown = () => {
        setIsTriggerActive(true);
        onIsHolding?.(true);
        isHoldingRef.current = true;
        const startTime = Date.now();

        const interval = setInterval(() => {
            if (!isHoldingRef.current) {
                clearInterval(interval);
                const calculatedHoldTime = parseFloat(
                    ((Date.now() - startTime) / 1000).toFixed(1)
                );
                setHoldTime(calculatedHoldTime);
                onTestDone(calculatedHoldTime);
            }
        }, 100);
    };

    const handleMouseUp = () => {
        isHoldingRef.current = false;
        setTimeout(() => {
            onIsHolding?.(false);
        }, 100);
    };

    const resetTest = () => {
        setIsTriggerActive(false);
        setHoldTime(null);
        onTestDone(null);
    };

    return (
        <div className="co2-tolerance-test">
            {holdTime === null ? (
                <>
                    <section
                        className={`thumb-trigger ${isTriggerActive ? "holding" : ""}`}
                        data-test="co2-tolerance-trigger"
                    >
                        <div
                            className="touch-area"
                            onMouseDown={handleMouseDown}
                            onMouseUp={handleMouseUp}
                            onTouchStart={handleMouseDown}
                            onTouchEnd={handleMouseUp}
                        ></div>
                        <img
                            src="/assets/imgs/breathing/fingerprint.svg"
                            alt=""
                            onMouseDown={(e) => e.preventDefault()}
                        />
                    </section>
                    <p className="paragraph instructions">
                        {t("authPage.co2Tolerance.instructions")}
                    </p>
                </>
            ) : (
                <>
                    <p className="result" data-test="co2-tolerance-result">
                        {holdTime}
                    </p>
                    <p className="result-units">{t("general.seconds")}</p>
                    <button
                        onClick={resetTest}
                        data-test="co2-tolerance-retest-button"
                    >
                        {t("authPage.co2Tolerance.wantToREtest")}{" "}
                        {t("authPage.co2Tolerance.clickHere")}
                    </button>
                </>
            )}
        </div>
    );
};

function Co2ToleranceTest({
    onSave,
    inOnboarding = false,
    isSaved = false,
    onContinue,
    presentingElement
}: Co2ToleranceTestProps) {
    const { t } = useTranslation();
    const [holdTime, setHoldTime] = useState<number | null>(null);
    const [isHoldingTrigger, setIsHoldingTrigger] = useState(false);
    const [isCO2ModalOpen, setIsCO2ModalOpen] = useState(false);
    const { data: biomarkers = [] } = useAllBiomarkers();
    const { locale } = useLocale();

    const co2tolerance = biomarkers.find(
        (b) => b.id === BiomarkerId.CO2Tolerance
    );
    return (
        <>
            <div className="aac-form co2-tolerance-form">
                <section className="top">
                    {!inOnboarding && co2tolerance && (
                        <h1 className="headline-1">
                            {getBiomarkerName(co2tolerance, locale)}
                        </h1>
                    )}
                    {inOnboarding && !holdTime && !isHoldingTrigger && (
                        <div
                            className="hint-section"
                            onClick={() => setIsCO2ModalOpen(true)}
                            data-test="co2-tolerance-next-button"
                        >
                            <span className="header">
                                {t("authPage.co2Tolerance.hintModal.title")}
                            </span>
                            <span className="subheader">
                                {t("authPage.co2Tolerance.hintModal.subtitle")}
                            </span>
                            <img
                                src="/assets/imgs/onboarding/blue_questionmark.svg"
                                alt=""
                            />
                        </div>
                    )}

                    {!holdTime && !isHoldingTrigger && (
                        <VerticalSteps
                            steps={[
                                t("authPage.co2Tolerance.step1"),
                                t("authPage.co2Tolerance.step2"),
                                t("authPage.co2Tolerance.step3")
                            ]}
                        />
                    )}

                    {isHoldingTrigger && (
                        <div className="test-in-progress">
                            <div className="dot-spin"></div>
                            <p className="paragraph secondary">
                                {t(
                                    "authPage.co2Tolerance.instructionsDuringTest"
                                )}
                            </p>
                        </div>
                    )}

                    {holdTime !== null && (
                        <Notification
                            message={t("authPage.co2Tolerance.badTechnique")}
                            type="blue"
                        />
                    )}
                </section>
                <section className="bottom">
                    {!isSaved && (
                        <>
                            <Co2ToleranceTrigger
                                onTestDone={(holdTime) => {
                                    setHoldTime(holdTime);
                                }}
                                inOnboarding={inOnboarding}
                                onIsHolding={(isHolding: boolean) =>
                                    setIsHoldingTrigger(isHolding)
                                }
                            />
                            {holdTime !== null && (
                                <IonButton
                                    className="button primary"
                                    type="submit"
                                    onClick={() => onSave(holdTime)}
                                    data-test="co2-tolerance-save-button"
                                >
                                    {t("general.save")}
                                </IonButton>
                            )}
                        </>
                    )}

                    {isSaved && (
                        <section className="success">
                            <img
                                src="/assets/icons/list/green_check.svg"
                                alt=""
                            />
                            <p className="paragraph secondary">
                                {t("authPage.co2Tolerance.successfullySaved")}
                            </p>
                            <IonButton
                                className="button primary"
                                type="submit"
                                onClick={() => onContinue?.()}
                                data-test="co2-tolerance-next-button"
                            >
                                {t("general.next")}
                            </IonButton>
                        </section>
                    )}
                </section>
            </div>
            <CO2ToleranceHintModal
                isOpen={isCO2ModalOpen}
                onClosed={() => setIsCO2ModalOpen(false)}
                presentingElement={presentingElement}
            />
        </>
    );
}

export default Co2ToleranceTest;
