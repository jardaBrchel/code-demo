import {
    PersonalInfoItem,
    PersonalInfoListPicker
} from "../../components/PersonalInfoListPicker";
import { useTranslation } from "react-i18next";
import { OnboardingUserData, UserJobType } from "../Onboarding.type";

type AboutYouSlideProps = {
    goToNextSlide: () => void;
    userData: OnboardingUserData;
    onUserDataChange: (newData: Partial<OnboardingUserData>) => void;
};

function JobSelectionSlide({
    goToNextSlide,
    userData,
    onUserDataChange
}: AboutYouSlideProps) {
    const { t } = useTranslation();

    const saveAndContinue = async (jobId: UserJobType) => {
        onUserDataChange({
            aboutUser: {
                ...userData.aboutUser,
                jobType: jobId
            }
        });
        setTimeout(() => {
            goToNextSlide();
        }, 800);
    };

    const jobOptions: PersonalInfoItem[] = [
        {
            id: "sedentary",
            label: t("authPage.aboutYou.job.options.sedentary"),
            description: t(
                "authPage.aboutYou.job.options.sedentaryDescription"
            ),
            icon: "‍‍🧑‍💻"
        },
        {
            id: "mixed",
            label: t("authPage.aboutYou.job.options.mixed"),
            description: t("authPage.aboutYou.job.options.mixedDescription"),
            icon: "🚶"
        },
        {
            id: "active",
            label: t("authPage.aboutYou.job.options.active"),
            description: t("authPage.aboutYou.job.options.activeDescription"),
            icon: "🏃"
        }
    ];

    return (
        <div className="about-you-slide">
            <h1 className="section-headline">
                {t("authPage.aboutYou.job.title")}
            </h1>
            <PersonalInfoListPicker
                items={jobOptions}
                onSelect={(id) => saveAndContinue(id as UserJobType)}
            />
        </div>
    );
}

export default JobSelectionSlide;
