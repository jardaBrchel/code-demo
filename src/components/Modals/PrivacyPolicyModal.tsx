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
import { CsPrivacyPolicy } from "./PrivacyPolicy/cs";
import { EnPrivacyPolicy } from "./PrivacyPolicy/en";
import { getLangFromLocale } from "../../utils/i18n/locales";

function PrivacyPolicyModal({
    isOpen,
    onClosed,
    presentingElement
}: BaseModalProps) {
    const { locale } = useLocale();
    const { t } = useTranslation();
    const lang = getLangFromLocale(locale);

    const pageContent = match(lang)
        .with("cs", () => <CsPrivacyPolicy />)
        .otherwise(() => <EnPrivacyPolicy />);

    return (
        <IonModal
            isOpen={isOpen}
            canDismiss={true}
            presentingElement={presentingElement ?? undefined}
            className="aac-modal"
            onDidDismiss={onClosed}
        >
            <IonContent className="ion-padding">
                <IonHeader>
                    <IonToolbar>
                        <IonTitle>{t("general.privacyPolicy")}</IonTitle>
                        <IonButtons slot="end">
                            <IonButton onClick={onClosed}>
                                {t("general.close")}
                            </IonButton>
                        </IonButtons>
                    </IonToolbar>
                </IonHeader>

                {pageContent}
            </IonContent>
        </IonModal>
    );
}

export default PrivacyPolicyModal;
