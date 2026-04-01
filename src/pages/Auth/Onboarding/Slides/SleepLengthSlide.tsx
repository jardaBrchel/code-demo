import {
    PersonalInfoItem,
    PersonalInfoListPicker
} from "../../components/PersonalInfoListPicker";
import { useTranslation } from "react-i18next";
import { OnboardingUserData, UserSleepType } from "../Onboarding.type";

type AboutYouSlideProps = {
    goToNextSlide: () => void;
    userData: OnboardingUserData;
    onUserDataChange: (newData: Partial<OnboardingUserData>) => void;
};

function SleepLengthSlide({
    goToNextSlide,
    userData,
    onUserDataChange
}: AboutYouSlideProps) {
    const { t } = useTranslation();

    const saveAndContinue = async (optionId: UserSleepType) => {
        onUserDataChange({
            aboutUser: {
                ...userData.aboutUser,
                sleep: optionId
            }
        });
        setTimeout(() => {
            goToNextSlide();
        }, 800);
    };

    const sleepOptions: PersonalInfoItem[] = [
        {
            id: "under6",
            label: t("authPage.aboutYou.sleep.options.under6"),
            icon: "‍6️⃣"
        },
        {
            id: "6to7",
            label: t("authPage.aboutYou.sleep.options.6to7"),
            icon: "7️⃣"
        },
        {
            id: "7to8",
            label: t("authPage.aboutYou.sleep.options.7to8"),
            icon: "8️⃣"
        },
        {
            id: "8to9",
            label: t("authPage.aboutYou.sleep.options.8to9"),
            icon: "9️⃣"
        },
        {
            id: "over9",
            label: t("authPage.aboutYou.sleep.options.over9"),
            icon: "🔟"
        }
    ];

    return (
        <div className="about-you-slide">
            <h1 className="section-headline">
                {t("authPage.aboutYou.sleep.title")}
            </h1>
            <PersonalInfoListPicker
                items={sleepOptions}
                onSelect={(id) => saveAndContinue(id as UserSleepType)}
            />
        </div>
    );
}

export default SleepLengthSlide;
