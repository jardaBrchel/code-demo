import { IonButton, IonDatetime, IonModal } from "@ionic/react";
import { ModalWithResultProps } from "./modals.type";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { useLocale } from "../../db/db-hooks";

type DatePickerModalProps = ModalWithResultProps & {
    onSaved: (date: string) => void;
    initialDate?: string;
    title?: string;
    max?: string;
    min?: string;
};

function DatePickerModal({
    isOpen,
    onClosed,
    onSaved,
    initialDate,
    title,
    max,
    min
}: DatePickerModalProps) {
    const { locale } = useLocale();
    const { t } = useTranslation();
    const selectedDate = useRef<string | null>(
        initialDate || new Date().toISOString()
    );

    const save = async () => {
        if (selectedDate.current) {
            onSaved(selectedDate.current);
        }
    };

    return (
        <IonModal
            isOpen={isOpen}
            initialBreakpoint={1}
            breakpoints={[0, 1]}
            canDismiss={false}
            onDidDismiss={() => onClosed()}
            className="auto-height-modal datepicker-modal"
            handle={false}
        >
            <section className="datepicker-modal-header">
                {title && <p className="title paragraph centered">{title}</p>}
                <img
                    src="/assets/icons/modals/close_cross.svg"
                    alt=""
                    className="close-btn"
                    onClick={() => onClosed()}
                />
            </section>
            <IonDatetime
                locale={locale}
                value={selectedDate.current || undefined}
                onIonChange={(e) => {
                    selectedDate.current = e.detail.value as string | null;
                }}
                presentation="date"
                preferWheel={true}
                max={max || new Date().toISOString()}
                min={min || undefined}
            ></IonDatetime>
            <IonButton
                className="button primary"
                type="submit"
                onClick={save}
                data-test="datepicker-save-button"
            >
                {t("general.done")}
            </IonButton>
        </IonModal>
    );
}

export default DatePickerModal;
