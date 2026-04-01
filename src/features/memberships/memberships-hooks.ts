import { isPlatform, useIonAlert } from "@ionic/react";
import "cordova-plugin-purchase";
import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { PURCHASE_IDS, STORE_VAL_URL } from "../../config";
import { getPremium, setPremium } from "../../db/db-queries";
import { getUserFlagById } from "../users-flags/users-flags-db-queries";
import { userFlagIdEnum } from "../users-flags/users-flags-db-schemas";
import {
    PRODUCTS_FOR_LOCAL_TESTING,
    TIMEOUT_TO_CHECK_STORE
} from "./memberships-config";
import { createMembershipProduct } from "./memberships-db-queries";
import {
    MembershipProductModel,
    membershipProductPeriodSchema
} from "./memberships-db-schemas";
import { Platform, ProductType, StoreProduct } from "./memberships-types";
import {
    resetMembershipsFlags,
    setMembershipsFlags
} from "./memberships-utils";

export const useMembership = () => {
    const statusChecked = useRef(false);
    const { t } = useTranslation();
    const [presentAlert] = useIonAlert();
    const isUserPremiumFromStore = useRef(false);

    const presentMembershipExpiredToast = () => {
        presentAlert({
            header: t("premium.expired"),
            message: t("premium.expiredDesc"),
            buttons: [
                {
                    text: t("general.close"),
                    role: "cancel"
                },
                {
                    text: t("premium.renew"),
                    role: "confirm",
                    handler: () => {
                        // This hook is used in App.tsx which is not wrapped in router outlet, so we need to use window.location.href
                        window.location.href = "/purchase-premium";
                    }
                }
            ]
        });
    };

    const checkUserStatus = async () => {
        const premium = await getPremium();

        const membershipFlag1 = await getUserFlagById(
            userFlagIdEnum.Enum.membership_flag1
        );
        const membershipFlag2 = await getUserFlagById(
            userFlagIdEnum.Enum.membership_flag2
        );

        if (!statusChecked.current) {
            statusChecked.current = true;
            if (premium && !isUserPremiumFromStore.current) {
                if (membershipFlag2?.payload.value) {
                    setPremium(false);
                    presentMembershipExpiredToast();
                } else {
                    setMembershipsFlags(membershipFlag1?.payload.value ? 2 : 1);
                }
            }
        }
    };

    const configurePurchasing = async () => {
        CdvPurchase.store.verbosity = CdvPurchase.LogLevel.DEBUG;
        setTimeout(
            checkUserStatus, // use longer timeout for local testing (60 minutes)
            isPlatform("cordova") ? TIMEOUT_TO_CHECK_STORE : 60 * 60 * 1000
        );

        if (!isPlatform("cordova")) {
            PRODUCTS_FOR_LOCAL_TESTING.forEach((product) => {
                createMembershipProduct(product);
            });
        }

        try {
            // Register Product
            CdvPurchase.store.register([
                {
                    id: PURCHASE_IDS.MONTH,
                    type: ProductType.PAID_SUBSCRIPTION,
                    platform: isPlatform("ios")
                        ? Platform.APPLE_APPSTORE
                        : Platform.GOOGLE_PLAY
                },
                {
                    id: PURCHASE_IDS.YEAR,
                    type: ProductType.PAID_SUBSCRIPTION,
                    platform: isPlatform("ios")
                        ? Platform.APPLE_APPSTORE
                        : Platform.GOOGLE_PLAY
                }
            ]);

            CdvPurchase.store.ready(() => {
                const productMonth: StoreProduct | undefined =
                    CdvPurchase.store.get(
                        PURCHASE_IDS.MONTH
                    ) as unknown as StoreProduct;

                const productYear: StoreProduct | undefined =
                    CdvPurchase.store.get(
                        PURCHASE_IDS.YEAR
                    ) as unknown as StoreProduct;

                const products: MembershipProductModel[] = [];

                if (productMonth) {
                    products.push({
                        ...productMonth,
                        period: membershipProductPeriodSchema.Enum.month,
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString()
                    });
                }

                if (productYear) {
                    products.push({
                        ...productYear,
                        period: membershipProductPeriodSchema.Enum.year,
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString()
                    });
                }

                // TODO: getting empty products in dev mode browser - is that ok?
                products.forEach((product) => {
                    createMembershipProduct(product);
                });
            });

            CdvPurchase.store.validator = { url: STORE_VAL_URL, timeout: 5000 };

            CdvPurchase.store.when().verified((receipt) => {
                receipt.collection.forEach((purchase) => {
                    console.log(
                        "RECEIPT COLLECTION: " + JSON.stringify(purchase)
                    );
                    if (CdvPurchase.store.owned(purchase)) {
                        console.log("You own product: " + purchase.id);
                    }
                });
                console.log("VERIFED RECEIPT: " + JSON.stringify(receipt));
                if (CdvPurchase.store.owned(PURCHASE_IDS.YEAR)) {
                    console.log(
                        "OWNED YEAR PRODUCT: " + JSON.stringify(receipt)
                    );
                    resetMembershipsFlags();
                    isUserPremiumFromStore.current = true;
                    setPremium(true);
                }
                if (CdvPurchase.store.owned(PURCHASE_IDS.MONTH)) {
                    console.log(
                        "OWNED MONTH PRODUCT: " + JSON.stringify(receipt)
                    );
                    resetMembershipsFlags();
                    isUserPremiumFromStore.current = true;
                    setPremium(true);
                }
                receipt.finish();
            });

            CdvPurchase.store
                .when()
                .approved((transaction) => transaction.verify());
            CdvPurchase.store.when().unverified((unverified) => {
                console.log(
                    `[Store] Unverified. code: ${unverified.payload.code}, ` +
                        "status: " +
                        unverified.payload.status +
                        ", " +
                        unverified.payload.message
                );
            });

            setTimeout(() => {
                CdvPurchase.store.initialize();
            }, 2000);
            if (isPlatform("ios")) {
                CdvPurchase.store.restorePurchases();
            }
        } catch (err) {
            console.log(
                "PURCHASE: Error On Store Issues" + JSON.stringify(err)
            );
        }
    };

    return {
        configurePurchasing
    };
};
