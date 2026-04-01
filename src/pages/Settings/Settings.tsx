import { App } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";
import { Directory, Encoding, Filesystem } from "@capacitor/filesystem";
import { Share } from "@capacitor/share";
import { SocialLogin } from "@capgo/capacitor-social-login";
import {
    IonAlert,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonIcon,
    IonInput,
    IonItem,
    IonLabel,
    IonPage,
    IonSelect,
    IonSelectOption,
    IonToggle,
    IonToolbar,
    isPlatform,
    useIonAlert,
    useIonLoading,
    useIonToast
} from "@ionic/react";
import {
    chevronForwardOutline,
    downloadOutline,
    logOutOutline,
    personRemoveOutline,
    syncOutline
} from "ionicons/icons";
import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import BackButton from "../../components/BackButton/BackButton";
import DatePickerModal from "../../components/Modals/DatePickerModal";
import MainCard from "../../components/MainCard/MainCard";
import { CountryPickerRow } from "../../components/Form/CountryPicker/CountryPicker";
import { APP_LANGUAGES } from "../../config";
import { useLocale } from "../../db/db-hooks";
import { clearAuth } from "../../db/db-queries";
import { heightUnitSchema } from "../../db/db-schemas";
import { forceSyncDb } from "../../db/db-sync/db-sync";
import { SyncTaskKey } from "../../db/db-sync/db-sync-types";
import {
    useAllBiomarkerRecords,
    useAllBiomarkers
} from "../../features/biomarkers/biomarkers-db-hooks";
import {
    BiomarkerModel,
    BiomarkerRecordModel
} from "../../features/biomarkers/biomarkers-db-schemas";
import { getBiomarkerName } from "../../features/biomarkers/biomarkers-utils";
import { autoSyncHealthToRecords } from "../../features/health-sync/health-sync-db-sync";
import {
    isHealthAvailable,
    requestHealthPermissions
} from "../../features/health-sync/health-sync-service";
import { getAllHealthIdentifiers } from "../../features/health-sync/health-sync-utils";
import { AvatarRow } from "../../features/users/components/AvatarRow/AvatarRow";
import { deleteAccount } from "../../features/users/users-api";
import { useCurrentUser } from "../../features/users/users-db-hooks";
import { upsertUser } from "../../features/users/users-db-queries";
import {
    editableUserFieldsSchema,
    UserModel
} from "../../features/users/users-db-schemas";
import { usePremiumModal } from "../../hooks/usePremiumModal";
import {
    AndroidSettings,
    IOSSettings,
    NativeSettings
} from "../../plugins/capacitor-native-settings";
import { setAppLanguage } from "../../utils/app";
import { getWeekStartFromCountry } from "../../utils/countries";
import { sendSupportEmail } from "../../utils/email";
import { parseValidLocale } from "../../utils/i18n/locales";
import { hideKeyboardOnEnter } from "../../utils/keyboard";
import "./Settings.scss";

const Settings: React.FC = () => {
    const { locale, language } = useLocale();
    const { user, isPremium } = useCurrentUser();
    const { data: records = [] } = useAllBiomarkerRecords();
    const { data: biomarkers = [] } = useAllBiomarkers();
    const biomarkersMap = useMemo(() => {
        return biomarkers.reduce(
            (acc, biomarker) => {
                acc[biomarker.id] = biomarker;
                return acc;
            },
            {} as Record<string, BiomarkerModel>
        );
    }, [biomarkers]);

    const [isImperialHeightOpen, setIsImperialHeightOpen] = useState(false);
    const [imperialHeight, setImperialHeight] = useState({
        feet: 0,
        inches: 0
    });
    const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
    const [isHealthSyncing, setIsHealthSyncing] = useState(false);
    const { t } = useTranslation();
    const weekStartOptions = useMemo(
        () => [
            { value: 1, label: t("general.weekdaysShort.mo") },
            { value: 2, label: t("general.weekdaysShort.tu") },
            { value: 3, label: t("general.weekdaysShort.we") },
            { value: 4, label: t("general.weekdaysShort.th") },
            { value: 5, label: t("general.weekdaysShort.fr") },
            { value: 6, label: t("general.weekdaysShort.sa") },
            { value: 0, label: t("general.weekdaysShort.su") }
        ],
        [t]
    );
    const [loadingPresent, loadingDismiss] = useIonLoading();
    const [modalPresent] = usePremiumModal();
    const [versionInfo, setVersionInfo] = useState<string>("1.0.0 (test)");
    const [presentAlert, dismissAlert] = useIonAlert();
    const [presentToast] = useIonToast();

    useEffect(() => {
        if (!isPlatform("cordova")) {
            return;
        }

        const fetchAppInfo = async () => {
            try {
                const info = await App.getInfo();
                setVersionInfo(`${info.version} (${info.build})`);
            } catch (error) {
                console.error("Error fetching app info:", error);
            }
        };

        fetchAppInfo();
    }, []);

    useEffect(() => {
        const cm = user?.height;
        if (!cm) {
            return;
        }
        const feet = Math.floor(cm / 30.48);
        const inches = Math.round((cm % 30.48) / 2.54);
        setImperialHeight({ feet, inches });
    }, [user]);

    const handleHealthSyncToggle = async (enabled: boolean) => {
        if (enabled) {
            const platform = isPlatform("ios") ? "ios" : "android";
            const available = await isHealthAvailable(platform);

            if (!available) {
                presentToast({
                    message: t("profilePage.healthNotAvailable"),
                    duration: 3000,
                    color: "danger"
                });
                return;
            }

            const identifiers = await getAllHealthIdentifiers(platform);
            console.log("identifiers", identifiers);

            await requestHealthPermissions(platform, identifiers);

            await upsertUser({
                iosHealthSyncEnabled: platform === "ios",
                healthConnectSyncEnabled: platform === "android"
            });

            await handleManualHealthSync();
        } else {
            await upsertUser({
                iosHealthSyncEnabled: false,
                healthConnectSyncEnabled: false
            });
        }
    };

    const handleOpenPrivacySettings = async () => {
        try {
            await NativeSettings.open({
                optionAndroid: AndroidSettings.ApplicationDetails,
                optionIOS: IOSSettings.PrivacyHealth
            });
        } catch (error) {
            console.error("Error opening settings:", error);
            presentToast({
                message: t("profilePage.cannotOpenSettings"),
                duration: 3000,
                color: "danger"
            });
        }
    };

    const handleManualHealthSync = async () => {
        setIsHealthSyncing(true);
        try {
            const platform = Capacitor.getPlatform();

            const result = await autoSyncHealthToRecords({
                force: true,
                platform
            });

            if (result && result.success) {
                presentToast({
                    message:
                        result.recordsCreated === 0
                            ? t("profilePage.healthNoDataHint")
                            : t("profilePage.healthSyncSuccess", {
                                  count: result.recordsCreated
                              }),
                    duration: 5000,
                    color: result.recordsCreated === 0 ? "warning" : "success"
                });
            } else {
                presentToast({
                    message: t("profilePage.healthSyncError"),
                    duration: 3000,
                    color: "danger"
                });
            }
        } catch (error) {
            console.error("Error syncing health data:", error);
        } finally {
            setIsHealthSyncing(false);
        }
    };

    const onFieldChange = (field: keyof UserModel, event: CustomEvent) => {
        const values = editableUserFieldsSchema.safeParse({
            [field]: event.detail.value
        });

        if (values.success) {
            upsertUser(values.data);
        }
    };

    const showImperialHeight = () => {
        setIsImperialHeightOpen(true);
    };

    const saveImperialHeight = ({
        feet,
        inches
    }: {
        feet: string;
        inches: string;
    }) => {
        if (user) {
            const cm = Math.round(
                parseInt(feet) * 30.48 + parseInt(inches) * 2.54
            );
            upsertUser({ ...user, height: cm });
            setIsImperialHeightOpen(false);
        }
    };

    const handleBirthdateChange = (date: string) => {
        upsertUser({ birthDate: date });
        setIsDatePickerOpen(false);
    };

    const requestSupport = async () => {
        if (!user) {
            return;
        }

        if (!isPremium) {
            modalPresent({
                cssClass: "floating-modal premium-feature"
            });
            return;
        }

        sendSupportEmail({
            user,
            locale,
            subject: "Premium Support Anti Age Club"
        });
    };

    const sendFeedback = async () => {
        sendSupportEmail({ user, locale, subject: "Feedback Anti Age Club" });
    };

    const exportToCSVNative = async () => {
        if (!isPremium) {
            modalPresent({
                cssClass: "floating-modal premium-feature"
            });
            return;
        }

        loadingPresent({
            message: t("profilePage.exportingRecords") + "...",
            cssClass: "aac-loading"
        });

        const headers = [
            t("profilePage.export.addedAt"),
            t("profilePage.export.biomarker"),
            t("profilePage.export.value"),
            t("profilePage.export.unit")
        ];

        const recordsContent = records
            .filter(
                (record: BiomarkerRecordModel) =>
                    record.biomarkerId !== "biological_age"
            )
            .map((record: BiomarkerRecordModel) => {
                const biomarker = biomarkersMap[record.biomarkerId];

                return [
                    record.createdAt,
                    biomarker
                        ? getBiomarkerName(biomarker, locale)
                        : record.biomarkerId,
                    record.value,
                    record.unitId
                ].join(",");
            });
        const csvContent = [headers.join(","), ...recordsContent].join("\n");

        try {
            const currentDate = new Date()
                .toLocaleString()
                .replace(/[.,:\s/]/g, "-");

            const result = await Filesystem.writeFile({
                path: `aac_records_${currentDate}.csv`,
                data: csvContent,
                directory: Directory.Documents,
                encoding: Encoding.UTF8
            });

            await Share.share({
                title: "Biomarker Records",
                text: "",
                url: result.uri,
                dialogTitle: "AntiAgeClub Biomarkers"
            });
            loadingDismiss();

            console.log("File saved successfully!");
        } catch (e) {
            loadingDismiss();
            console.error("Unable to save file:", e);
        }
    };

    const handleRemoveAccount = async () => {
        if (user?.registrationType === "email") {
            presentPasswordAlertPrompt();
        } else {
            presentConfirmationAlert();
        }
    };

    const presetSomethingWentWrongAlert = () => {
        presentAlert({
            header: t("general.error"),
            message: t("profilePage.accountRemoveFailMessage"),
            buttons: [
                {
                    text: t("general.close"),
                    role: "cancel"
                }
            ]
        });
    };

    const presentConfirmationAlert = () => {
        presentAlert({
            header: t("profilePage.removeAccount"),
            message: t("profilePage.reallyRemoveAccount"),
            buttons: [
                {
                    text: t("general.close"),
                    role: "cancel"
                },
                {
                    text: t("general.delete"),
                    role: "confirm",
                    cssClass: "danger",
                    handler: async () => {
                        loadingPresent({
                            message: t("profilePage.removingAccount") + "...",
                            cssClass: "aac-loading"
                        });

                        try {
                            await deleteAccount({
                                type: user?.registrationType as string
                            });
                            await handleLogout(false);
                        } catch (error) {
                            await dismissAlert();
                            loadingDismiss();
                            setTimeout(() => {
                                presetSomethingWentWrongAlert();
                            }, 500);
                        }
                    }
                }
            ]
        });
    };

    const presentPasswordAlertPrompt = () =>
        presentAlert({
            header: t("profilePage.removeAccount"),
            message: t("profilePage.reallyRemoveAccount"),
            inputs: [
                {
                    type: "password",
                    placeholder: t("general.password"),
                    name: "password"
                }
            ],
            buttons: [
                {
                    text: t("general.cancel"),
                    role: "cancel"
                },
                {
                    text: t("general.delete"),
                    cssClass: "danger",
                    handler: async (data: any) => {
                        loadingPresent({
                            message: t("profilePage.removingAccount") + "...",
                            cssClass: "aac-loading"
                        });

                        try {
                            await deleteAccount({
                                type: user?.registrationType as string,
                                password: data.password || ""
                            });
                            await handleLogout(false);
                        } catch (error) {
                            console.error("Error deleting account:", error);
                            loadingDismiss();
                            setTimeout(() => {
                                presetSomethingWentWrongAlert();
                            }, 500);
                        }
                    }
                }
            ]
        });

    const handleLogout = async (showLoading = true) => {
        if (showLoading) {
            loadingPresent({
                message: t("profilePage.loggingOut") + "...",
                cssClass: "aac-loading"
            });
        }

        if (isPlatform("ios") || !Capacitor.isNativePlatform()) {
            const isAppleLoggedIn = await SocialLogin.isLoggedIn({
                provider: "apple"
            });
            const isGoogleLoggedIn = await SocialLogin.isLoggedIn({
                provider: "google"
            });

            if (isGoogleLoggedIn.isLoggedIn) {
                await SocialLogin.logout({
                    provider: "google"
                });
            }
            if (isAppleLoggedIn.isLoggedIn) {
                await SocialLogin.logout({
                    provider: "apple"
                });
            }
        } else if (user?.registrationType === "google") {
            await SocialLogin.logout({
                provider: "google"
            });
        }

        clearAuth();

        setTimeout(() => {
            loadingDismiss();
            window.location.href = "/auth/intro";
        }, 1000);
    };

    return (
        <IonPage className="settings-page">
            <IonHeader>
                <IonToolbar>
                    <IonButtons slot="start">
                        <BackButton />
                    </IonButtons>
                </IonToolbar>
            </IonHeader>
            <IonContent>
                <div className="settings-content">
                    <h1 className="headline-1">{t("settingsPage.settings")}</h1>

                    <div className="settings-section">
                        <MainCard>
                            <div className="card-inner">
                                <div className="card-section-header">
                                    <span className="section-headline">
                                        {t("settingsPage.basicInfo")}
                                    </span>
                                </div>
                                <div className="settings-rows">
                                    <IonItem lines="none">
                                        <IonLabel className="row-label">
                                            {t("authPage.name")}
                                        </IonLabel>
                                        <IonInput
                                            onIonChange={(event: CustomEvent) =>
                                                onFieldChange("name", event)
                                            }
                                            className="ion-text-right"
                                            placeholder={t(
                                                "profilePage.enterYourName"
                                            )}
                                            value={user?.name}
                                        />
                                    </IonItem>
                                    {user?.id && (
                                        <AvatarRow
                                            userId={user.id}
                                            userName={user.name}
                                            avatarUrl={user.avatarUrl}
                                        />
                                    )}
                                    <IonItem
                                        lines="none"
                                        onClick={() =>
                                            setIsDatePickerOpen(true)
                                        }
                                    >
                                        <IonLabel className="row-label">
                                            {t("profilePage.dateOfBirth")}
                                        </IonLabel>
                                        {user?.birthDate && (
                                            <IonLabel
                                                slot="end"
                                                className="row-value"
                                            >
                                                {new Date(user.birthDate)
                                                    .toLocaleDateString(locale)
                                                    .toString()}
                                            </IonLabel>
                                        )}
                                    </IonItem>
                                    <CountryPickerRow
                                        value={user?.country ?? ""}
                                        onCountryChange={(countryCode) => {
                                            const weekStart =
                                                getWeekStartFromCountry(
                                                    countryCode
                                                );
                                            const values =
                                                editableUserFieldsSchema.safeParse(
                                                    {
                                                        country: countryCode,
                                                        weekStart
                                                    }
                                                );

                                            if (values.success) {
                                                upsertUser(values.data);
                                            }
                                        }}
                                    />
                                    <IonItem lines="none">
                                        <IonSelect
                                            onIonChange={(event: CustomEvent) =>
                                                onFieldChange(
                                                    "heightUnits",
                                                    event
                                                )
                                            }
                                            className="ion-text-right"
                                            value={user?.heightUnits}
                                            label={t("profilePage.units")}
                                            placeholder={t(
                                                "profilePage.selectUnit"
                                            )}
                                            okText={t("general.ok")}
                                            cancelText={t("general.cancel")}
                                        >
                                            <IonSelectOption
                                                value={heightUnitSchema.Enum.cm}
                                            >
                                                {heightUnitSchema.Enum.cm}
                                            </IonSelectOption>
                                            <IonSelectOption
                                                value={heightUnitSchema.Enum.ft}
                                            >
                                                {heightUnitSchema.Enum.ft}
                                            </IonSelectOption>
                                        </IonSelect>
                                    </IonItem>
                                    {user?.heightUnits ===
                                        heightUnitSchema.Enum.cm && (
                                        <IonItem lines="none">
                                            <IonLabel className="row-label">
                                                {t("profilePage.height")} (
                                                {user?.heightUnits})
                                            </IonLabel>
                                            <IonInput
                                                onIonChange={(
                                                    event: CustomEvent
                                                ) =>
                                                    onFieldChange(
                                                        "height",
                                                        event
                                                    )
                                                }
                                                className="ion-text-right"
                                                placeholder={t(
                                                    "profilePage.enterHeight"
                                                )}
                                                value={user?.height}
                                                onKeyPress={hideKeyboardOnEnter}
                                            />
                                        </IonItem>
                                    )}
                                    {user?.heightUnits ===
                                        heightUnitSchema.Enum.ft && (
                                        <IonItem
                                            lines="none"
                                            onClick={showImperialHeight}
                                        >
                                            <IonLabel className="row-label">
                                                {t("profilePage.height")} (
                                                {user?.heightUnits})
                                            </IonLabel>
                                            <IonLabel
                                                slot="end"
                                                className="row-value"
                                            >
                                                {imperialHeight.feet}
                                                {t("general.ft")}{" "}
                                                {imperialHeight.inches}
                                                {t("general.in")}
                                            </IonLabel>
                                        </IonItem>
                                    )}
                                </div>
                            </div>
                        </MainCard>
                    </div>

                    <div className="settings-section">
                        <MainCard>
                            <div className="card-inner">
                                <div className="card-section-header">
                                    <span className="section-headline">
                                        {t("settingsPage.application")}
                                    </span>
                                </div>
                                <div className="settings-rows">
                                    <IonItem lines="none">
                                        <IonSelect
                                            onIonChange={(
                                                event: CustomEvent
                                            ) => {
                                                const newLanguage =
                                                    event.detail.value;
                                                setAppLanguage(newLanguage);

                                                const parsedLocale =
                                                    parseValidLocale(
                                                        newLanguage
                                                    );
                                                upsertUser({
                                                    language: parsedLocale
                                                });

                                                forceSyncDb({
                                                    taskKeys: [
                                                        SyncTaskKey.SYNC_CURRENT_USER
                                                    ]
                                                });
                                            }}
                                            className="ion-text-right"
                                            value={language}
                                            label={t("profilePage.language")}
                                            placeholder={t(
                                                "profilePage.selectLanguage"
                                            )}
                                            okText={t("general.ok")}
                                            cancelText={t("general.cancel")}
                                        >
                                            {APP_LANGUAGES.map((appLang) => (
                                                <IonSelectOption
                                                    key={appLang.code}
                                                    value={appLang.code}
                                                >
                                                    {appLang.name}
                                                </IonSelectOption>
                                            ))}
                                        </IonSelect>
                                    </IonItem>
                                    <IonItem lines="none">
                                        <IonSelect
                                            onIonChange={(event: CustomEvent) =>
                                                onFieldChange(
                                                    "weekStart",
                                                    event
                                                )
                                            }
                                            className="ion-text-right"
                                            value={user?.weekStart ?? 1}
                                            label={t("profilePage.weekStart")}
                                            placeholder={t(
                                                "profilePage.selectWeekStart"
                                            )}
                                            okText={t("general.ok")}
                                            cancelText={t("general.cancel")}
                                        >
                                            {weekStartOptions.map((option) => (
                                                <IonSelectOption
                                                    key={option.value}
                                                    value={option.value}
                                                >
                                                    {option.label}
                                                </IonSelectOption>
                                            ))}
                                        </IonSelect>
                                    </IonItem>

                                    {isPlatform("ios") && (
                                        <div className="health-sync-section">
                                            <IonItem lines="none">
                                                <IonLabel className="row-label">
                                                    {t("general.appleHealth")}
                                                </IonLabel>
                                                <IonToggle
                                                    slot="end"
                                                    checked={
                                                        user?.iosHealthSyncEnabled ||
                                                        false
                                                    }
                                                    onIonChange={(e) =>
                                                        handleHealthSyncToggle(
                                                            e.detail.checked
                                                        )
                                                    }
                                                />
                                            </IonItem>
                                            {user?.iosHealthSyncEnabled && (
                                                <>
                                                    <p className="privacy-notice">
                                                        {t(
                                                            "profilePage.healthPrivacyNotice"
                                                        )}
                                                        <span
                                                            onClick={
                                                                handleOpenPrivacySettings
                                                            }
                                                            className="open-settings-link"
                                                        >
                                                            {t(
                                                                "profilePage.openSettings"
                                                            )}
                                                        </span>
                                                    </p>
                                                    <IonButton
                                                        className="button white button-mini sync-button"
                                                        expand="block"
                                                        onClick={
                                                            handleManualHealthSync
                                                        }
                                                        disabled={
                                                            isHealthSyncing
                                                        }
                                                    >
                                                        <IonIcon
                                                            slot="start"
                                                            icon={syncOutline}
                                                        />
                                                        {isHealthSyncing
                                                            ? t(
                                                                  "profilePage.healthSyncing"
                                                              )
                                                            : t(
                                                                  "profilePage.healthSyncNow"
                                                              )}
                                                    </IonButton>
                                                </>
                                            )}
                                        </div>
                                    )}

                                    {isPlatform("android") && (
                                        <div className="health-sync-section">
                                            <IonItem lines="none">
                                                <IonLabel className="row-label">
                                                    {t("general.healthConnect")}
                                                </IonLabel>
                                                <IonToggle
                                                    slot="end"
                                                    checked={
                                                        user?.healthConnectSyncEnabled ||
                                                        false
                                                    }
                                                    onIonChange={(e) =>
                                                        handleHealthSyncToggle(
                                                            e.detail.checked
                                                        )
                                                    }
                                                />
                                            </IonItem>
                                            {user?.healthConnectSyncEnabled && (
                                                <>
                                                    <p className="privacy-notice">
                                                        {t(
                                                            "profilePage.healthPrivacyNotice"
                                                        )}
                                                        <span
                                                            onClick={
                                                                handleOpenPrivacySettings
                                                            }
                                                            className="open-settings-link"
                                                        >
                                                            {t(
                                                                "profilePage.openSettings"
                                                            )}
                                                        </span>
                                                    </p>
                                                    <IonButton
                                                        className="button primary button-mini sync-button"
                                                        expand="block"
                                                        onClick={
                                                            handleManualHealthSync
                                                        }
                                                        disabled={
                                                            isHealthSyncing
                                                        }
                                                    >
                                                        <IonIcon
                                                            slot="start"
                                                            icon={syncOutline}
                                                        />
                                                        {isHealthSyncing
                                                            ? t(
                                                                  "profilePage.healthSyncing"
                                                              )
                                                            : t(
                                                                  "profilePage.healthSyncNow"
                                                              )}
                                                    </IonButton>
                                                </>
                                            )}
                                        </div>
                                    )}

                                    <IonItem
                                        lines="none"
                                        onClick={requestSupport}
                                    >
                                        <IonLabel className="row-label">
                                            {t("profilePage.requestSupport")}
                                        </IonLabel>
                                        <IonIcon
                                            slot="end"
                                            icon={chevronForwardOutline}
                                            className="row-chevron"
                                        />
                                    </IonItem>
                                    <IonItem
                                        lines="none"
                                        onClick={sendFeedback}
                                    >
                                        <IonLabel className="row-label">
                                            {t("profilePage.sendFeedback")}
                                        </IonLabel>
                                        <IonIcon
                                            slot="end"
                                            icon={chevronForwardOutline}
                                            className="row-chevron"
                                        />
                                    </IonItem>
                                    <IonItem
                                        lines="none"
                                        onClick={exportToCSVNative}
                                    >
                                        <IonLabel className="row-label">
                                            {t("profilePage.exportData")}
                                        </IonLabel>
                                        <IonIcon
                                            slot="end"
                                            icon={downloadOutline}
                                            className="row-chevron"
                                        />
                                    </IonItem>

                                    {!!user?.firebaseId && (
                                        <>
                                            <IonItem
                                                lines="none"
                                                className="logout-row"
                                                onClick={() =>
                                                    handleLogout(true)
                                                }
                                            >
                                                <IonLabel className="row-label">
                                                    {t("profilePage.logout")}
                                                </IonLabel>
                                                <IonIcon
                                                    slot="end"
                                                    icon={logOutOutline}
                                                    className="row-chevron"
                                                />
                                            </IonItem>
                                            <IonItem
                                                lines="none"
                                                className="remove-account-row"
                                                onClick={handleRemoveAccount}
                                            >
                                                <IonLabel className="row-label">
                                                    {t(
                                                        "profilePage.removeAccount"
                                                    )}
                                                </IonLabel>
                                                <IonIcon
                                                    slot="end"
                                                    icon={personRemoveOutline}
                                                    className="row-chevron"
                                                />
                                            </IonItem>
                                        </>
                                    )}
                                </div>
                                <p className="version">{versionInfo}</p>
                            </div>
                        </MainCard>
                    </div>
                </div>
            </IonContent>
            <IonAlert
                cssClass="imperial-height-alert"
                isOpen={isImperialHeightOpen}
                header={t("profilePage.enterHeight")}
                buttons={[
                    {
                        text: t("general.cancel"),
                        role: "cancel",
                        cssClass: "secondary",
                        handler: () => {
                            setIsImperialHeightOpen(false);
                        }
                    },
                    {
                        text: t("general.ok"),
                        role: "submit",
                        handler: (data) => saveImperialHeight(data)
                    }
                ]}
                inputs={[
                    {
                        type: "number",
                        name: "feet",
                        placeholder: t("general.feet"),
                        min: 4,
                        max: 8,
                        value: imperialHeight.feet
                    },
                    {
                        name: "inches",
                        type: "number",
                        placeholder: t("general.inches"),
                        min: 0,
                        max: 13,
                        value: imperialHeight.inches
                    }
                ]}
            />
            {isDatePickerOpen && (
                <DatePickerModal
                    onSaved={(date) => {
                        handleBirthdateChange(date);
                    }}
                    isOpen={isDatePickerOpen}
                    onClosed={() => setIsDatePickerOpen(false)}
                    initialDate={user?.birthDate || undefined}
                    title={t("authPage.dateOfBirth")}
                />
            )}
        </IonPage>
    );
};

export default Settings;
