import {
    PersonalInfoItem,
    PersonalInfoListPicker
} from "../../components/PersonalInfoListPicker";
import { useTranslation } from "react-i18next";
import { OnboardingUserData, UserSmokeType } from "../Onboarding.type";

type AboutYouSlideProps = {
    goToNextSlide: () => void;
    userData: OnboardingUserData;
    onUserDataChange: (newData: Partial<OnboardingUserData>) => void;
};

function SmokerSlide({
    goToNextSlide,
    userData,
    onUserDataChange
}: AboutYouSlideProps) {
    const { t } = useTranslation();

    const saveAndContinue = async (optionId: UserSmokeType) => {
        onUserDataChange({
            aboutUser: {
                ...userData.aboutUser,
                smoke: optionId
            }
        });
        setTimeout(() => {
            goToNextSlide();
        }, 800);
    };

    const smokeOptions: PersonalInfoItem[] = [
        {
            id: "never",
            label: t("authPage.aboutYou.smoke.options.no"),
            icon: "🚭"
        },
        {
            id: "occasional",
            label: t("authPage.aboutYou.smoke.options.occasional"),
            icon: "💨"
        },
        {
            id: "regular",
            label: t("authPage.aboutYou.smoke.options.regular"),
            icon: "🚬"
        }
    ];

    return (
        <div className="about-you-slide">
            <h1 className="section-headline">
                {t("authPage.aboutYou.smoke.title")}
            </h1>
            <PersonalInfoListPicker
                items={smokeOptions}
                onSelect={(id) => saveAndContinue(id as UserSmokeType)}
            />
        </div>
    );
}

export default SmokerSlide;
