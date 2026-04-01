import {
    IonButtons,
    IonContent,
    IonHeader,
    IonList,
    IonPage,
    IonRefresher,
    IonRefresherContent,
    IonToolbar,
    useIonRouter
} from "@ionic/react";
import React, { Fragment, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { forceSyncDb } from "../../../db/db-sync/db-sync";
import { SyncTaskKey } from "../../../db/db-sync/db-sync-types";
import { SectionLoading } from "../../common/components/SectionLoading/SectionLoading";
import { StatusCard } from "../../common/components/StatusCard/StatusCard";
import { useCurrentUser } from "../../users/users-db-hooks";
import { InterventionCard } from "../components/InterventionCard/InterventionCard";
import { useSubscribedInterventions } from "../interventions-db-hooks";
import { SubscribedInterventionModel } from "../interventions-db-schemas";
import { getInterventionProgress } from "../utils/getInterventionProgress";
import "./Interventions.scss";
import BackButton from "../../../components/BackButton/BackButton";

type IntervetionsListProps = {
    interventions: SubscribedInterventionModel[];
};

const IntervetionsList = ({ interventions }: IntervetionsListProps) => {
    const router = useIonRouter();

    const handleInterventionClick = (interventionId: string) => {
        router.push(`/intervention/${interventionId}`, "forward");
    };

    const orderedItems = useMemo(() => {
        const items = interventions.map((intervention) => {
            return {
                intervention,
                progress: getInterventionProgress({
                    plan: intervention.plan,
                    activities: intervention.activities
                })
            };
        });

        const isDone = (item: (typeof items)[number]) => {
            return (
                item.progress.periodCompleted >= item.progress.periodExpected
            );
        };

        return items.sort((a, b) => {
            if (isDone(a) && !isDone(b)) {
                return 1;
            }

            if (!isDone(a) && isDone(b)) {
                return -1;
            }

            return (
                a.progress.periodEndAt.getTime() -
                b.progress.periodEndAt.getTime()
            );
        });
    }, [interventions]);

    console.log(orderedItems);

    return (
        <Fragment>
            <IonList className="interventions-list" lines="none">
                {orderedItems.map((item) => {
                    return (
                        <InterventionCard
                            key={item.intervention.id}
                            intervention={item.intervention}
                            expectedCount={item.progress.periodExpected}
                            completedCount={item.progress.periodCompleted}
                            dueDate={item.progress.periodEndAt}
                            period={item.progress.period}
                            onClick={() =>
                                handleInterventionClick(item.intervention.id)
                            }
                        />
                    );
                })}
            </IonList>
        </Fragment>
    );
};
const Interventions: React.FC = () => {
    const router = useIonRouter();
    const { t } = useTranslation();
    const { user } = useCurrentUser();

    const {
        data: subscribedInterventions = [],
        isLoading: isLoadingSubscribedInterventions
    } = useSubscribedInterventions(user?.id || "");

    const handleRefresh = async (event: CustomEvent) => {
        forceSyncDb({
            taskKeys: [
                SyncTaskKey.SYNC_INTERVENTIONS,
                SyncTaskKey.SYNC_INTERVENTION_PLANS
            ],
            onFinished: () => {
                (event.target as HTMLIonRefresherElement).complete();
            }
        });
    };

    const handleAddIntervention = () => {
        router.push("/add-intervention", "forward");
    };

    return (
        <IonPage>
            <IonHeader>
                <IonToolbar>
                    <IonButtons slot="start">
                        <BackButton />
                    </IonButtons>
                </IonToolbar>
            </IonHeader>
            <IonContent className="interventions-page">
                <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
                    <IonRefresherContent></IonRefresherContent>
                </IonRefresher>

                <section className="header-with-button">
                    <h1 className="headline-1">
                        {t("interventionsPage.title")}
                    </h1>
                    {!!subscribedInterventions.length && (
                        <img
                            src="/assets/imgs/biomarkers/add_new_icon.svg"
                            alt=""
                            onClick={handleAddIntervention}
                        />
                    )}
                </section>

                {isLoadingSubscribedInterventions ? (
                    <SectionLoading type="card" />
                ) : subscribedInterventions.length ? (
                    <IntervetionsList interventions={subscribedInterventions} />
                ) : (
                    <StatusCard
                        title={t("interventionsPage.emptyState.title")}
                        description={t(
                            "interventionsPage.emptyState.description"
                        )}
                        button={{
                            text: t("interventionsPage.emptyState.addButton"),
                            onClick: handleAddIntervention
                        }}
                    />
                )}
            </IonContent>
        </IonPage>
    );
};

export default Interventions;
