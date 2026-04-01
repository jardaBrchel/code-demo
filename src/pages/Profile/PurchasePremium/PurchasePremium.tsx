import {
    IonAccordion,
    IonAccordionGroup,
    IonButtons,
    IonContent,
    IonHeader,
    IonItem,
    IonLabel,
    IonPage,
    IonToolbar,
    isPlatform,
    useIonAlert,
    useIonLoading,
    useIonRouter
} from "@ionic/react";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import BackButton from "../../../components/BackButton/BackButton";
import PremiumPurchasedModal from "../../../components/Modals/PremiumPurchasedModal";
import PrivacyPolicyModal from "../../../components/Modals/PrivacyPolicyModal";
import TermsOfServiceModal from "../../../components/Modals/TermsOfServiceModal";
import { PURCHASE_IDS } from "../../../config";
import { setPremium } from "../../../db/db-queries";
import { trackEvent } from "../../../features/events/events-api";
import { useMembershipProducts } from "../../../features/memberships/memberships-db-hooks";
import { StoreProduct } from "../../../features/memberships/memberships-types";
import {
    getMembershipOffer,
    resetMembershipsFlags
} from "../../../features/memberships/memberships-utils";
import { useCurrentUser } from "../../../features/users/users-db-hooks";
import { useAppsFlyer } from "../../../hooks/useAppsFlyer";
import "./PurchasePremium.scss";

const RatingBox = ({ name, review }: { name: string; review: string }) => {
    return (
        <div className="rating-box">
            <div className="rating-header">
                <span className="name">{name}</span>
                <span className="stars">⭐⭐⭐⭐⭐</span>
            </div>
            <p className="paragraph secondary">{review}</p>
        </div>
    );
};

const PurchasePremium: React.FC = () => {
    const [isPrivacyPolicyOpen, setIsPrivacyPolicyOpen] = useState(false);
    const [isTermsOfUseOpen, setIsTermsOfUseOpen] = useState(false);
    const [isPremiumPurchasedOpen, setIsPremiumPurchasedOpen] = useState(false);
    const { t } = useTranslation();
    const [presentingElement, setPresentingElement] =
        useState<HTMLElement | null>(null);
    const page = useRef(null);
    const { user } = useCurrentUser();
    const membershipProducts = useMembershipProducts();
    const productBought = useRef(false);
    const [productMonth, setProductMonth] = useState<StoreProduct | undefined>(
        undefined
    );
    const [productYear, setProductYear] = useState<StoreProduct | undefined>(
        undefined
    );
    const [presentLoading, dismissLoading] = useIonLoading();
    const [presentAlert] = useIonAlert();
    const router = useIonRouter();
    const { logPurchase } = useAppsFlyer();

    const platformType = isPlatform("android") ? "android" : "ios";

    useEffect(() => {
        setPresentingElement(page.current);
    }, []);

    useEffect(() => {
        if (membershipProducts) {
            setProductMonth(
                membershipProducts.find((p) => p.id === PURCHASE_IDS.MONTH)
            );
            setProductYear(
                membershipProducts.find((p) => p.id === PURCHASE_IDS.YEAR)
            );
        }
    }, [membershipProducts]);

    const showLoading = async () => {
        presentLoading({
            message: t("general.loading") + "..."
        });
    };

    const purchase = (productId: string) => {
        // On local just do the purchase
        if (!isPlatform("cordova")) {
            setPremium(true);
            resetMembershipsFlags();
            setIsPremiumPurchasedOpen(true);
            return;
        }

        try {
            showLoading();
            // Order command to the store
            console.log("ORDER PRODUCT: " + JSON.stringify(productId));
            const offer = getMembershipOffer(productId);

            if (!offer) {
                return;
            }

            offer.order().then((error: any) => {
                if (error) {
                    dismissLoading();
                } else {
                    if (isPlatform("ios")) {
                        CdvPurchase.store.localReceipts[0].verify();
                    }
                    resetMembershipsFlags();
                    if (!productBought.current) {
                        dismissLoading();
                        setPremium(true);
                        setIsPremiumPurchasedOpen(true);
                        logPurchase({
                            price:
                                (offer.pricingPhases[0]?.priceMicros || 0) /
                                1000000,
                            currency: offer.pricingPhases[0]?.currency || "",
                            productId
                        });
                        trackEvent({
                            userId: user?.id as string,
                            eventId: "purchase",
                            payload: {
                                productId,
                                platform: platformType
                            }
                        });
                    }
                    productBought.current = true;
                }
            });
            const theProduct = CdvPurchase.store.get(productId);
            console.log("PURCHASED PRODUCT: " + JSON.stringify(theProduct));
            console.log("Finished Purchase");
        } catch (err) {
            dismissLoading();
            console.log("Error Ordering: " + JSON.stringify(err));
            presentAlert({
                header: t("purchasePage.purchasedFailed"),
                message: t("purchasePage.purchasedFailedDesc"),
                buttons: [t("general.ok")]
            });
        }
    };

    const restorePurchase = async () => {
        if (!isPlatform("ios")) {
            return;
        }

        await showLoading();
        try {
            await CdvPurchase.store.restorePurchases();
        } catch (err) {
            console.error(err);
        }
        setTimeout(() => {
            dismissLoading();
        }, 700);
    };

    return (
        <IonPage ref={page}>
            <IonHeader>
                <IonToolbar>
                    <IonButtons slot="start">
                        <BackButton />
                    </IonButtons>
                </IonToolbar>
            </IonHeader>
            <IonContent className="purchase-premium-page">
                <h1 className="headline-1 main-headline">
                    {t("purchasePage.title")}
                </h1>
                <ul className="premium-features">
                    <li>
                        <h3>{t("purchasePage.feature1")}</h3>
                        <p>{t("purchasePage.feature1Desc")}</p>
                    </li>
                    <li>
                        <h3>{t("purchasePage.feature3")}</h3>
                        <p>{t("purchasePage.feature3Desc")}</p>
                    </li>
                    <li>
                        <h3>{t("purchasePage.feature4")}</h3>
                        <p>{t("purchasePage.feature4Desc")}</p>
                    </li>
                </ul>

                <h1 className="headline-1">{t("purchasePage.joinJourney")}</h1>
                <p className="paragraph secondary">
                    {t("purchasePage.joinJourneyDesc")}
                </p>
                <RatingBox
                    name={"LindexP"}
                    review={t("purchasePage.review1")}
                />
                <RatingBox
                    name={"kajabaku"}
                    review={t("purchasePage.review2")}
                />
                <RatingBox
                    name={"svobik7"}
                    review={t("purchasePage.review3")}
                />

                <h1 className="headline-1">{t("purchasePage.maqTitle")}</h1>
                <IonAccordionGroup>
                    <IonAccordion value="first">
                        <IonItem slot="header">
                            <IonLabel>{t("purchasePage.maqQ1")}</IonLabel>
                        </IonItem>
                        <div className="ion-padding" slot="content">
                            {t("purchasePage.maqA1")}
                        </div>
                    </IonAccordion>
                    <IonAccordion value="second">
                        <IonItem slot="header">
                            <IonLabel>{t("purchasePage.maqQ2")}</IonLabel>
                        </IonItem>
                        <div className="ion-padding" slot="content">
                            {t("purchasePage.maqA2_" + platformType)}
                        </div>
                    </IonAccordion>
                    <IonAccordion value="third">
                        <IonItem slot="header">
                            <IonLabel>{t("purchasePage.maqQ3")}</IonLabel>
                        </IonItem>
                        <div className="ion-padding" slot="content">
                            {t("purchasePage.maqA3_" + platformType)}
                        </div>
                    </IonAccordion>
                </IonAccordionGroup>

                <h1 className="headline-1">{t("purchasePage.buyTitle")}</h1>
                {!productMonth ||
                    (!productYear && (
                        <p className="paragraph">
                            {t("purchasePage.noProductsAlert_" + platformType)}
                        </p>
                    ))}
                <button
                    className="button golden purchase-btn"
                    onClick={() => purchase(PURCHASE_IDS.MONTH)}
                >
                    <span>{productMonth?.title || "-"}</span>
                    <span className="price">
                        {productMonth?.offers[0]?.pricingPhases?.[0]?.price ||
                            "-"}
                    </span>
                </button>
                <button
                    className="button golden purchase-btn"
                    onClick={() => purchase(PURCHASE_IDS.YEAR)}
                >
                    <span>{productYear?.title || "-"}</span>
                    <span className="price">
                        {productYear?.offers[0]?.pricingPhases?.[0]?.price ||
                            "-"}
                    </span>
                </button>
                {isPlatform("ios") && (
                    <p className="paragraph restore">
                        {t("purchasePage.restoreText1")}{" "}
                        <span onClick={restorePurchase}>
                            {t("purchasePage.restoreText2")}
                        </span>
                    </p>
                )}
                <section className="legal">
                    <p className="paragraph secondary">
                        {t("purchasePage.cancelAnytime")}
                    </p>
                    <p className="paragraph secondary">
                        {t("purchasePage.terms_" + platformType)}
                    </p>
                    <p className="paragraph secondary">
                        <span
                            className="link"
                            onClick={() => setIsTermsOfUseOpen(true)}
                        >
                            {t("general.termsOfUse")}
                        </span>{" "}
                        {t("general.and")}{" "}
                        <span
                            className="link"
                            onClick={() => setIsPrivacyPolicyOpen(true)}
                        >
                            {t("authPage.privacyPolicy")}
                        </span>
                    </p>
                </section>
            </IonContent>
            <PrivacyPolicyModal
                isOpen={isPrivacyPolicyOpen}
                onClosed={() => setIsPrivacyPolicyOpen(false)}
                presentingElement={presentingElement}
            />
            <TermsOfServiceModal
                isOpen={isTermsOfUseOpen}
                onClosed={() => setIsTermsOfUseOpen(false)}
                presentingElement={presentingElement}
            />
            <PremiumPurchasedModal
                isOpen={isPremiumPurchasedOpen}
                onClosed={() => {
                    setIsPremiumPurchasedOpen(false);
                    router.push("/app/profile", "back");
                }}
            />
        </IonPage>
    );
};

export default PurchasePremium;
