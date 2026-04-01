export const DEFAULT_LOCALE = "en-US";

export const LANG_TO_LOCALE: Record<string, string> = {
    cs: "cs-CZ",
    da: "da-DK",
    el: "el-GR",
    fi: "fi-FI",
    en: "en-US",
    fr: "fr-FR",
    es: "es-ES",
    de: "de-DE",
    it: "it-IT",
    pt: "pt-PT",
    ru: "ru-RU",
    tr: "tr-TR",
    zh: "zh-CN",
    ja: "ja-JP",
    ko: "ko-KR",
    ar: "ar-SA",
    hi: "hi-IN",
    nl: "nl-NL",
    pl: "pl-PL",
    sv: "sv-SE",
    id: "id-ID",
    th: "th-TH",
    vi: "vi-VN",
    ms: "ms-MY",
    bg: "bg-BG",
    hr: "hr-HR",
    hu: "hu-HU",
    lt: "lt-LT",
    lv: "lv-LV",
    ro: "ro-RO",
    sk: "sk-SK",
    sl: "sl-SI",
    uk: "uk-UA",
    et: "et-EE",
    fa: "fa-IR",
    he: "he-IL",
    bn: "bn-BD",
    ta: "ta-IN",
    te: "te-IN",
    ur: "ur-PK",
    fil: "fil-PH",
    km: "km-KH",
    lo: "lo-LA",
    my: "my-MM",
    ne: "ne-NP",
    si: "si-LK"
};

export const isValidLocale = (locale: string) => {
    return locale.match(/^[a-z]{2}-[A-Z]{2}$/);
};

export const parseValidLocale = (localeOrLang: string) => {
    if (isValidLocale(localeOrLang)) {
        return localeOrLang;
    }
    return LANG_TO_LOCALE[localeOrLang] || DEFAULT_LOCALE;
};

export const getLangFromLocale = (locale: string) => {
    return locale.split("-")[0];
};
