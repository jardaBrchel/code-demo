import { useTranslation } from "react-i18next";

type PluralTranslationOptions = {
    template?: string;
};

export const usePluralTranslation = () => {
    const { t } = useTranslation();

    return {
        tPlural: (
            key: string,
            count: number,
            options?: PluralTranslationOptions
        ) => {
            const plural = t(key, { count, postProcess: "interval" });

            if (options?.template) {
                return t(options.template, { plural, count });
            }

            return plural;
        }
    };
};
