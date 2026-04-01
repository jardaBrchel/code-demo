import {
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonPage,
    IonTitle,
    IonToolbar,
    useIonLoading,
    useIonRouter,
    useIonToast
} from "@ionic/react";
import "@ionic/react/css/ionic-swiper.css";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Swiper as SwiperInterface } from "swiper";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/scss";
import BackButton from "../../../components/BackButton/BackButton";
import { useLocale } from "../../../db/db-hooks";
import { heightUnitSchema, weightUnitSchema } from "../../../db/db-schemas";
import { useAppsFlyer } from "../../../hooks/useAppsFlyer";
import "./Onboarding.scss";
import { OnboardingUserData } from "./Onboarding.type";
import AccountSlide from "./Slides/AccountSlide";
import BasicInfoSlide from "./Slides/BasicInfoSlide";
import BloodCheckSlide from "./Slides/BloodCheckSlide";
import Co2ToleranceSlide from "./Slides/Co2ToleranceSlide";
import FinishSlide from "./Slides/FinishSlide";
import WeightAndHeightSlide from "./Slides/WeightAndHeightSlide";
import NotificationsSlide from "./Slides/NotificationsSlide";
import HealthSyncSlide from "./Slides/HealthSyncSlide";
import { usePushNotifications } from "../../../hooks/usePushNotifications";
import {
    addDeviceToken,
    pushOnboardingData
} from "../../../features/users/users-api";
import { pushRecommendedBiomarkers } from "../../../features/biomarkers/biomarkers-api";
import JobSelectionSlide from "./Slides/JobSelectionSlide";
import SleepLengthSlide from "./Slides/SleepLengthSlide";
import SmokerSlide from "./Slides/SmokerSlide";
import DietSlide from "./Slides/DietSlide";
import StressSlide from "./Slides/StressSlide";
import RecommendedBiomarkersSlide from "./Slides/RecommendedBiomarkers";
import { getUserAge } from "../../../features/users/users-utils";
import {
    DEFAULT_JOURNAL_REMINDER_TIME,
    DEFAULT_LIPIDS,
    DEFAULT_VITAMINS,
    VEGETARIAN_VEGAN_VITAMINS,
    FEMALE_VITAMINS,
    MALE_HORMONES,
    FEMALE_HORMONES,
    AGE_RELATED_HORMONE
} from "./Onboarding.utils";
import { createBiomarkerRecord } from "../../../features/biomarkers/biomarkers-db-queries";
import { BiomarkerId } from "../../../features/biomarkers/biomarkers-types";

function Onboarding() {
    const [swiperInstance, setSwiperInstance] = useState<SwiperInterface>();
    const [slideIndex, setSlideIndex] = useState<number>(0);
    const [disabledSend, setDisabledSend] = useState(false);
    const router = useIonRouter();
    const { locale, isReady: isLocaleReady } = useLocale();
    const page = useRef(null);
    const [presentingElement, setPresentingElement] =
        useState<HTMLElement | null>(null);
    const [present, dismiss] = useIonLoading();
    const [presentToast] = useIonToast();
    const { t } = useTranslation();
    const { logFinishedOnboarding } = useAppsFlyer();
    const {
        token,
        registerNotifications,
        isEnabled: isNotificationsEnabled,
        requestPermissions
    } = usePushNotifications();
    const slideForRecommendedCalc = 11;

    useEffect(() => {
        setPresentingElement(page.current);
        registerNotifications(false);
        // Is used to register listeners only once when the component mounts
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const [userData, setUserData] = useState<OnboardingUserData>({
        name: "",
        birthDate: undefined,
        gender: undefined,
        weight: 80,
        weightUnits: weightUnitSchema.Enum.kg,
        height: undefined,
        heightUnits: heightUnitSchema.Enum.cm,
        hasAccount: true,
        stressLevel: 0,
        aboutUser: {
            jobType: undefined,
            sleep: undefined,
            smoke: undefined,
            diet: undefined,
            journalReminderTime: DEFAULT_JOURNAL_REMINDER_TIME
        },
        recommendedBiomarkersToTrack: undefined
    });

    useEffect(() => {
        if (!swiperInstance) {
            return;
        }
        swiperInstance.allowSlideNext = false;
        swiperInstance.allowSlidePrev = false;
        swiperInstance.allowTouchMove = false;
    }, [swiperInstance]);

    const recalculateRecommendedValues = () => {
        const birthDate = userData.birthDate;
        if (!birthDate) {
            return;
        }
        const userAge = getUserAge(birthDate as string);

        // Vitamins and minerals
        const vitaminsMinerals = [...DEFAULT_VITAMINS];

        if (
            userData.aboutUser?.diet &&
            ["vegetarian", "vegan"].includes(userData.aboutUser.diet)
        ) {
            vitaminsMinerals.push(...VEGETARIAN_VEGAN_VITAMINS);
        }
        if (userData.gender === "female") {
            vitaminsMinerals.push(...FEMALE_VITAMINS);
        }

        // Hormones
        const hormones: string[] = [];

        if (userData.gender === "female") {
            hormones.push(...FEMALE_HORMONES);
        } else {
            hormones.push(...MALE_HORMONES);
        }

        if (
            (userData.gender === "female" && userAge && userAge > 30) ||
            (userData.gender === "male" && userAge && userAge > 40)
        ) {
            hormones.push(AGE_RELATED_HORMONE);
        }

        setUserData((prev) => ({
            ...prev,
            recommendedBiomarkersToTrack: {
                vitamins: vitaminsMinerals,
                lipids: DEFAULT_LIPIDS,
                hormones
            }
        }));
    };

    const goToNextSlide = () => {
        if (!swiperInstance) {
            return;
        }
        if (slideIndex === slideForRecommendedCalc) {
            recalculateRecommendedValues();
        }
        swiperInstance.allowSlideNext = true;
        swiperInstance.slideTo(slideIndex + 1);
        setSlideIndex(slideIndex + 1);
        swiperInstance.allowSlideNext = false;
    };

    const finishOnboarding = async () => {
        setDisabledSend(true);
        // TODO set stress level
        await present({
            message: t("authPage.startingApp") + "...",
            cssClass: "aac-loading"
        });
        if (token) {
            addDeviceToken(token);
        }
        try {
            if (userData.aboutUser) {
                await pushOnboardingData({
                    jobType: userData.aboutUser.jobType,
                    sleepPattern: userData.aboutUser.sleep,
                    smokingStatus: userData.aboutUser.smoke,
                    dietType: userData.aboutUser.diet,
                    journalReminderTime: userData.aboutUser.journalReminderTime
                });
            }
            if (userData.recommendedBiomarkersToTrack) {
                const biomarkerIds = Object.values(
                    userData.recommendedBiomarkersToTrack
                ).flat();
                if (biomarkerIds.length > 0) {
                    await pushRecommendedBiomarkers(biomarkerIds);
                }
            }
            if (userData.stressLevel != null) {
                await createBiomarkerRecord({
                    biomarkerId: BiomarkerId.StressLevel,
                    unitId: "-",
                    createdAt: new Date().toISOString(),
                    value: userData.stressLevel,
                    valueOperator: "="
                });
            }
            await logFinishedOnboarding({ gender: userData.gender || "" });
            setTimeout(() => {
                setDisabledSend(false);
                dismiss();
                router.push("/app", "forward", "replace");
            }, 2000);
        } catch (error) {
            console.error("Error finishing onboarding:", error);
            dismiss();
            setDisabledSend(false);
            presentToast({
                message: t("authPage.errors.unexpectedError"),
                duration: 3000,
                color: "danger"
            });
        }
    };

    const goToPrevSlide = () => {
        if (!swiperInstance) {
            return;
        }
        if (slideIndex === 0) {
            router.push("/auth/intro", "back");
            return;
        }
        swiperInstance.allowSlidePrev = true;
        swiperInstance.slideTo(slideIndex - 1);
        setSlideIndex(slideIndex - 1);
        swiperInstance.allowSlidePrev = false;
    };

    const handleUserDataChange = (newData: Partial<OnboardingUserData>) => {
        setUserData((prev) => ({ ...prev, ...newData }));
    };

    const pageTitle = React.useMemo(() => {
        switch (slideIndex) {
            case 0:
                return t("authPage.basicInfo");
            case 1:
                return t("authPage.weightAndHeight");
            case 2:
                return t("authPage.bloodTestResults");
            case 3:
                return t("authPage.co2Tolerance.title");
            case 4:
                return t("authPage.notifications.title");
            case 5:
                return t("authPage.yourAccountTitle");
            case 6:
                return t("authPage.healthSync.title");
            case 7:
            case 8:
            case 9:
            case 10:
            case 11:
                return t("authPage.aboutYou.title");
            default:
                return "";
        }
    }, [slideIndex, t]);

    const skippableSlides = [2, 6];

    if (!isLocaleReady) {
        return null;
    }

    return (
        <IonPage className="onboarding-page" ref={page}>
            <IonHeader>
                <IonToolbar>
                    <IonButtons slot="start">
                        <BackButton onClick={goToPrevSlide} />
                    </IonButtons>
                    <IonTitle>{pageTitle}</IonTitle>
                    {skippableSlides.includes(slideIndex) && (
                        <IonButtons slot="end">
                            <IonButton
                                onClick={goToNextSlide}
                                data-test="skip-button"
                            >
                                {t("general.skip")}
                            </IonButton>
                        </IonButtons>
                    )}
                </IonToolbar>
            </IonHeader>
            <IonContent scrollY={false}>
                <Swiper
                    initialSlide={slideIndex}
                    onSwiper={(swiper: SwiperInterface) =>
                        setSwiperInstance(swiper)
                    }
                >
                    <SwiperSlide className="top-offset">
                        <BasicInfoSlide
                            userData={userData}
                            onUserDataChange={handleUserDataChange}
                            goToNextSlide={goToNextSlide}
                        />
                    </SwiperSlide>
                    <SwiperSlide className="top-offset">
                        <WeightAndHeightSlide
                            locale={locale}
                            onUserDataChange={handleUserDataChange}
                            goToNextSlide={goToNextSlide}
                        />
                    </SwiperSlide>
                    <SwiperSlide className="top-offset">
                        <BloodCheckSlide goToNextSlide={goToNextSlide} />
                    </SwiperSlide>
                    <SwiperSlide className="top-offset">
                        <Co2ToleranceSlide
                            presentingElement={presentingElement}
                            goToNextSlide={goToNextSlide}
                        />
                    </SwiperSlide>
                    <SwiperSlide className="slide-5 top-offset">
                        <NotificationsSlide
                            goToNextSlide={goToNextSlide}
                            isEnabled={isNotificationsEnabled}
                            requestPermissions={requestPermissions}
                            userData={userData}
                            onUserDataChange={handleUserDataChange}
                        />
                    </SwiperSlide>
                    <SwiperSlide className="slide-5 top-offset">
                        <AccountSlide
                            userData={userData as Required<OnboardingUserData>}
                            goToNextSlide={goToNextSlide}
                        />
                    </SwiperSlide>
                    <SwiperSlide className="top-offset">
                        <HealthSyncSlide goToNextSlide={goToNextSlide} />
                    </SwiperSlide>
                    <SwiperSlide className="top-offset">
                        <JobSelectionSlide
                            goToNextSlide={goToNextSlide}
                            userData={userData}
                            onUserDataChange={handleUserDataChange}
                        />
                    </SwiperSlide>
                    <SwiperSlide className="top-offset">
                        <SleepLengthSlide
                            goToNextSlide={goToNextSlide}
                            userData={userData}
                            onUserDataChange={handleUserDataChange}
                        />
                    </SwiperSlide>
                    <SwiperSlide className="top-offset">
                        <SmokerSlide
                            goToNextSlide={goToNextSlide}
                            userData={userData}
                            onUserDataChange={handleUserDataChange}
                        />
                    </SwiperSlide>
                    <SwiperSlide className="top-offset">
                        <DietSlide
                            goToNextSlide={goToNextSlide}
                            userData={userData}
                            onUserDataChange={handleUserDataChange}
                        />
                    </SwiperSlide>
                    <SwiperSlide className="top-offset">
                        <StressSlide
                            goToNextSlide={goToNextSlide}
                            userData={userData}
                            onUserDataChange={handleUserDataChange}
                        />
                    </SwiperSlide>
                    <SwiperSlide className="top-offset">
                        <RecommendedBiomarkersSlide
                            goToNextSlide={goToNextSlide}
                            userData={userData}
                            onUserDataChange={handleUserDataChange}
                        />
                    </SwiperSlide>
                    <SwiperSlide className="top-offset">
                        <FinishSlide
                            goToNextSlide={finishOnboarding}
                            presentingElement={presentingElement}
                            disabledSend={disabledSend}
                        />
                    </SwiperSlide>
                </Swiper>
            </IonContent>
        </IonPage>
    );
}

export default Onboarding;
