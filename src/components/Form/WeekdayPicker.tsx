import { useMemo } from "react";
import { Controller, FieldErrors } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useLocale } from "../../db/db-hooks";
import { doesWeekStartWithSunday } from "../../utils/date";

// Weekdays are as per https://ionicframework.com/docs/native/local-notifications#weekday
// Means starting with Sunday = 1, Monday = 2, ..., Saturday = 7

type Props = {
    field: string;
    label: string;
    isRequired?: boolean;
    errors: FieldErrors<any>;
    control: any;
};

export function WeekdayPicker({
    label,
    field,
    isRequired,
    errors,
    control
}: Props) {
    const { t } = useTranslation();
    const { locale } = useLocale();

    const weekdays = useMemo(() => {
        const weekdaysArray = [
            { label: t("general.weekdaysShort.su"), value: 1 },
            { label: t("general.weekdaysShort.mo"), value: 2 },
            { label: t("general.weekdaysShort.tu"), value: 3 },
            { label: t("general.weekdaysShort.we"), value: 4 },
            { label: t("general.weekdaysShort.th"), value: 5 },
            { label: t("general.weekdaysShort.fr"), value: 6 },
            { label: t("general.weekdaysShort.sa"), value: 7 }
        ];
        if (!doesWeekStartWithSunday(locale)) {
            return [...weekdaysArray.slice(1), weekdaysArray[0]];
        }

        return weekdaysArray;
    }, [locale, t]);

    const changeValues = (value: number, field: any) => {
        if (field.value.includes(value)) {
            const newVal = field.value.filter((v: number) => v !== value);
            if (!newVal.length) {
                field.onChange(undefined);
            }
            field.onChange(newVal);
        } else {
            field.onChange([...field.value, value]);
        }
    };

    return (
        <section className="form-input">
            <span className="label">{label}</span>
            <Controller
                name={field}
                rules={{
                    required: isRequired
                        ? t("general.requiredField")
                        : undefined
                }}
                control={control}
                render={({ field }) => (
                    <div className={"weekdays-picker"}>
                        {weekdays.map((day) => (
                            <div
                                key={day.value}
                                className={`day ${field.value.includes(day.value) ? "selected" : ""}`}
                                onClick={() => changeValues(day.value, field)}
                            >
                                {day.label}
                            </div>
                        ))}
                    </div>
                )}
            />

            {errors[field] && (
                <span className="validation-error">
                    {errors[field]?.message as string}
                </span>
            )}
        </section>
    );
}
