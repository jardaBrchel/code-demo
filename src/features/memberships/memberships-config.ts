import { PURCHASE_IDS } from "../../config";
import {
    PaymentMode,
    Platform,
    ProductType,
    RecurrenceMode
} from "./memberships-types";
import { MembershipProductModel } from "./memberships-db-schemas";

export const PRODUCTS_FOR_LOCAL_TESTING: MembershipProductModel[] = [
    {
        id: PURCHASE_IDS.MONTH,
        className: "Product",
        period: "month",
        title: "Month Premium",
        description: "Use AAC without any limits for 1 month",
        platform: Platform.APPLE_APPSTORE,
        type: ProductType.PAID_SUBSCRIPTION,
        group: "20484937",
        offers: [
            {
                className: "Offer",
                id: "$",
                pricingPhases: [
                    {
                        price: "129,00 CZK",
                        priceMicros: 129000000,
                        currency: "CZK",
                        billingPeriod: "P1M",
                        paymentMode: PaymentMode.PAY_AS_YOU_GO,
                        recurrenceMode: RecurrenceMode.INFINITE_RECURRING
                    }
                ],
                productId: PURCHASE_IDS.MONTH,
                productType: ProductType.PAID_SUBSCRIPTION,
                productGroup: "20484937",
                platform: Platform.APPLE_APPSTORE,
                offerType: "subscription"
            }
        ],
        raw: {
            id: PURCHASE_IDS.MONTH,
            description: "Use AAC without any limits for 1 month",
            introPrice: null,
            introPricePaymentMode: null,
            billingPeriodUnit: "Month",
            countryCode: "CZ",
            introPricePeriodUnit: null,
            discounts: [],
            title: "Month Premium",
            price: "129,00 CZK",
            billingPeriod: 1,
            group: "20484937",
            priceMicros: 129000000,
            currency: "CZK",
            introPricePeriod: null,
            introPriceMicros: null
        },
        countryCode: "CZ",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    },
    {
        id: PURCHASE_IDS.YEAR,
        className: "Product",
        period: "year",
        title: "Year Premium",
        description: "Use AAC without any limits for 1 year",
        platform: Platform.APPLE_APPSTORE,
        type: ProductType.PAID_SUBSCRIPTION,
        group: "20484937",
        offers: [
            {
                className: "Offer",
                id: "$",
                pricingPhases: [
                    {
                        price: "1 299,00 CZK",
                        priceMicros: 1299000000,
                        currency: "CZK",
                        billingPeriod: "P1M",
                        paymentMode: PaymentMode.PAY_AS_YOU_GO,
                        recurrenceMode: RecurrenceMode.INFINITE_RECURRING
                    }
                ],
                productId: PURCHASE_IDS.YEAR,
                productType: ProductType.PAID_SUBSCRIPTION,
                productGroup: "20484937",
                platform: Platform.APPLE_APPSTORE,
                offerType: "subscription"
            }
        ],
        raw: {
            id: PURCHASE_IDS.YEAR,
            description: "Use AAC without any limits for 1 year",
            introPrice: null,
            introPricePaymentMode: null,
            billingPeriodUnit: "Year",
            countryCode: "CZ",
            introPricePeriodUnit: null,
            discounts: [],
            title: "Year Premium",
            price: "1 299,00 CZK",
            billingPeriod: 1,
            group: "20484937",
            priceMicros: 1299000000,
            currency: "CZK",
            introPricePeriod: null,
            introPriceMicros: null
        },
        countryCode: "CZ",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    }
];

export const TIMEOUT_TO_CHECK_STORE = 13_000;
