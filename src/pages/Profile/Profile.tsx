import {
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonIcon,
    IonPage,
    IonToolbar,
    useIonRouter
} from "@ionic/react";
import { chevronForward, settingsOutline } from "ionicons/icons";
import React, { useRef } from "react";
import { useTranslation } from "react-i18next";
import { PremiumBanner } from "../../components/PremiumBanner/PremiumBanner";
import { ProfileBloodStatus } from "../../features/status/ProfileBloodStatus/ProfileBloodStatus";
import { ProfileBodyStatus } from "../../features/status/ProfileBodyStatus/ProfileBodyStatus";
import { ProfileMindStatus } from "../../features/status/ProfileMindStatus/ProfileMindStatus";
import { useCurrentUser } from "../../features/users/users-db-hooks";
import { useXpSummary } from "../../features/xp/xp-db-hooks";
import ProfileBioAgeCard from "./ProfileBioAgeCard/ProfileBioAgeCard";
import { ProfileHeader } from "./ProfileHeader/ProfileHeader";
import ProfileLevelCard from "./ProfileLevelCard/ProfileLevelCard";
import ProfileStreakCard from "./ProfileStreakCard/ProfileStreakCard";
import "./Profile.scss";

const Profile: React.FC = () => {
    const { user, isPremium } = useCurrentUser();
    const { data: xpSummary } = useXpSummary({ refresh: true });
    const router = useIonRouter();
    const { t } = useTranslation();
    const page = useRef(null);

    return (
        <IonPage ref={page}>
            <IonHeader>
                <IonToolbar>
                    <IonButtons slot="end">
                        <IonButton
                            aria-label={t("settingsPage.settings")}
                            onClick={() => router.push("/settings", "forward")}
                        >
                            <IonIcon
                                icon={settingsOutline}
                                className="profile-settings-icon"
                            />
                        </IonButton>
                    </IonButtons>
                </IonToolbar>
            </IonHeader>
            <IonContent className="profile-page">
                <div className="profile-content">
                    <section className="profile-group">
                        <ProfileHeader
                            userName={user?.name}
                            avatarUrl={user?.avatarUrl}
                            xpSummary={xpSummary}
                            userCreatedAt={user?.createdAt}
                            isPremium={isPremium}
                        />

                        {!isPremium && (
                            <div className="profile-page__premium">
                                <PremiumBanner />
                            </div>
                        )}

                        <ProfileLevelCard
                            xpSummary={xpSummary}
                            presentingElement={page.current}
                        />

                        <ProfileStreakCard />

                        <ProfileBioAgeCard
                            userBirthDate={user?.birthDate ?? null}
                        />
                    </section>

                    <div className="profile-section">
                        <div
                            className="profile-section__header"
                            onClick={() =>
                                router.push("/profile/body-status", "forward")
                            }
                        >
                            <span className="profile-section__title">
                                {t("profile.bodyStatus")}
                            </span>
                            <IonIcon
                                icon={chevronForward}
                                className="profile-section__chevron"
                            />
                        </div>
                        <ProfileBodyStatus />
                    </div>

                    <div className="profile-section">
                        <div
                            className="profile-section__header"
                            onClick={() =>
                                router.push("/profile/mind-status", "forward")
                            }
                        >
                            <span className="profile-section__title">
                                {t("profile.mindStatus")}
                            </span>
                            <IonIcon
                                icon={chevronForward}
                                className="profile-section__chevron"
                            />
                        </div>
                        <ProfileMindStatus />
                    </div>

                    <div className="profile-section">
                        <div
                            className="profile-section__header"
                            onClick={() =>
                                router.push("/profile/blood-status", "forward")
                            }
                        >
                            <span className="profile-section__title">
                                {t("profile.bloodStatus")}
                            </span>
                            <IonIcon
                                icon={chevronForward}
                                className="profile-section__chevron"
                            />
                        </div>
                        <ProfileBloodStatus />
                    </div>
                </div>
            </IonContent>
        </IonPage>
    );
};

export default Profile;
