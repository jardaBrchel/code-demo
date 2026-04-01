import {
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonList,
    IonPage,
    IonToolbar,
    useIonAlert,
    useIonLoading,
    useIonRouter
} from "@ionic/react";
import React, { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { RouteComponentProps } from "react-router";
import { useParams } from "react-router-dom";
import { v4 as uuidv4 } from "uuid";
import BackButton from "../../../../components/BackButton/BackButton";
import FormDatepicker from "../../../../components/Form/FormDatepicker";
import FormInput from "../../../../components/Form/FormInput";
import { FormSelect } from "../../../../components/Form/FormSelect";
import Notification from "../../../../components/Notification/Notification";
import { useLocale } from "../../../../db/db-hooks";
import { forceSyncDb } from "../../../../db/db-sync/db-sync";
import { SyncTaskKey } from "../../../../db/db-sync/db-sync-types";
import { usePushNotifications } from "../../../../hooks/usePushNotifications";
import { FrequencyPeriod } from "../../../common/common-types";
import { useCurrentUser } from "../../../users/users-db-hooks";
import { BreathworkInstructions } from "../../components/Breathwork/BreathworkInstructions/BreathworkInstructions";
import { InterventionsInstructionsModal } from "../../components/InterventionsInstructionsModal/InterventionsInstructionsModal";
import {
    useActivePlanByInterventionId,
    useInterventionById,
    useInterventionPlanNotifications
} from "../../interventions-db-hooks";
import {
    createInterventionNotification,
    createInterventionPlan,
    updateInterventionNotification,
    updateInterventionPlan
} from "../../interventions-db-queries";
import {
    InterventionCategory,
    InterventionPlanStatus
} from "../../interventions-types";
import {
    getInterventionInstructions,
    getInterventionName
} from "../../interventions-utils";
import "../PlanIntervention/PlanIntervention.scss";
import { NotificationItem } from "../PlanIntervention/components/NotificationItem";
import NotificationModal from "../PlanIntervention/components/NotificationModal";

type EditInterventionProps = RouteComponentProps<{
    id: string;
}>;

const EditIntervention: React.FC<EditInterventionProps> = ({
    match: { params }
}) => {
    const { id } = useParams<{ id: string }>();
    const { data: intervention } = useInterventionById(id);
    const { data: activePlan } = useActivePlanByInterventionId(params.id);
    const { data: originalNotifications } = useInterventionPlanNotifications(
        activePlan?.id
    );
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
                timePeriod: activePlan?.frequencyPeriod || "week",
                count: activePlan?.frequencyCount || 1
            }
        });
    const { errors } = formState;
    // Keep optional `id` to be able to update/deactivate existing notifications.
    const [notifications, setNotifications] = useState<
        Array<{ id?: string; dayOfWeek?: string; time: string; date?: string }>
    >([]);
    const [isNotificationModalOpen, setIsNotificationModalOpen] =
        useState(false);
    const [editingNotificationIndex, setEditingNotificationIndex] = useState<
        number | null
    >(null);
    const [isInstructionsModalOpen, setIsInstructionsModalOpen] =
        useState(false);
    const [hasPermissions, setHasPermissions] = useState<boolean>(false);

    const timePeriod = watch("timePeriod");
    const startDate = watch("startDate");
    const count = watch("count");

    // Helper to normalize numeric input events for the count field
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

    // Initialize editable notifications state from original notifications only once
    // (previous implementation re-populated after deleting the last notification)
    const hasInitializedOriginalNotifications = useRef(false);
    useEffect(() => {
        if (
            !hasInitializedOriginalNotifications.current &&
            originalNotifications &&
            originalNotifications.length > 0
        ) {
            setNotifications(
                originalNotifications.map((n) => ({
                    id: n.id,
                    dayOfWeek: n.dayOfWeek || undefined,
                    time: n.time,
                    date: n.date || undefined
                }))
            );
            hasInitializedOriginalNotifications.current = true;
        }
    }, [originalNotifications]);

    useEffect(() => {
        if (activePlan) {
            if (activePlan.frequencyCount !== undefined) {
                setValue("count", activePlan.frequencyCount as any, {
                    shouldDirty: false,
                    shouldValidate: true,
                    shouldTouch: false
                });
            }
            if (activePlan.frequencyPeriod) {
                setValue("timePeriod", activePlan.frequencyPeriod as any, {
                    shouldDirty: false,
                    shouldValidate: true,
                    shouldTouch: false
                });
            }
        }
    }, [activePlan, setValue]);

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
        if (!intervention || !activePlan) {
            return;
        }
        loadingPresent({
            message: t("planIntervention.savingPlan") + "...",
            cssClass: "aac-loading"
        });

        // Determine if only notifications have changed (plan fields unchanged)
        // 1) Compare plan fields
        const normalizeIso = (iso?: string | Date | null) =>
            iso ? new Date(iso as any).toISOString() : undefined;

        // Treat fields as unchanged unless the user actually modified them
        const countUnchanged =
            Number(data.count) === Number(activePlan.frequencyCount);
        const timePeriodUnchanged =
            data.timePeriod === activePlan.frequencyPeriod;
        const startDateUnchanged =
            normalizeIso(data.startDate) === normalizeIso(activePlan.startedAt);

        const planFieldsUnchanged =
            countUnchanged && timePeriodUnchanged && startDateUnchanged;

        // 2) Compare notifications (order-insensitive)
        const toKey = (n: {
            dayOfWeek?: string;
            date?: string;
            time: string;
        }) => `${n.date ?? ""}|${n.dayOfWeek ?? ""}|${n.time}`;

        const currentNotifKeys = [...notifications].map(toKey).sort();
        const originalNotifKeys = [...(originalNotifications || [])]
            .map((n) =>
                toKey({
                    dayOfWeek: n.dayOfWeek || undefined,
                    date: n.date || undefined,
                    time: n.time
                })
            )
            .sort();

        const notificationsChanged =
            currentNotifKeys.length !== originalNotifKeys.length ||
            currentNotifKeys.some((k, i) => k !== originalNotifKeys[i]);

        // If nothing changed at all, just exit early.
        if (planFieldsUnchanged && !notificationsChanged) {
            forceSyncDb({
                taskKeys: [
                    SyncTaskKey.SYNC_INTERVENTION_PLANS,
                    SyncTaskKey.SYNC_INTERVENTION_NOTIFICATIONS
                ]
            });
            setTimeout(() => {
                loadingDismiss();
                router.push("/interventions", "back");
            }, 200);
            return;
        }

        // If only notifications have changed, update only the notifications
        if (planFieldsUnchanged && notificationsChanged) {
            const originalsById = new Map(
                (originalNotifications || []).map((n) => [n.id, n])
            );

            const currentById = new Map(
                notifications
                    .filter((n) => !!n.id)
                    .map((n) => [String(n.id), n])
            );

            const ops: Array<Promise<any>> = [];

            originalsById.forEach((orig, id) => {
                if (!currentById.has(id)) {
                    ops.push(
                        updateInterventionNotification({ id, isActive: false })
                    );
                }
            });

            currentById.forEach((curr, id) => {
                const orig = originalsById.get(id);
                if (!orig) return;
                const changed =
                    (orig.dayOfWeek || undefined) !==
                        (curr.dayOfWeek || undefined) ||
                    (orig.date || undefined) !== (curr.date || undefined) ||
                    orig.time !== curr.time;
                if (changed) {
                    ops.push(
                        updateInterventionNotification({
                            id,
                            dayOfWeek: curr.dayOfWeek,
                            date: curr.date,
                            time: curr.time
                        })
                    );
                }
            });

            const newOnes = notifications.filter((n) => !n.id);
            for (const n of newOnes) {
                ops.push(
                    createInterventionNotification({
                        dayOfWeek: n.dayOfWeek,
                        date: n.date,
                        time: n.time,
                        isActive: true,
                        interventionsPlanId: activePlan.id
                    })
                );
            }

            await Promise.all(ops);
        } else {
            // Change in plan fields - create a new plan
            // Cancel the previous plan if still active
            if (activePlan.status === InterventionPlanStatus.Active)
                updateInterventionPlan({
                    id: activePlan.id,
                    status: InterventionPlanStatus.Cancelled
                });

            // Deactivate all original notifications
            if (originalNotifications && originalNotifications.length) {
                await Promise.all(
                    originalNotifications.map((n) =>
                        updateInterventionNotification({
                            id: n.id,
                            isActive: false
                        })
                    )
                );
            }

            const planId = uuidv4();

            // Create new plan and new notifications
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

            notifications.forEach((n) => {
                createInterventionNotification({
                    dayOfWeek: n.dayOfWeek,
                    date: n.date,
                    time: n.time,
                    isActive: true,
                    interventionsPlanId: planId
                });
            });
        }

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
                </IonToolbar>
            </IonHeader>
            <IonContent className="plan-intervention-page edit-plan">
                <h1 className="headline-1">
                    {intervention
                        ? getInterventionName(intervention, locale)
                        : t("planIntervention.title")}
                </h1>

                {intervention ? (
                    <div className="intervention-detail">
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

                                {!!notifications.length &&
                                    Number(count) > 0 &&
                                    notifications.length < Number(count) && (
                                        <Notification
                                            message={t(
                                                "planIntervention.notificationFrequencyMismatch"
                                            )}
                                            type="info"
                                        />
                                    )}
                                {!!notifications.length && (
                                    <IonList
                                        mode="ios"
                                        className="notification-list"
                                    >
                                        {notifications.map((n, idx) => (
                                            <NotificationItem
                                                key={`${n.time}-${n.date || n.dayOfWeek || idx}`}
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
                                {!notifications.length && (
                                    <Notification
                                        message={t(
                                            "editIntervention.noNotificationsYet"
                                        )}
                                        type="info"
                                    />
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
                                {t("editIntervention.saveIntervention")}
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
                                // Preserve the original id when editing so we update
                                // the existing notification instead of creating a new one.
                                next[editingNotificationIndex] = {
                                    ...next[editingNotificationIndex],
                                    ...data
                                };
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

export default EditIntervention;
