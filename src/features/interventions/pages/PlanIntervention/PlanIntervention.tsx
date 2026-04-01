import {
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonList,
    IonPage,
    IonToolbar,
    useIonLoading,
    useIonAlert,
    useIonRouter
} from "@ionic/react";
import React, { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import BackButton from "../../../../components/BackButton/BackButton";
import { useInterventionById } from "../../interventions-db-hooks";
import { useTranslation } from "react-i18next";
import {
    getInterventionDescription,
    getInterventionInstructions,
    getInterventionName
} from "../../interventions-utils";
import { useLocale } from "../../../../db/db-hooks";
import { useForm } from "react-hook-form";
import FormDatepicker from "../../../../components/Form/FormDatepicker";
import { FormSelect } from "../../../../components/Form/FormSelect";
import FormInput from "../../../../components/Form/FormInput";
import "./PlanIntervention.scss";
import NotificationModal from "./components/NotificationModal";
import { NotificationItem } from "./components/NotificationItem";
import { FrequencyPeriod } from "../../../common/common-types";
import { InterventionsInstructionsModal } from "../../components/InterventionsInstructionsModal/InterventionsInstructionsModal";
import {
    createInterventionNotification,
    createInterventionPlan
} from "../../interventions-db-queries";
import { SyncTaskKey } from "../../../../db/db-sync/db-sync-types";
import { forceSyncDb } from "../../../../db/db-sync/db-sync";
import { useCurrentUser } from "../../../users/users-db-hooks";
import { v4 as uuidv4 } from "uuid";
import {
    InterventionCategory,
    InterventionPlanStatus
} from "../../interventions-types";
import { BreathworkInstructions } from "../../components/Breathwork/BreathworkInstructions/BreathworkInstructions";
import Notification from "../../../../components/Notification/Notification";
import { usePushNotifications } from "../../../../hooks/usePushNotifications";

const PlanIntervention: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const { data: intervention } = useInterventionById(id);
    const { t } = useTranslation();
    const { locale } = useLocale();
    const router = useIonRouter();
    const page = useRef(null);
    const { user: currentUser } = useCurrentUser();
    const { registerNotifications, requestPermissions, checkForPermissions } =
        usePushNotifications();
    const [presentAlert] = useIonAlert();

    const [loadingPresent, loadingDismiss] = useIonLoading();
    const todayIso = React.useMemo(() => new Date().toISOString(), []);
    const { register, handleSubmit, control, formState, watch, setValue } =
        useForm({
            mode: "onChange",
            reValidateMode: "onBlur",
            defaultValues: {
                startDate: todayIso,
                timePeriod: "week",
                count: 1
            }
        });
    const { errors } = formState;
    const [notifications, setNotifications] = useState<
        Array<{ dayOfWeek?: string; time: string; date?: string }>
    >([]);
    const [isNotificationModalOpen, setIsNotificationModalOpen] =
        useState(false);
    const [isInstructionsModalOpen, setIsInstructionsModalOpen] =
        useState(false);
    const [editingNotificationIndex, setEditingNotificationIndex] = useState<
        number | null
    >(null);
    const [hasPermissions, setHasPermissions] = useState<boolean>(false);

    const timePeriod = watch("timePeriod");
    const startDate = watch("startDate");
    const count = watch("count");

    const updateCountFromEvent = (e: CustomEvent) => {
        const val = (e as any).detail?.value;
        const next =
            val === "" || val === null || val === undefined
                ? undefined
                : Number(val);
        setValue("count", next as any, {
            shouldDirty: true,
            shouldValidate: true,
            shouldTouch: true
        });
    };

    useEffect(() => {
        const init = async () => {
            const hasPermission = await checkForPermissions();
            setHasPermissions(hasPermission);
            if (!hasPermission) {
                registerNotifications(true);
            }
        };
        void init();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        setNotifications([]);
    }, [timePeriod]);

    const openInstructions = () => {
        setIsInstructionsModalOpen(true);
    };

    const openAddNotification = async () => {
        if (!hasPermissions) {
            const granted = await requestPermissions();
            setHasPermissions(granted);
            if (!granted) {
                await presentAlert({
                    header: t("planIntervention.allowTitle"),
                    message: t("planIntervention.allowMessage"),
                    buttons: [
                        {
                            text: t("general.ok"),
                            role: "confirm"
                        }
                    ]
                });
                return;
            }
        }
        setEditingNotificationIndex(null);
        setIsNotificationModalOpen(true);
    };

    const openEditNotification = (index: number) => {
        setEditingNotificationIndex(index);
        setIsNotificationModalOpen(true);
    };

    const onSubmit = async (data: {
        count: number;
        timePeriod: string;
        startDate: string;
    }) => {
        loadingPresent({
            message: t("planIntervention.savingPlan") + "...",
            cssClass: "aac-loading"
        });

        const planId = uuidv4();

        createInterventionPlan({
            id: planId,
            interventionId: String(id),
            frequencyCount: Number(data.count),
            frequencyPeriod: data.timePeriod as FrequencyPeriod,
            startedAt: data.startDate,
            status: InterventionPlanStatus.Active,
            userConfig: {},
            userId: String(currentUser?.id)
        });

        notifications.forEach((notification) => {
            createInterventionNotification({
                ...notification,
                isActive: true,
                interventionsPlanId: planId
            });
        });

        forceSyncDb({
            taskKeys: [
                SyncTaskKey.SYNC_INTERVENTION_PLANS,
                SyncTaskKey.SYNC_INTERVENTION_NOTIFICATIONS
            ]
        });

        setTimeout(() => {
            loadingDismiss();
            router.push("/interventions", "back");
        }, 400);
    };

    const timePeriodOptions = [
        { value: "day", label: t("general.plurals.days_one") },
        { value: "week", label: t("general.plurals.weeks_one") },
        { value: "month", label: t("general.plurals.months_one") },
        { value: "year", label: t("general.plurals.years_one") }
    ];

    const countPerLabel = `${t("planIntervention.countPer")} ${
        timePeriodOptions.find((o) => o.value === timePeriod)?.label ?? ""
    }`;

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

    return (
        <IonPage ref={page}>
            <IonHeader>
                <IonToolbar>
                    <IonButtons slot="start">
                        <BackButton />
                    </IonButtons>
                    <IonButtons slot="end">
                        <IonButton onClick={openInstructions}>
                            {t("newIntervention.instructions")}
                        </IonButton>
                    </IonButtons>
                </IonToolbar>
            </IonHeader>
            <IonContent className="plan-intervention-page">
                <h1 className="headline-1">
                    {intervention
                        ? getInterventionName(intervention, locale)
                        : t("planIntervention.title")}
                </h1>

                {intervention ? (
                    <div className="intervention-detail">
                        <p className="paragraph secondary description">
                            {getInterventionDescription(intervention, locale)}
                        </p>
                        <form
                            className="aac-form"
                            onSubmit={handleSubmit(onSubmit)}
                            noValidate
                        >
                            <FormDatepicker
                                dataTest="datepicker-input"
                                field="startDate"
                                label={t("planIntervention.startDate")}
                                placeholder={t("authPage.selectADate")}
                                isRequired
                                errors={errors}
                                control={control}
                                initialDate={todayIso}
                                min={todayIso}
                                max={new Date(
                                    new Date().setFullYear(
                                        new Date().getFullYear() + 1
                                    )
                                ).toISOString()}
                            />

                            <div>
                                <span className="label">
                                    {t("planIntervention.frequency")}
                                </span>
                                <div className="frequency-inputs">
                                    <FormInput
                                        type="number"
                                        placeholder={countPerLabel}
                                        field="count"
                                        isRequired
                                        register={register}
                                        min={1}
                                        errors={errors}
                                        onIonInput={updateCountFromEvent}
                                        onIonChange={updateCountFromEvent}
                                    />
                                    <span>{t("planIntervention.timesIn")}</span>
                                    <FormSelect
                                        field="timePeriod"
                                        placeholder={t(
                                            "planIntervention.timePeriod"
                                        )}
                                        isRequired
                                        register={register}
                                        errors={errors}
                                        options={timePeriodOptions}
                                        onChange={(val) => {
                                            setValue("timePeriod", val, {
                                                shouldDirty: true,
                                                shouldValidate: true,
                                                shouldTouch: true
                                            });
                                        }}
                                    />
                                </div>
                            </div>

                            <section className="notifications">
                                <h2 className="headline-2">
                                    {t("planIntervention.notifications")}
                                </h2>
                                <p className="paragraph secondary">
                                    {t(
                                        "planIntervention.notificationsDescription"
                                    )}
                                </p>

                                {notifications.length > 0 &&
                                    Number(count) > 0 &&
                                    notifications.length < Number(count) && (
                                        <Notification
                                            message={t(
                                                "planIntervention.notificationFrequencyMismatch"
                                            )}
                                            type="info"
                                        />
                                    )}

                                {notifications.length > 0 && (
                                    <IonList>
                                        {notifications.map((n, idx) => (
                                            <NotificationItem
                                                key={idx}
                                                dayOfWeek={n.dayOfWeek}
                                                date={n.date}
                                                time={n.time}
                                                index={idx}
                                                onDelete={(index) => {
                                                    setNotifications((prev) =>
                                                        prev.filter(
                                                            (_, i) =>
                                                                i !== index
                                                        )
                                                    );
                                                }}
                                                onEdit={() =>
                                                    openEditNotification(idx)
                                                }
                                            />
                                        ))}
                                    </IonList>
                                )}

                                <IonButton
                                    className="button outlined"
                                    data-test="add-notification-button"
                                    onClick={openAddNotification}
                                >
                                    {t("planIntervention.addNotification")}
                                </IonButton>
                            </section>

                            <IonButton
                                className="button primary"
                                type="submit"
                                data-test="plan-intervention-submit"
                            >
                                {t("planIntervention.planIntervention")}
                            </IonButton>
                        </form>
                    </div>
                ) : (
                    <p className="paragraph">
                        {t("planIntervention.notFound")}
                    </p>
                )}
            </IonContent>
            <NotificationModal
                isOpen={isNotificationModalOpen}
                onDismiss={(data) => {
                    setIsNotificationModalOpen(false);
                    if (data) {
                        setNotifications((prev) => {
                            if (
                                editingNotificationIndex !== null &&
                                editingNotificationIndex > -1 &&
                                editingNotificationIndex < prev.length
                            ) {
                                const next = [...prev];
                                next[editingNotificationIndex] = data;
                                return next;
                            }
                            return [...prev, data];
                        });
                    }
                    setEditingNotificationIndex(null);
                }}
                timePeriod={timePeriod}
                startDate={startDate}
                initialNotification={
                    editingNotificationIndex !== null
                        ? notifications[editingNotificationIndex]
                        : undefined
                }
            />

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
                            config={intervention.config}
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

export default PlanIntervention;
