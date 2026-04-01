import { useTranslation } from "react-i18next";
import { OnboardingUserData } from "../Onboarding.type";
import StressPicker from "../../../../components/StressPicker/StressPicker";

type AboutYouSlideProps = {
    goToNextSlide: () => void;
    userData: OnboardingUserData;
    onUserDataChange: (newData: Partial<OnboardingUserData>) => void;
};

function StressSlide({
    goToNextSlide,
    userData,
    onUserDataChange
}: AboutYouSlideProps) {
    const { t } = useTranslation();

    const saveAndContinue = async (stressLevel: number) => {
        onUserDataChange({
            stressLevel
        });
        setTimeout(() => {
            goToNextSlide();
        }, 800);
    };

    return (
        <div className="about-you-slide">
            <h1 className="section-headline">
                {t("authPage.aboutYou.stressLevel.title")}
            </h1>

            <div className="onboarding-stress-picker">
                <StressPicker
                    value={userData.stressLevel}
                    onChange={saveAndContinue}
                />
            </div>
        </div>
    );
}

export default StressSlide;
