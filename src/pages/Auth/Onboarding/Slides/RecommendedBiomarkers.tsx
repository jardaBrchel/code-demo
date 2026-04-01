import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { OnboardingUserData } from "../Onboarding.type";
import { RecommendedBiomarkersList } from "../../components/RecommendedBiomarkersList";
import { IonButton } from "@ionic/react";

type AboutYouSlideProps = {
    goToNextSlide: () => void;
    userData: OnboardingUserData;
    onUserDataChange: (newData: Partial<OnboardingUserData>) => void;
};

function RecommendedBiomarkersSlide({
    userData,
    goToNextSlide
}: AboutYouSlideProps) {
    const { t } = useTranslation();
    const recommended = userData.recommendedBiomarkersToTrack;

    const emojiMap: Record<string, string> = {
        vitamins: "💊",
        lipids: "🫀",
        hormones: "🧬"
    };

    const orderedTypes = useMemo(
        () => ["vitamins", "lipids", "hormones"] as const,
        []
    );

    return (
        <div className="recommended-biomarkers-slide">
            <h1 className="section-headline">
                {t("authPage.aboutYou.recommendedBiomarkers.title")}
            </h1>
            <p className="paragraph secondary">
                {t("authPage.aboutYou.recommendedBiomarkers.description")}
            </p>
            <div className="recommended-biomarkers-cards">
                {orderedTypes.map((type) => {
                    const biomarkers = recommended?.[type] || [];

                    if (biomarkers.length === 0) {
                        return null;
                    }

                    return (
                        <RecommendedBiomarkersList
                            key={type}
                            typeLabel={`${emojiMap[type]} ${t(`authPage.aboutYou.recommendedBiomarkers.types.${type}`)}`}
                            biomarkers={biomarkers}
                        />
                    );
                })}
            </div>
            <IonButton
                data-test="recommended-biomarkers-next-button"
                className="button primary"
                onClick={() => goToNextSlide()}
            >
                {t("general.next")}
            </IonButton>
        </div>
    );
}

export default RecommendedBiomarkersSlide;
