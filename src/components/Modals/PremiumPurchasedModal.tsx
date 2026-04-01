import { IonButton, IonContent, IonFooter, IonModal } from "@ionic/react";
import { BaseModalProps } from "./modals.type";
import { useTranslation } from "react-i18next";

function PremiumPurchasedModal({
    isOpen,
    onClosed,
    presentingElement
}: BaseModalProps) {
    const { t } = useTranslation();

    return (
        <IonModal
            isOpen={isOpen}
            canDismiss={true}
            presentingElement={presentingElement ?? undefined}
            className="floating-modal premium-purchased"
            onDidDismiss={onClosed}
        >
            <IonContent className="ion-padding centered" scrollY={false}>
                <section>
                    <img
                        src="/assets/imgs/premium/crown_gold.svg"
                        alt=""
                        className="crown"
                    />
                    <h1 className="headline-3">
                        {t("premium.premiumPurchasedModal.title")}
                    </h1>
                    <p className="paragraph secondary centered">
                        {t("premium.premiumPurchasedModal.description")}
                    </p>
                </section>
            </IonContent>
            <IonFooter>
                <IonButton className="button golden" onClick={onClosed}>
                    {t("general.ok")}
                </IonButton>
            </IonFooter>
        </IonModal>
    );
}

export default PremiumPurchasedModal;
