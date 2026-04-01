import { useTranslation } from "react-i18next";
import { useLocale } from "../../../db/db-hooks";
import { InterventionIcon } from "../../../features/interventions/components/InterventionIcon/InterventionIcon";
import { InterventionModel } from "../../../features/interventions/interventions-db-schemas";
import { getInterventionName } from "../../../features/interventions/interventions-utils";
import "./RelatedActivities.scss";
import { IonIcon, useIonAlert, useIonRouter } from "@ionic/react";
import { helpCircle } from "ionicons/icons";

export const RelatedActivities = ({
    interventions
}: {
    interventions: InterventionModel[];
}) => {
    const { locale } = useLocale();
    const { t } = useTranslation();
    const router = useIonRouter();
    const [presentAlert] = useIonAlert();

    if (!interventions || interventions.length === 0) {
        return null;
    }

    const showRelatedActivitiesInfo = async () => {
        await presentAlert({
            header: t("biomarkersPage.relatedActivityTitle"),
            message: t("biomarkersPage.relatedActivityDescription"),
            buttons: [
                {
                    text: t("general.ok"),
                    role: "confirm"
                }
            ]
        });
    };

    const Activity = ({
        activity,
        locale
    }: {
        activity: InterventionModel;
        locale: string;
    }) => {
        return (
            <div
                className="activity-item"
                onClick={() => router.push(`/intervention/${activity.id}`)}
            >
                <section className="activity-details">
                    <InterventionIcon icon={activity.icon || ""} />
                    <span>{getInterventionName(activity, locale)}</span>
                </section>
                <section>
                    <img
                        src="/assets/icons/button/grey_right_arrow.svg"
                        alt=""
                    />
                </section>
            </div>
        );
    };

    return (
        <div className="related-activities">
            <div className="activity-header">
                <h2 className="headline-3">
                    {t("biomarkersPage.relatedActivities")}
                </h2>
                <IonIcon
                    icon={helpCircle}
                    className="help-icon"
                    onClick={() => showRelatedActivitiesInfo()}
                ></IonIcon>
            </div>

            <div className="activity-list">
                {interventions.map((activity, index) => (
                    <Activity key={index} activity={activity} locale={locale} />
                ))}
            </div>
        </div>
    );
};
