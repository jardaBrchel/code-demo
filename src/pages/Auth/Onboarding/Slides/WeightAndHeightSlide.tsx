import { IonButton } from "@ionic/react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Bmi } from "../../../../components/Form/BMI/Bmi";
import FormInput from "../../../../components/Form/FormInput";
import { FormSelect } from "../../../../components/Form/FormSelect";
import { HeightInput } from "../../../../components/Form/HeightInput/HeightInput";
import { IMPERIAL_COUNTRIES } from "../../../../config";
import {
    HeightUnitEnum,
    heightUnitSchema,
    WeightUnitEnum,
    weightUnitSchema
} from "../../../../db/db-schemas";
import { OnboardingUserData } from "../Onboarding.type";

type WeightAndHeightSlideProps = {
    goToNextSlide: () => void;
    onUserDataChange: (newUserData: Partial<OnboardingUserData>) => void;
    locale?: string;
};

const weightUnitsOptions = [
    { value: weightUnitSchema.enum.kg, label: weightUnitSchema.enum.kg },
    { value: weightUnitSchema.enum.lbs, label: weightUnitSchema.enum.lbs }
];
const heightUnitsOptions = [
    { value: heightUnitSchema.enum.cm, label: heightUnitSchema.enum.cm },
    { value: heightUnitSchema.enum.ft, label: heightUnitSchema.enum.ft }
];

function WeightAndHeightSlide({
    goToNextSlide,
    onUserDataChange,
    locale
}: WeightAndHeightSlideProps) {
    const country: string = locale?.split("-")[1] || locale || "";
    const { register, handleSubmit, control, formState, watch, setValue } =
        useForm<{
            weightUnits: WeightUnitEnum;
            heightUnits: HeightUnitEnum;
            weight: number | undefined;
            height: number | undefined;
        }>({
            reValidateMode: "onBlur",
            defaultValues: {
                weightUnits: IMPERIAL_COUNTRIES.includes(country)
                    ? weightUnitSchema.enum.lbs
                    : weightUnitSchema.enum.kg,
                heightUnits: IMPERIAL_COUNTRIES.includes(country)
                    ? heightUnitSchema.enum.ft
                    : heightUnitSchema.enum.cm,
                weight: undefined,
                height: undefined
            }
        });

    const [isImperial, setIsImperial] = useState(
        watch("heightUnits") === heightUnitSchema.enum.ft
    );

    const { errors } = formState;
    const { t } = useTranslation();

    const onSubmit = (data: any) => {
        onUserDataChange(data);
        goToNextSlide();
    };

    return (
        <>
            <form
                className="aac-form"
                onSubmit={handleSubmit(onSubmit)}
                noValidate
            >
                <div className="slide-content">
                    <section className="form-section">
                        <span className="label">{t("profilePage.weight")}</span>
                        <section className="input-row">
                            <FormInput
                                dataTest="weight-input"
                                type="number"
                                placeholder={t("profilePage.enterWeight")}
                                field="weight"
                                isRequired
                                register={register("weight", {
                                    setValueAs: (value) =>
                                        value === ""
                                            ? undefined
                                            : Number(value),
                                    required: t("general.requiredField")
                                })}
                                errors={errors}
                            />
                            <FormSelect
                                dataTest="weight-unit-select"
                                field="weightUnits"
                                placeholder={t("profilePage.selectUnit")}
                                isRequired
                                register={register}
                                errors={errors}
                                options={weightUnitsOptions}
                            />
                        </section>
                    </section>

                    <section className="form-section">
                        <span className="label">{t("profilePage.height")}</span>
                        <section className="input-row">
                            <HeightInput
                                dataTest="height-input"
                                isImperial={isImperial}
                                errors={errors}
                                control={control}
                                setValue={setValue} // Pass setValue to HeightInput
                            />
                            <FormSelect
                                dataTest="height-unit-select"
                                field="heightUnits"
                                placeholder={t("profilePage.selectUnit")}
                                isRequired
                                register={register}
                                errors={errors}
                                options={heightUnitsOptions}
                                onChange={(value) =>
                                    setIsImperial(
                                        value === heightUnitSchema.enum.ft
                                    )
                                }
                            />
                        </section>
                    </section>

                    <Bmi
                        height={watch("height")}
                        weight={watch("weight")}
                        weightUnits={watch("weightUnits")}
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
        </>
    );
}

export default WeightAndHeightSlide;
