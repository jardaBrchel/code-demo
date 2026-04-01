import { useRef } from "react";
import { Control, Controller, FieldErrors } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { GenderEnum, genderSchema } from "../../../db/db-schemas";
import "./GenderPicker.scss";

type GenderPickerProps = {
    onGenderChange: (gender: GenderEnum) => void;
    value?: GenderEnum | undefined;
    errors: FieldErrors<any>;
    control: Control<any>;
};

function GenderPicker({
    onGenderChange,
    value,
    errors,
    control
}: GenderPickerProps) {
    const maleRef = useRef<HTMLInputElement>(null);
    const femaleRef = useRef<HTMLInputElement>(null);
    const otherRef = useRef<HTMLInputElement>(null);
    const { t } = useTranslation();

    const maleCheck = () => {
        maleRef.current?.click();
        onGenderChange(genderSchema.Enum.male);
    };
    const femaleCheck = () => {
        femaleRef.current?.click();
        onGenderChange(genderSchema.Enum.female);
    };
    const otherCheck = () => {
        otherRef.current?.click();
        onGenderChange(genderSchema.Enum.other);
    };

    return (
        <section className="form-input">
            <span className="label">{t("authPage.gender")}</span>
            <section className="gender-options">
                <div
                    className={`option ${value === genderSchema.Enum.male ? "active" : ""}`}
                    onClick={() => maleCheck()}
                    data-test="gender-male"
                >
                    <img
                        src="/assets/imgs/settings/gender_male_blue.svg"
                        alt=""
                    />
                    <span className="gender-label">{t("authPage.male")} </span>
                </div>
                <div
                    className={`option ${value === genderSchema.Enum.female ? "active" : ""}`}
                    onClick={() => femaleCheck()}
                    data-test="gender-female"
                >
                    <img src="/assets/imgs/settings/gender_female.svg" alt="" />
                    <span className="gender-label">{t("authPage.female")}</span>
                </div>
                <div
                    className={`option ${value === genderSchema.Enum.other ? "active" : ""}`}
                    onClick={() => otherCheck()}
                    data-test="gender-other"
                >
                    <img src="/assets/imgs/settings/gender_other.svg" alt="" />
                    <span className="gender-label">{t("authPage.other")}</span>
                </div>
            </section>
            {errors.gender && (
                <span className="validation-error">
                    {errors.gender?.message as string}
                </span>
            )}

            <Controller
                name="gender"
                control={control}
                rules={{ required: t("authPage.genderRequired") }}
                render={({ field }) => (
                    <div className="gender-radio-group">
                        <label>
                            <input
                                type="radio"
                                value={genderSchema.Enum.male}
                                checked={field.value === genderSchema.Enum.male}
                                onChange={() =>
                                    field.onChange(genderSchema.Enum.male)
                                }
                                ref={maleRef}
                            />
                            {t("authPage.male")}
                        </label>
                        <label>
                            <input
                                type="radio"
                                value={genderSchema.Enum.female}
                                checked={
                                    field.value === genderSchema.Enum.female
                                }
                                onChange={() =>
                                    field.onChange(genderSchema.Enum.female)
                                }
                                ref={femaleRef}
                            />
                            {t("authPage.female")}
                        </label>
                        <label>
                            <input
                                type="radio"
                                value={genderSchema.Enum.other}
                                checked={
                                    field.value === genderSchema.Enum.other
                                }
                                onChange={() =>
                                    field.onChange(genderSchema.Enum.other)
                                }
                                ref={otherRef}
                            />
                            {t("authPage.other")}
                        </label>
                    </div>
                )}
            />
        </section>
    );
}

export default GenderPicker;
