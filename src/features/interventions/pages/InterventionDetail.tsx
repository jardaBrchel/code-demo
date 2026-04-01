import {
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonIcon,
    IonPage,
    IonToolbar,
    useIonAlert,
    useIonRouter
} from "@ionic/react";
import { helpCircle, pencil, trashSharp } from "ionicons/icons";
import React, { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { RouteComponentProps } from "react-router";
import BackButton from "../../../components/BackButton/BackButton";
import { useLocale } from "../../../db/db-hooks";
import { forceSyncDb } from "../../../db/db-sync/db-sync";
import { SyncTaskKey } from "../../../db/db-sync/db-sync-types";
import { BreathworkInstructions } from "../components/Breathwork/BreathworkInstructions/BreathworkInstructions";
import { InterventionPlanDetails } from "../components/InterventionPlanDetails/InterventionPlanDetails";
import { InterventionsControl } from "../components/InterventionsControl/InterventionsControl";
import { InterventionsInstructionsModal } from "../components/InterventionsInstructionsModal/InterventionsInstructionsModal";
import {
    useActivePlanByInterventionId,
    useInterventionById,
    useInterventionPlanActivities
} from "../interventions-db-hooks";
import { updateInterventionPlan } from "../interventions-db-queries";
import {
    InterventionCategory,
    InterventionPlanStatus
} from "../interventions-types";
import {
    getInterventionDescription,
    getInterventionInstructions,
    getInterventionName
} from "../interventions-utils";
import { getInterventionProgress } from "../utils/getInterventionProgress";
import "./InterventionDetail.scss";
import { InterventionIcon } from "../components/InterventionIcon/InterventionIcon";

type InterventionDetailProps = RouteComponentProps<{
    id: string;
}>;

const InterventionDetail: React.FC<InterventionDetailProps> = ({
    match: { params }
}) => {
    const page = useRef(null);
    const router = useIonRouter();

    const [presentAlert] = useIonAlert();
    const [isInstructionsModalOpen, setIsInstructionsModalOpen] =
        useState(false);

    const { t } = useTranslation();
    const { locale } = useLocale();

    const { data: intervention } = useInterventionById(params.id);
    const { data: activePlan } = useActivePlanByInterventionId(params.id);
    const { data: activities } = useInterventionPlanActivities(
        activePlan?.id ?? ""
    );

    const handleDeactivate = () => {
        const presentConfirmationAlert = () => {
            presentAlert({
                header: t("interventionDetail.deactivateIntervention"),
                message: t("interventionDetail.reallyDeactivateIntervention"),
                buttons: [
                    {
                        text: t("general.no"),
                        role: "cancel"
                    },
                    {
                        text: t("general.yes"),
                        role: "confirm",
                        cssClass: "danger",
                        handler: async () => {
                            if (!activePlan) {
                                return;
                            }

                            updateInterventionPlan({
                                id: activePlan.id,
                                status: InterventionPlanStatus.Cancelled
                            });

                            forceSyncDb({
                                taskKeys: [
                                    SyncTaskKey.SYNC_INTERVENTION_ACTIVITIES
                                ]
                            });

                            if (router.canGoBack()) {
                                router.goBack();
                            } else {
                                router.push("/interventions", "none");
                            }
                        }
                    }
                ]
            });
        };

        presentConfirmationAlert();
    };

    if (!intervention) {
        return null;
    }

    const interventionName = getInterventionName(intervention, locale);
    const interventionInstructions = getInterventionInstructions(
        intervention,
        locale
    );

    const formattedInstructions = interventionInstructions
        .split("\n")
        .map((line, index) => (
            <p key={index} className="paragraph">
                {line}
            </p>
        ));

    const goToEditIntervention = () => {
        router.push(`/edit-intervention/${intervention.id}`, "forward");
    };

    const goToActivityPlanning = () => {
        router.push(`/plan-intervention/${intervention.id}`, "forward");
    };

    return (
        <IonPage className="intervention-detail-page" ref={page}>
            <IonHeader>
                <IonToolbar>
                    <IonButtons slot="start">
                        <BackButton />
                    </IonButtons>
                    {!!activePlan && (
                        <IonButtons slot="end">
                            <IonIcon
                                icon={pencil}
                                className="edit-icon"
                                onClick={() => goToEditIntervention()}
                            ></IonIcon>
                            <IonIcon
                                icon={helpCircle}
                                className="help-icon"
                                onClick={() => setIsInstructionsModalOpen(true)}
                            ></IonIcon>
                        </IonButtons>
                    )}
                </IonToolbar>
            </IonHeader>
            <IonContent className="intervention-detail-content">
                <div className="intervention-header">
                    <h1 className="headline-1">{interventionName}</h1>
                </div>

                <div className="intervention-content">
                    {activePlan ? (
                        <div className="interventions-control-section">
                            <InterventionsControl
                                plan={activePlan}
                                intervention={intervention}
                            />
                        </div>
                    ) : null}

                    {activePlan ? (
                        <div className="subscription-section">
                            <InterventionPlanDetails
                                progress={getInterventionProgress({
                                    plan: activePlan,
                                    activities: activities ?? []
                                })}
                            />
                            <IonButton
                                className="button outlined"
                                onClick={handleDeactivate}
                                expand="block"
                            >
                                <IonIcon
                                    className="icon danger"
                                    slot="start"
                                    ios={trashSharp}
                                    md={trashSharp}
                                ></IonIcon>
                                {t("interventionDetail.unsubscribe")}
                            </IonButton>
                        </div>
                    ) : null}
                    {!activePlan && (
                        <>
                            <div className="no-active-plan">
                                <InterventionIcon
                                    icon={intervention.icon || ""}
                                />
                                <h3 className="headline-3">
                                    {getInterventionDescription(
                                        intervention,
                                        locale
                                    )}
                                </h3>
                                <p className="paragraph secondary">
                                    {getInterventionInstructions(
                                        intervention,
                                        locale
                                    )}
                                </p>
                                <IonButton
                                    className="button primary"
                                    type="submit"
                                    data-test="plan-intervention-submit"
                                    onClick={goToActivityPlanning}
                                >
                                    {t("interventionDetail.gotoPlanSetup")}
                                </IonButton>
                            </div>
                        </>
                    )}
                </div>
            </IonContent>
            <InterventionsInstructionsModal
                isOpen={isInstructionsModalOpen}
                onClosed={() => setIsInstructionsModalOpen(false)}
                presentingElement={page.current}
                interventionName={interventionName}
                interventionInstructions={
                    intervention.category ===
                    InterventionCategory.Breathwork ? (
                        <BreathworkInstructions
                            text={formattedInstructions}
                            config={
                                activePlan?.userConfig ?? intervention.config
                            }
                        />
                    ) : (
                        formattedInstructions
                    )
                }
                relatedBiomarkers={intervention.interventionsToBiomarkers || []}
                interventionIcon={intervention.icon}
            />
        </IonPage>
    );
};

export default InterventionDetail;
