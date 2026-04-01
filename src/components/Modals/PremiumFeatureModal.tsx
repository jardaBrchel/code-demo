import {
    IonButton,
    IonContent,
    IonFooter,
    IonModal,
    useIonRouter
} from "@ionic/react";
import { BaseModalProps } from "./modals.type";
import React from "react";
import { useTranslation } from "react-i18next";

function PremiumFeatureModal({
    isOpen,
    onClosed,
    presentingElement
}: BaseModalProps) {
    const router = useIonRouter();
    const { t } = useTranslation();

    const goToPremium = () => {
        router.push("/purchase-premium");
        onClosed();
    };

    return (
        <IonModal
            isOpen={isOpen}
            canDismiss={true}
            presentingElement={presentingElement ?? undefined}
            className="floating-modal premium-feature"
            onDidDismiss={onClosed}
        >
            <IonContent className="ion-padding centered" scrollY={false}>
                <section>
                    <img
                        src="/assets/icons/modals/close_cross.svg"
                        alt=""
                        className="close-btn"
                        onClick={onClosed}
                    />
                    <img
                        src="/assets/imgs/premium/crown_gold.svg"
                        alt=""
                        className="crown"
                    />
                    <h1 className="headline-3">
                        {t("premium.premiumFeaturesModal.title")}
                    </h1>
                    <p className="paragraph secondary centered">
                        {t("premium.premiumFeaturesModal.description")}
                    </p>
                    <ul className="premium-features">
                        <li>
                            <h3>
                                {t("premium.premiumFeaturesModal.feature1")}
                            </h3>
                        </li>
                        <li>
                            <h3>
                                {t("premium.premiumFeaturesModal.feature3")}
                            </h3>
                        </li>
                    </ul>
                </section>
            </IonContent>
            <IonFooter>
                <IonButton className="button primary" onClick={goToPremium}>
                    {t("premium.moreAbout")}
                </IonButton>
            </IonFooter>
        </IonModal>
    );
}

export default PremiumFeatureModal;
