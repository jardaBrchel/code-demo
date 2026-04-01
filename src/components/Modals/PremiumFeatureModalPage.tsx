import {
    IonButton,
    IonButtons,
    IonContent,
    IonFooter,
    IonHeader,
    IonPage,
    IonToolbar
} from "@ionic/react";
import React from "react";
import { useTranslation } from "react-i18next";
import BackButton from "../BackButton/BackButton";

export const PremiumFeatureModalPage = ({
    dismiss,
    isClosable = true
}: {
    dismiss: (data?: string | null | undefined | number, role?: string) => void;
    isClosable?: boolean;
}) => {
    const { t } = useTranslation();

    const goToPremium = () => {
        dismiss(null, "visit-premium");
    };

    return (
        <IonPage>
            {!isClosable && (
                <IonHeader>
                    <IonToolbar>
                        <IonButtons slot="start">
                            <BackButton />
                        </IonButtons>
                    </IonToolbar>
                </IonHeader>
            )}
            <IonContent className="ion-padding centered" scrollY={false}>
                <section>
                    {isClosable && (
                        <img
                            src="/assets/icons/modals/close_cross.svg"
                            alt=""
                            className="close-btn"
                            onClick={() => dismiss(null, "cancel")}
                        />
                    )}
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
        </IonPage>
    );
};
