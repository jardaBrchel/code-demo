import "./PremiumBanner.scss";
import { IonButton, useIonRouter } from "@ionic/react";
import { useTranslation } from "react-i18next";

export function PremiumBanner() {
    const router = useIonRouter();
    const { t } = useTranslation();

    const onBannerClick = () => {
        router.push(`/purchase-premium`, "forward");
    };

    return (
        <div className="premium-banner">
            <h3 className="headline-2">{t("premium.becomePremium")}</h3>
            <p className="paragraph">{t("premium.premiumBannerDesc")}</p>
            <IonButton
                className="button white button-mini full"
                expand="block"
                onClick={onBannerClick}
                mode="ios"
            >
                {t("premium.moreAbout")}
            </IonButton>
            <img
                src="/assets/imgs/premium/crown_tilted.svg"
                alt=""
                className="crown"
            />
        </div>
    );
}
