import { IonButton } from "@ionic/react";
import { Device } from "@capacitor/device";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { FormCountryPicker } from "../../../../components/Form/CountryPicker/CountryPicker";
import FormDatepicker from "../../../../components/Form/FormDatepicker";
import FormInput from "../../../../components/Form/FormInput";
import GenderPicker from "../../../../components/Form/GenderPicker/GenderPicker";
import { getCountryCodeFromLanguageTag } from "../../../../utils/countries";
import { OnboardingUserData } from "../Onboarding.type";

export const toBirthDateValue = (date: Date) => {
    return date.toISOString().split("T")[0];
};

type BasicInfoSlideProps = {
    goToNextSlide: () => void;
    onUserDataChange: (newData: Partial<OnboardingUserData>) => void;
    userData: OnboardingUserData;
};

function BasicInfoSlide({
    goToNextSlide,
    userData,
    onUserDataChange
}: BasicInfoSlideProps) {
    const { register, handleSubmit, control, formState, setValue } = useForm({
        reValidateMode: "onBlur"
    });
    const [maxDate] = useState(new Date()); // Sets the max date to today
    const { errors } = formState;
    const { t } = useTranslation();

    // Prefill country from device language tag
    useEffect(() => {
        // Only prefill if country is not already set
        if (userData.country) {
            return;
        }

        const detectCountryFromLanguage = async () => {
            try {
                const languageTag = await Device.getLanguageTag();
                const countryCode = getCountryCodeFromLanguageTag(
                    languageTag.value
                );

                if (countryCode) {
                    setValue("country", countryCode, { shouldValidate: false });
                    onUserDataChange({ country: countryCode });
                }
            } catch (error) {
                // Fail silently - user can select country manually
                console.debug(
                    "Could not detect country from language tag:",
                    error
                );
            }
        };

        detectCountryFromLanguage();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); // Only run once on mount

    const onSubmit = (data: any) => {
        onUserDataChange({
            name: data.name,
            birthDate: data.birthDate,
            country: data.country
        });
        console.log("Submitted Data:", data);
        goToNextSlide();
    };

    return (
        <form className="aac-form" onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="slide-content">
                <FormInput
                    type="text"
                    label={t("authPage.name")}
                    placeholder={t("authPage.howToCallYou")}
                    field="name"
                    isRequired
                    register={register}
                    errors={errors}
                    dataTest="name-input"
                />

                <FormDatepicker
                    dataTest="datepicker-input"
                    field="birthDate"
                    label={t("authPage.dateOfBirth")}
                    placeholder={t("authPage.selectADate")}
                    isRequired
                    errors={errors}
                    max={toBirthDateValue(maxDate)}
                    control={control}
                    initialDate={toBirthDateValue(
                        new Date(
                            maxDate.getFullYear() - 20,
                            maxDate.getMonth(),
                            maxDate.getDate()
                        )
                    )}
                />

                <GenderPicker
                    onGenderChange={(gender) => onUserDataChange({ gender })}
                    value={userData.gender}
                    errors={errors}
                    control={control}
                />

                <FormCountryPicker
                    field="country"
                    label={t("authPage.country")}
                    placeholder={t("authPage.selectCountry")}
                    onCountryChange={(country) => onUserDataChange({ country })}
                    errors={errors}
                    control={control}
                    isRequired
                    dataTest="country-input"
                />
            </div>

            <IonButton
                className="button primary"
                type="submit"
                data-test="next-button"
            >
                {t("general.next")}
            </IonButton>
        </form>
    );
}

export default BasicInfoSlide;
