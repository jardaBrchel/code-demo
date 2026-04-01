import { getLangFromLocale } from "../../utils/i18n/locales";
import {
    DisclaimerI18n,
    disclaimerI18nSchema,
    DisclaimerModel
} from "./disclaimers-db-schemas";

/**
 * Returns disclaimer i18n
 * @param disclaimer - Disclaimer
 * @returns Disclaimer i18n
 */
export const getDisclaimerI18n = (
    disclaimer: DisclaimerModel
): DisclaimerI18n => {
    try {
        return disclaimerI18nSchema.parse(disclaimer.i18n);
    } catch {
        return {};
    }
};

/**
 * Returns disclaimer title
 * @param disclaimer - Disclaimer
 * @param locale - Locale
 * @returns Disclaimer title
 */
export const getDisclaimerTitle = (
    disclaimer: DisclaimerModel,
    locale: string
) => {
    const i18n = getDisclaimerI18n(disclaimer);
    return (
        i18n[locale]?.title ||
        i18n[getLangFromLocale(locale)]?.title ||
        disclaimer.name
    );
};

export const getDisclaimerDescription = (
    disclaimer: DisclaimerModel,
    locale: string
) => {
    const i18n = getDisclaimerI18n(disclaimer);
    return (
        i18n[locale]?.description ||
        i18n[getLangFromLocale(locale)]?.description
    );
};

export const getDisclaimerCheckbox = (
    disclaimer: DisclaimerModel,
    locale: string
) => {
    const i18n = getDisclaimerI18n(disclaimer);
    return i18n[locale]?.checkbox || i18n[getLangFromLocale(locale)]?.checkbox;
};
