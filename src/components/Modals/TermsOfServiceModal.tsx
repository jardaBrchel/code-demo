import {
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonModal,
    IonTitle,
    IonToolbar
} from "@ionic/react";
import { useTranslation } from "react-i18next";
import { match } from "ts-pattern";
import { useLocale } from "../../db/db-hooks";
import { BaseModalProps } from "./modals.type";
import { CsTermsOfService } from "./TermsOfService/cs";
import { EnTermsOfService } from "./TermsOfService/en";
import { getLangFromLocale } from "../../utils/i18n/locales";

function TermsOfServiceModal({
    isOpen,
    onClosed,
    presentingElement
}: BaseModalProps) {
    const { locale } = useLocale();
    const { t } = useTranslation();
    const lang = getLangFromLocale(locale);

    const pageContent = match(lang)
        .with("cs", () => <CsTermsOfService />)
        .otherwise(() => <EnTermsOfService />);

    return (
        <IonModal
            isOpen={isOpen}
            canDismiss={true}
            presentingElement={presentingElement ?? undefined}
            className="mevu-modal"
            onDidDismiss={onClosed}
        >
            <IonHeader>
                <IonToolbar>
                    <IonTitle>{t("general.termsOfUse")}</IonTitle>
                    <IonButtons slot="end">
                        <IonButton onClick={onClosed}>
                            {t("general.close")}
                        </IonButton>
                    </IonButtons>
                </IonToolbar>
            </IonHeader>
            <IonContent className="ion-padding">{pageContent}</IonContent>
        </IonModal>
    );
}

export default TermsOfServiceModal;
