import React, { useEffect, useState } from "react";
import {
    IonButton,
    IonContent,
    IonModal,
    IonSelect,
    IonSelectOption,
    IonDatetimeButton,
    IonDatetime,
    IonLabel
} from "@ionic/react";
import "../PlanIntervention.scss";
import { useTranslation } from "react-i18next";
import { useLocale } from "../../../../../db/db-hooks";
import { match } from "ts-pattern";
import DatePickerModal from "../../../../../components/Modals/DatePickerModal";

interface NotificationData {
    dayOfWeek?: string;
    time: string;
    date?: string;
}

interface NotificationModalProps {
    isOpen: boolean;
    onDismiss: (data?: NotificationData) => void;
    timePeriod: string;
    startDate: string;
    // When provided, the modal acts in "edit" mode and pre-fills with this notification's values
    initialNotification?: NotificationData | null;
}

const NotificationModal: React.FC<NotificationModalProps> = ({
    isOpen,
    onDismiss,
    timePeriod,
    startDate,
    initialNotification
}) => {
    const { t, i18n } = useTranslation();
    const [dayOfWeek, setDayOfWeek] = useState<string>("mo");
    const [time, setTime] = useState<string>("08:00");
    const [date, setDate] = useState<string | undefined>(
        startDate || undefined
    );
    const { locale } = useLocale();
    const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);

    // Detect 24h vs 12h based on current app locale (from useLocale hook)
    const is24Hour = React.useMemo(() => {
        try {
            return !new Intl.DateTimeFormat(locale || "en", {
                hour: "numeric"
            }).resolvedOptions().hour12;
        } catch {
            return true; // fallback to 24h
        }
    }, [locale]);

    const days = React.useMemo(
        () => [
            { value: "mo", label: t("general.weekdaysShort.mo") },
            { value: "tu", label: t("general.weekdaysShort.tu") },
            { value: "we", label: t("general.weekdaysShort.we") },
            { value: "th", label: t("general.weekdaysShort.th") },
            { value: "fr", label: t("general.weekdaysShort.fr") },
            { value: "sa", label: t("general.weekdaysShort.sa") },
            { value: "su", label: t("general.weekdaysShort.su") }
        ],
        [t]
    );

    const handleTimeChange = (val: string | string[] | null | undefined) => {
        if (!val) return;
        if (Array.isArray(val)) {
            val = val[0];
        }
        let result = val;
        if (val.includes("T")) {
            const timePart = val.split("T")[1];
            result = timePart.slice(0, 5);
        } else if (val.length >= 5) {
            result = val.slice(0, 5);
        }
        setTime(result);
    };

    // Reset or prefill when modal opens
    useEffect(() => {
        if (isOpen) {
            if (initialNotification) {
                setDayOfWeek(initialNotification.dayOfWeek || "mo");
                setTime(initialNotification.time || "08:00");
                setDate(initialNotification.date || startDate || undefined);
            } else {
                setDayOfWeek("mo");
                setTime("08:00");
                setDate(startDate || undefined);
            }
        }
    }, [isOpen, initialNotification, startDate]);

    const DayRow = () => {
        const pageContent = match(timePeriod)
            .with("week", () => (
                <div className="form-row">
                    <section className="label"> {t("general.day")} </section>
                    <section className="input day">
                        <IonSelect
                            interface="popover"
                            value={dayOfWeek}
                            onIonChange={(e) => setDayOfWeek(e.detail.value)}
                            okText={t("general.ok")}
                            cancelText={t("general.cancel")}
                        >
                            {days.map((d) => (
                                <IonSelectOption key={d.value} value={d.value}>
                                    {d.label}
                                </IonSelectOption>
                            ))}
                        </IonSelect>
                    </section>
                </div>
            ))
            .with("day", () => <></>)
            .otherwise(() => (
                <div className="form-row">
                    <section className="label"> {t("general.date")} </section>
                    <section className="input">
                        <IonLabel
                            onClick={() => setIsDatePickerOpen(true)}
                            className="date-label"
                            slot={"end"}
                        >
                            {new Date(date || "")
                                .toLocaleDateString(locale, {
                                    month: "long",
                                    day: "numeric"
                                })
                                .toString()}
                        </IonLabel>
                    </section>
                </div>
            ));

        return pageContent;
    };

    const TimeRow = () => {
        return (
            <div className="form-row">
                <section className="label"> {t("general.time")} </section>
                <section className="input time-picker-inline">
                    <IonDatetimeButton datetime="timePicker" />
                    <IonModal keepContentsMounted={true} mode="ios">
                        <IonDatetime
                            id="timePicker"
                            presentation="time"
                            value={time}
                            hourCycle={is24Hour ? "h23" : "h12"}
                            locale={i18n.language}
                            showDefaultButtons={true}
                            doneText={t("general.ok") || "OK"}
                            cancelText={t("general.cancel") || "Cancel"}
                            onIonChange={(e) =>
                                handleTimeChange(e.detail.value)
                            }
                        />
                    </IonModal>
                </section>
            </div>
        );
    };

    const handleSave = () => {
        onDismiss({
            dayOfWeek: timePeriod === "week" ? dayOfWeek : undefined,
            date: ["month", "year"].includes(timePeriod) ? date : undefined,
            time
        });
    };

    const handleDateChange = (date: string | null) => {
        setDate(date || undefined);
        setIsDatePickerOpen(false);
    };

    return (
        <IonModal
            isOpen={isOpen}
            canDismiss={true}
            className="floating-modal notification-modal"
            onDidDismiss={() => onDismiss(undefined)}
        >
            <IonContent className="ion-padding centered" scrollY={false}>
                <img
                    src="/assets/icons/modals/close_white.svg"
                    alt=""
                    className="close-btn"
                    onClick={() => onDismiss(undefined)}
                />
                <div className="notification-modal-content">
                    <h3 className="headline-3">
                        {initialNotification
                            ? t("planIntervention.editNotification")
                            : t("planIntervention.addNotification")}
                    </h3>
                    <div className="form">
                        <DayRow />
                        <TimeRow />
                    </div>

                    <div className="modal-actions">
                        <IonButton className="primary" onClick={handleSave}>
                            {initialNotification
                                ? t("general.save") || "Save"
                                : t("general.add")}
                        </IonButton>
                    </div>
                </div>
            </IonContent>
            {isDatePickerOpen && (
                <DatePickerModal
                    onSaved={(date) => {
                        handleDateChange(date);
                    }}
                    isOpen={isDatePickerOpen}
                    onClosed={() => setIsDatePickerOpen(false)}
                    initialDate={startDate || new Date().toISOString()}
                    title={t("planIntervention.notificationDate")}
                    min={startDate || new Date().toISOString()}
                    max={
                        timePeriod === "month"
                            ? new Date(
                                  new Date(startDate).setMonth(
                                      new Date(startDate).getMonth() + 1
                                  )
                              ).toISOString()
                            : timePeriod === "year"
                              ? new Date(
                                    new Date(startDate).setFullYear(
                                        new Date(startDate).getFullYear() + 1
                                    )
                                ).toISOString()
                              : undefined
                    }
                />
            )}
        </IonModal>
    );
};

export default NotificationModal;
