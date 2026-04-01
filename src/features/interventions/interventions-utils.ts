import { getLangFromLocale } from "../../utils/i18n/locales";
import { ERROR_CODE } from "../events/events-types";
import { trackError } from "../events/events-utils";
import {
    interventionActivitySchema,
    InterventionI18n,
    interventionI18nSchema,
    InterventionModel,
    interventionNotificationSchema,
    interventionPlanSchema,
    interventionSchema,
    SubscribedInterventionModel
} from "./interventions-db-schemas";
import { BreathworkConfig, InterventionCategory } from "./interventions-types";

/**
 * Parses intervention
 * @param item - Item
 * @returns Parsed intervention
 */
export const parseIntervention = (item: unknown) => {
    const parseResult = interventionSchema
        .omit({
            syncStatus: true
        })
        .safeParse(item);

    if (!parseResult.success) {
        trackError({
            code: ERROR_CODE.INTERVENTION_PARSE_FAILED,
            payload: {
                error: parseResult.error.issues,
                item
            }
        });

        return null;
    }

    return parseResult.data;
};

export const parseInterventionPlan = (item: unknown) => {
    const parseResult = interventionPlanSchema
        .omit({
            syncStatus: true
        })
        .safeParse(item);

    if (!parseResult.success) {
        trackError({
            code: ERROR_CODE.INTERVENTION_PLAN_PARSE_FAILED,
            payload: {
                error: parseResult.error.issues,
                item
            }
        });
    }

    return parseResult.data;
};

export const parseInterventionActivity = (item: unknown) => {
    const parseResult = interventionActivitySchema
        .omit({
            syncStatus: true
        })
        .safeParse(item);

    if (!parseResult.success) {
        trackError({
            code: ERROR_CODE.INTERVENTION_ACTIVITY_PARSE_FAILED,
            payload: {
                error: parseResult.error.issues,
                item
            }
        });
    }

    return parseResult.data;
};

export const parseInterventionNotification = (item: unknown) => {
    const parseResult = interventionNotificationSchema
        .omit({
            syncStatus: true
        })
        .safeParse(item);

    if (!parseResult.success) {
        trackError({
            code: ERROR_CODE.INTERVENTION_NOTIFICATION_PARSE_FAILED,
            payload: {
                error: parseResult.error.issues,
                item
            }
        });
    }

    return parseResult.data;
};

/**
 * Returns intervention i18n
 * @param intervention - Intervention
 * @returns Intervention i18n
 */
export const getInterventionI18n = (
    intervention: InterventionModel
): InterventionI18n => {
    try {
        return interventionI18nSchema.parse(intervention.i18n);
    } catch {
        return {};
    }
};

/**
 * Returns intervention name with i18n support
 * @param intervention - Intervention
 * @param locale - Locale
 * @returns Intervention name
 */
export const getInterventionName = (
    intervention: InterventionModel,
    locale: string
) => {
    const i18n = getInterventionI18n(intervention);
    return (
        i18n[locale]?.name ||
        i18n[getLangFromLocale(locale)]?.name ||
        intervention.name
    );
};

/**
 * Returns intervention description with i18n support
 * @param intervention - Intervention
 * @param locale - Locale
 * @returns Intervention description
 */
export const getInterventionDescription = (
    intervention: InterventionModel,
    locale: string
) => {
    const i18n = getInterventionI18n(intervention);
    return (
        i18n[locale]?.description ||
        i18n[getLangFromLocale(locale)]?.description ||
        ""
    );
};

/**
 * Returns intervention instructions with i18n support
 * @param intervention - Intervention
 * @param locale - Locale
 * @returns Intervention instructions
 */
export const getInterventionInstructions = (
    intervention: InterventionModel,
    locale: string
) => {
    const i18n = getInterventionI18n(intervention);
    return (
        i18n[locale]?.instructions ||
        i18n[getLangFromLocale(locale)]?.instructions ||
        ""
    );
};

/**
 * Groups interventions by category
 * @param interventions - Array of interventions
 * @returns Object with category as key and array of interventions as value
 */
export const groupInterventionsByCategory = <
    T extends SubscribedInterventionModel
>(
    interventions: T[]
): Record<string, T[]> => {
    return interventions.reduce(
        (acc, intervention) => {
            const existingInterventions = acc[intervention.category] || [];
            acc[intervention.category] = [
                ...existingInterventions,
                intervention
            ];
            return acc;
        },
        {} as Record<string, T[]>
    );
};

/**
 * Filters interventions by category
 * @param interventions - Array of interventions
 * @param category - Category to filter by
 * @returns Filtered interventions
 */
export const filterInterventionsByCategory = (
    interventions: InterventionModel[],
    category: InterventionCategory
): InterventionModel[] => {
    return interventions.filter(
        (intervention) => intervention.category === category
    );
};

/**
 * Checks if an intervention has a specific category
 * @param intervention - Intervention to check
 * @param category - Category to check for
 * @returns True if intervention has the category
 */
export const isInterventionOfCategory = (
    intervention: InterventionModel,
    category: InterventionCategory
): boolean => {
    return intervention.category === category;
};

/**
 * Gets intervention config as a typed object
 * @param intervention - Intervention
 * @returns Intervention config object or null
 */
export const getInterventionConfig = (
    intervention: InterventionModel
): Record<string, unknown> | null => {
    if (!intervention.config) {
        return null;
    }

    try {
        return intervention.config as Record<string, unknown>;
    } catch {
        return null;
    }
};

/**
 * Normalizes text by removing diacritics and converting to lowercase
 * @param text - Text to normalize
 * @returns Normalized text without diacritics
 */
const normalizeText = (text: string): string => {
    return text
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
};

type FilterInterventionByQueryFactoryProps = {
    query: string;
    locale: string;
};

/**
 * Factory function that creates a filter function for interventions based on search query
 * @param locale - Current locale
 * @param query - Search query string
 * @returns Filter function that can be used with Array.filter()
 */
export const filterInterventionByQueryFactory =
    ({ locale, query }: FilterInterventionByQueryFactoryProps) =>
    (intervention: InterventionModel) => {
        const name = getInterventionName(intervention, locale);
        const description = getInterventionDescription(intervention, locale);

        const normalizedQuery = normalizeText(query);

        return (
            normalizeText(name).includes(normalizedQuery) ||
            normalizeText(description).includes(normalizedQuery)
        );
    };

export const getBreathworkTotalDuration = (config: BreathworkConfig) => {
    const roundDuration =
        config.breathwork.durations.inhale +
        (config.breathwork.durations.holdAfterInhale || 0) +
        config.breathwork.durations.exhale +
        (config.breathwork.durations.holdAfterExhale || 0);

    return roundDuration * config.breathwork.rounds;
};
