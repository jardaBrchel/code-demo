import {
    PersonalInfoItem,
    PersonalInfoListPicker
} from "../../components/PersonalInfoListPicker";
import { useTranslation } from "react-i18next";
import { OnboardingUserData, UserDietType } from "../Onboarding.type";

type AboutYouSlideProps = {
    goToNextSlide: () => void;
    userData: OnboardingUserData;
    onUserDataChange: (newData: Partial<OnboardingUserData>) => void;
};

function DietSlide({
    goToNextSlide,
    userData,
    onUserDataChange
}: AboutYouSlideProps) {
    const { t } = useTranslation();

    const saveAndContinue = async (optionId: UserDietType) => {
        onUserDataChange({
            aboutUser: {
                ...userData.aboutUser,
                diet: optionId
            }
        });
        setTimeout(() => {
            goToNextSlide();
        }, 800);
    };

    const dietOptions: PersonalInfoItem[] = [
        {
            id: "everything",
            label: t("authPage.aboutYou.diet.options.everything"),
            description: t(
                "authPage.aboutYou.diet.options.everythingDescription"
            ),
            icon: "🍛"
        },
        {
            id: "vegetarian",
            label: t("authPage.aboutYou.diet.options.vegetarian"),
            description: t(
                "authPage.aboutYou.diet.options.vegetarianDescription"
            ),
            icon: "🧀"
        },
        {
            id: "vegan",
            label: t("authPage.aboutYou.diet.options.vegan"),
            description: t("authPage.aboutYou.diet.options.veganDescription"),
            icon: "🌱"
        },
        {
            id: "pescatarian",
            label: t("authPage.aboutYou.diet.options.pescatarian"),
            description: t(
                "authPage.aboutYou.diet.options.pescatarianDescription"
            ),
            icon: "🐟"
        },
        {
            id: "carnivore",
            label: t("authPage.aboutYou.diet.options.carnivore"),
            description: t(
                "authPage.aboutYou.diet.options.carnivoreDescription"
            ),
            icon: "🍗"
        },
        {
            id: "other",
            label: t("authPage.aboutYou.diet.options.other"),
            description: t("authPage.aboutYou.diet.options.otherDescription"),
            icon: "🤷"
        }
    ];

    return (
        <div className="about-you-slide">
            <h1 className="section-headline">
                {t("authPage.aboutYou.diet.title")}
            </h1>
            <PersonalInfoListPicker
                items={dietOptions}
                onSelect={(id) => saveAndContinue(id as UserDietType)}
            />
        </div>
    );
}

export default DietSlide;
