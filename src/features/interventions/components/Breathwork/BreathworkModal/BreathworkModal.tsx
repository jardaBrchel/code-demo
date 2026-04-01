import {
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonPage,
    IonSpinner,
    IonTitle,
    IonToolbar
} from "@ionic/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { match, P } from "ts-pattern";
import { ModalWithResultProps } from "../../../../../components/Modals/modals.type";
import { StatusCard } from "../../../../common/components/StatusCard/StatusCard";
import { BreathworkConfig } from "../../../interventions-types";

import { WarningBanner } from "../../../../../components/WarningBanner/WarningBanner";
import { useLocale } from "../../../../../db/db-hooks";
import { DisclaimerBanner } from "../../../../disclaimers/components/DisclaimerForm/DisclaimerForm";
import { useLatestDisclaimerByTypeWithAcceptance } from "../../../../disclaimers/disclaimers-db-hooks";
import { createDisclaimerAcceptance } from "../../../../disclaimers/disclaimers-db-queries";
import { disclaimerTypeEnum } from "../../../../disclaimers/disclaimers-db-schemas";
import {
    getDisclaimerCheckbox,
    getDisclaimerDescription,
    getDisclaimerTitle
} from "../../../../disclaimers/disclaimers-utils";
import { getBreathworkTotalDuration } from "../../../interventions-utils";
import { BreathworkPhases } from "../BreathworkPhases/BreathworkPhases";
import { BreathworkTraining } from "../BreathworkTraining/BreathworkTraining";
import "./BreathworkModal.scss";

type BreathworkStatus =
    | "loading"
    | "disclaimer-required"
    | "ready"
    | "in-progress"
    | "finished";

type BreathworkModalProps = ModalWithResultProps & {
    config: BreathworkConfig;
    title?: string;
    onFinished: () => void;
};

export const BreathworkModal = ({
    onClosed,
    onFinished,
    config,
    title
}: BreathworkModalProps) => {
    const { t } = useTranslation();
    const { locale } = useLocale();

    const [status, setStatus] = useState<BreathworkStatus>("loading");

    const onFinishedRef = useRef(onFinished);
    onFinishedRef.current = onFinished;

    const duration = useMemo(() => {
        const totalDuration = getBreathworkTotalDuration(config);
        const minutes = totalDuration / 60;

        return Math.round(minutes * 10) / 10;
    }, [config]);

    const { data: disclaimer, isLoading: isLoadingDisclaimer } =
        useLatestDisclaimerByTypeWithAcceptance(
            disclaimerTypeEnum.Enum.breathwork_safety
        );

    const onAcceptDisclaimer = () => {
        if (!disclaimer?.id) {
            return;
        }

        createDisclaimerAcceptance({
            disclaimerId: disclaimer?.id
        });

        setStatus("ready");
    };

    useEffect(() => {
        if (isLoadingDisclaimer) {
            setStatus("loading");
            return;
        }

        if (disclaimer && disclaimer.acceptances.length === 0) {
            setStatus("disclaimer-required");
            return;
        }

        setStatus("ready");
    }, [isLoadingDisclaimer, disclaimer]);

    return (
        <IonPage className="breathwork-modal">
            <IonHeader>
                <IonToolbar className="toolbar">
                    <IonButtons slot="start">
                        <IonButton onClick={() => onClosed("cancel")}>
                            <img
                                src="/assets/icons/modals/close_cross.svg"
                                alt=""
                                className="close-btn"
                                onClick={() => onClosed("cancel")}
                            />
                        </IonButton>
                    </IonButtons>
                    <IonTitle>
                        {title ?? t("interventions.breathwork.title")}
                    </IonTitle>
                </IonToolbar>
            </IonHeader>
            <IonContent className="ion-padding">
                <div className="breathwork-modal-content">
                    {match({ status, disclaimer })
                        .with({ status: "loading" }, () => (
                            <div className="breathwork-modal-content-loading">
                                <IonSpinner />
                            </div>
                        ))
                        .with(
                            {
                                status: "disclaimer-required",
                                disclaimer: P.not(P.nullish)
                            },
                            (input) => (
                                <div className="breathwork-modal-content-disclaimer-required">
                                    <DisclaimerBanner
                                        title={getDisclaimerTitle(
                                            input.disclaimer,
                                            locale
                                        )}
                                        description={getDisclaimerDescription(
                                            input.disclaimer,
                                            locale
                                        )}
                                        checkboxLabel={getDisclaimerCheckbox(
                                            input.disclaimer,
                                            locale
                                        )}
                                        onAccept={onAcceptDisclaimer}
                                    />
                                </div>
                            )
                        )

                        .with({ status: "in-progress" }, () => (
                            <BreathworkTraining
                                config={config}
                                onFinish={() => {
                                    onFinishedRef.current();
                                    setStatus("finished");
                                }}
                                onClose={() => onClosed("cancel")}
                            />
                        ))
                        .with({ status: "finished" }, () => (
                            <div className="breathwork-modal-content-finished">
                                <StatusCard
                                    title={t(
                                        "interventionDetail.congratulations"
                                    )}
                                    description={t(
                                        "interventionDetail.congratulationsDescriptionBreathwork"
                                    )}
                                    icon="/assets/icons/list/green_check.svg"
                                    iconClassName="large"
                                    button={
                                        <IonButton
                                            className="button primary"
                                            onClick={() => onClosed("finished")}
                                            expand="block"
                                        >
                                            {t("general.close")}
                                        </IonButton>
                                    }
                                />
                            </div>
                        ))
                        .otherwise(() => (
                            <div className="breathwork-modal-content-ready">
                                <div className="instructions">
                                    <p className="description">
                                        {t(
                                            "interventionDetail.breathworkInstructions"
                                        )}
                                    </p>
                                    <BreathworkPhases
                                        durations={config.breathwork.durations}
                                    />
                                    <div className="total-duration">
                                        {t(
                                            "interventionDetail.totalDurationMin",
                                            {
                                                duration: duration
                                            }
                                        )}
                                    </div>
                                </div>

                                <WarningBanner
                                    message={t(
                                        "interventions.breathwork.safetyWarning"
                                    )}
                                />

                                <IonButton
                                    className="button primary"
                                    expand="block"
                                    onClick={() => setStatus("in-progress")}
                                >
                                    {t("general.start")}
                                </IonButton>
                            </div>
                        ))}
                </div>
            </IonContent>
        </IonPage>
    );
};
