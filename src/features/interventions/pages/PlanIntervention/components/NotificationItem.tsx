import { IonIcon, IonItem, IonButton } from "@ionic/react";
import { trash, pencil } from "ionicons/icons";
import { useTranslation } from "react-i18next";
import { useLocale } from "../../../../../db/db-hooks";

export const NotificationItem = ({
    dayOfWeek,
    date,
    time,
    index,
    onDelete,
    onEdit
}: {
    dayOfWeek?: string | null;
    date?: string | null;
    time: string;
    index: number;
    onDelete: (index: number) => void;
    onEdit?: (index: number) => void;
}) => {
    const { t } = useTranslation();
    const { locale } = useLocale();

    return (
        <IonItem key={index} className="notification-item">
            <section className="record-item">
                <img src="/assets/imgs/biomarkers/record_icon.svg" alt="" />
                <div className="record-item-data">
                    <section className="texts">
                        {dayOfWeek && (
                            <span className="value">
                                {t("general.weekdaysShort." + dayOfWeek)}
                            </span>
                        )}
                        {date && (
                            <span className="value">
                                {new Date(date || "")
                                    .toLocaleDateString(locale, {
                                        month: "long",
                                        day: "numeric"
                                    })
                                    .toString()}
                            </span>
                        )}
                        {!dayOfWeek && !date && (
                            <span className="value">{time}</span>
                        )}
                        {(dayOfWeek || date) && (
                            <span className="date">{time}</span>
                        )}
                    </section>
                </div>
            </section>
            <div slot="end" className="actions">
                {onEdit && (
                    <IonButton
                        fill="clear"
                        onClick={() => onEdit(index)}
                        aria-label={t("planIntervention.editNotification")}
                    >
                        <IonIcon
                            color="medium"
                            icon={pencil}
                            className="edit-icon"
                        />
                    </IonButton>
                )}
                <IonButton
                    fill="clear"
                    // color="danger"
                    onClick={() => onDelete(index)}
                    aria-label={t("general.delete")}
                >
                    <IonIcon icon={trash} className="delete-icon" />
                </IonButton>
            </div>
        </IonItem>
    );
};
