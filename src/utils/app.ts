import { setLocale } from "../db/db-queries";
import i18n from "./i18n";
import { getLangFromLocale, parseValidLocale } from "./i18n/locales";

export const setAppLanguage = (localeOrLang: string) => {
    i18n.changeLanguage(getLangFromLocale(localeOrLang));
    return setLocale({
        locale: parseValidLocale(localeOrLang)
    });
};
