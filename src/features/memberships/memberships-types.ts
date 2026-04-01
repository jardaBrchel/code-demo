/** CdvPurchase.Platform: Purchase platforms supported by the plugin */
export enum Platform {
    /** Apple AppStore */
    APPLE_APPSTORE = "ios-appstore",
    /** Google Play */
    GOOGLE_PLAY = "android-playstore",
    /** Windows Store */
    WINDOWS_STORE = "windows-store-transaction",
    /** Braintree */
    BRAINTREE = "braintree",
    /** Test platform */
    TEST = "test"
}

/** CdvPurchase.PaymentMode: Mode of payment */
export enum PaymentMode {
    /** Used for subscriptions, pay at the beginning of each billing period */
    PAY_AS_YOU_GO = "PayAsYouGo",
    /** Pay the whole amount up front */
    UP_FRONT = "UpFront",
    /** Nothing to be paid */
    FREE_TRIAL = "FreeTrial"
}

/**
 * Type of recurring payment
 *
 * - FINITE_RECURRING: Payment recurs for a fixed number of billing period set in `paymentPhase.cycles`.
 * - INFINITE_RECURRING: Payment recurs for infinite billing periods unless cancelled.
 * - NON_RECURRING: A one time charge that does not repeat.
 */
export enum RecurrenceMode {
    NON_RECURRING = "NON_RECURRING",
    FINITE_RECURRING = "FINITE_RECURRING",
    INFINITE_RECURRING = "INFINITE_RECURRING"
}

/** CdvPurchase.ProductType: Types of In-App Products */
export enum ProductType {
    /** Type: An consumable product, that can be purchased multiple time */
    CONSUMABLE = "consumable",
    /** Type: A non-consumable product, that can purchased only once and the user keeps forever */
    NON_CONSUMABLE = "non consumable",
    /** @deprecated use PAID_SUBSCRIPTION */
    FREE_SUBSCRIPTION = "free subscription",
    /** Type: An auto-renewable subscription */
    PAID_SUBSCRIPTION = "paid subscription",
    /** Type: An non-renewing subscription */
    NON_RENEWING_SUBSCRIPTION = "non renewing subscription",
    /** Type: The application bundle */
    APPLICATION = "application"
}

export type StoreProduct = {
    className: string;
    title: string;
    description: string;
    platform: string;
    type: string;
    id: string;
    group: string;
    offers: {
        className: string;
        id: string;
        pricingPhases: {
            price: string;
            priceMicros: number;
            currency: string;
            billingPeriod: string;
            paymentMode: string;
            recurrenceMode: string;
        }[];
        productId: string;
        productType: string;
        productGroup: string;
        platform: string;
        offerType: string;
    }[];
    raw: {
        id: string;
        description: string;
        introPrice?: string | null;
        introPricePaymentMode?: string | null;
        billingPeriodUnit: string;
        countryCode: string;
        introPricePeriodUnit?: string | null;
        discounts?: string[] | null;
        title: string;
        price: string;
        billingPeriod: number;
        group: string;
        priceMicros: number;
        currency: string;
        introPricePeriod?: string | null;
        introPriceMicros?: string | null;
    };
    countryCode: string;
};
