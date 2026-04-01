import {
    IonButton,
    IonButtons,
    IonDatetime,
    IonInput,
    IonModal
} from "@ionic/react";
import { useRef, useState } from "react";
import { FieldErrors, UseFormRegister } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { addLeadingZero } from "../../utils/numbers";

type Props = {
    field: string;
    label: string;
    placeholder?: string;
    isRequired?: boolean;
    register: UseFormRegister<any>;
    errors: FieldErrors<any>;
    defaultValue?: string;
    setter: (field: any, value: any) => void;
};

export function FormTime({
    field,
    label,
    placeholder,
    isRequired,
    register,
    errors,
    setter
}: Props) {
    const { t } = useTranslation();
    const timePickerRef = useRef<HTMLIonDatetimeElement>(null);
    const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);

    const handleDoneClick = () => {
        if (timePickerRef.current) {
            timePickerRef.current?.confirm();
            let dateValue = timePickerRef.current.value as string;
            if (!dateValue) {
                dateValue = new Date().toISOString();
            }
            const theDate = new Date(dateValue);
            const hoursAndMinutes =
                addLeadingZero(theDate.getHours()) +
                ":" +
                addLeadingZero(theDate.getMinutes());
            setter(field, hoursAndMinutes);

            setIsDatePickerOpen(false);
        }
        setIsDatePickerOpen(false);
    };

    return (
        <section className="form-input">
            <span className="label">{label}</span>
            <IonInput
                mode="ios"
                type={"text"}
                placeholder={placeholder}
                onClick={() => setIsDatePickerOpen(true)}
                {...register(field, {
                    required: isRequired
                        ? t("general.requiredField")
                        : undefined
                })}
            ></IonInput>
            {errors[field] && (
                <span className="validation-error">
                    {errors[field]?.message as string}
                </span>
            )}

            <IonModal
                isOpen={isDatePickerOpen}
                keepContentsMounted={true}
                className="modal-with-datepicker"
            >
                <IonDatetime
                    ref={timePickerRef}
                    id="datetime"
                    presentation="time"
                    className="datepicker-modal"
                >
                    <IonButtons slot="buttons">
                        <IonButton
                            color="danger"
                            onClick={() => setIsDatePickerOpen(false)}
                        >
                            {t("general.cancel")}
                        </IonButton>
                        <IonButton color="primary" onClick={handleDoneClick}>
                            {t("general.done")}
                        </IonButton>
                    </IonButtons>
                </IonDatetime>
            </IonModal>
        </section>
    );
}
