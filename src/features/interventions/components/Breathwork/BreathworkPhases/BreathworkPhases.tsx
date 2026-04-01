import { useTranslation } from "react-i18next";
import { BreathworkDurations } from "../../../interventions-types";
import "./BreathworkPhases.scss";

type BreathworkPhasesProps = {
    durations: BreathworkDurations;
};

export const BreathworkPhases = ({ durations }: BreathworkPhasesProps) => {
    const { t } = useTranslation();

    return (
        <div className="breathwork-phases">
            <div className="breathwork-phase inhale">
                <div className="breathwork-phase-label">
                    <span>{t("breathAnimation.inhale")}</span>
                </div>
                <img
                    src="/assets/icons/breathwork/inhale.svg"
                    className="breathwork-phase-icon"
                />
                <div className="breathwork-phase-duration">
                    <span>{durations.inhale}s</span>
                </div>
            </div>
            {durations.holdAfterInhale ? (
                <div className="breathwork-phase hold">
                    <div className="breathwork-phase-label">
                        <span>{t("breathAnimation.hold")}</span>
                    </div>
                    <img
                        src="/assets/icons/breathwork/hold.svg"
                        className="breathwork-phase-icon"
                    />
                    <div className="breathwork-phase-duration">
                        <span>{durations.holdAfterInhale}s</span>
                    </div>
                </div>
            ) : null}
            <div className="breathwork-phase exhale">
                <div className="breathwork-phase-label">
                    <span>{t("breathAnimation.exhale")}</span>
                </div>
                <img
                    src="/assets/icons/breathwork/exhale.svg"
                    className="breathwork-phase-icon"
                />
                <div className="breathwork-phase-duration">
                    <span>{durations.exhale}s</span>
                </div>
            </div>
            {durations.holdAfterExhale ? (
                <div className="breathwork-phase hold">
                    <div className="breathwork-phase-label">
                        <span>{t("breathAnimation.hold")}</span>
                    </div>
                    <img
                        src="/assets/icons/breathwork/hold.svg"
                        className="breathwork-phase-icon"
                    />
                    <div className="breathwork-phase-duration">
                        <span>{durations.holdAfterExhale}s</span>
                    </div>
                </div>
            ) : null}
        </div>
    );
};
