import {
    IonButtons,
    IonContent,
    IonHeader,
    IonPage,
    IonToolbar,
    useIonRouter
} from "@ionic/react";
import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";
import BackButton from "../../../../components/BackButton/BackButton";
import { useLocale } from "../../../../db/db-hooks";
import { StatusCard } from "../../../common/components/StatusCard/StatusCard";
import { useCurrentUser } from "../../../users/users-db-hooks";
import { InterventionIcon } from "../../components/InterventionIcon/InterventionIcon";
import { useNotSubscribedInterventions } from "../../interventions-db-hooks";
import {
    getInterventionDescription,
    getInterventionName
} from "../../interventions-utils";
import "./NewIntervention.scss";

const NewIntervention: React.FC = () => {
    const { t } = useTranslation();
    const { locale } = useLocale();
    const router = useIonRouter();
    const { user } = useCurrentUser();

    const { data: notSubscribedInterventions = [] } =
        useNotSubscribedInterventions(user?.id || "");

    const groupedByCategory = useMemo(() => {
        if (!notSubscribedInterventions) return {} as Record<string, any[]>;

        return notSubscribedInterventions.reduce<Record<string, any[]>>(
            (acc, item) => {
                const category = item.category ?? "uncategorized";
                if (!acc[category]) acc[category] = [];
                acc[category].push({ ...item });
                return acc;
            },
            {}
        );
    }, [notSubscribedInterventions]);

    return (
        <IonPage>
            <IonHeader>
                <IonToolbar>
                    <IonButtons slot="start">
                        <BackButton />
                    </IonButtons>
                </IonToolbar>
            </IonHeader>
            <IonContent className="new-intervention-page">
                <h1 className="headline-1">{t("newIntervention.title")}</h1>
                {!Object.entries(groupedByCategory).length && (
                    <StatusCard
                        title={t("newIntervention.emptyState.title")}
                        description={t(
                            "newIntervention.emptyState.description"
                        )}
                    />
                )}
                {Object.entries(groupedByCategory).map(
                    ([category, interventions], index) => (
                        <div key={index} className="category-section">
                            <h2 className="headline-2">
                                {t(`interventionsPage.categories.${category}`)}
                            </h2>

                            {interventions.map((intervention) => (
                                <div
                                    key={intervention.id}
                                    className="intervention-item clickable"
                                    role="button"
                                    tabIndex={0}
                                    onClick={() =>
                                        router.push(
                                            `/plan-intervention/${intervention.id}`
                                        )
                                    }
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter" || e.key === " ")
                                            router.push(
                                                `/plan-intervention/${intervention.id}`
                                            );
                                    }}
                                >
                                    <InterventionIcon
                                        icon={intervention.icon || ""}
                                    />

                                    <div className="intervention-data">
                                        <span className="name">
                                            {getInterventionName(
                                                intervention,
                                                locale
                                            )}
                                        </span>
                                        <p className="paragraph secondary">
                                            {getInterventionDescription(
                                                intervention,
                                                locale
                                            )}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )
                )}
            </IonContent>
        </IonPage>
    );
};

export default NewIntervention;
