import { FrequencyPeriod } from "../features/common/common-types";
import { DEFAULT_LOCALE, parseValidLocale } from "./i18n/locales";

export const formatDateToYmd = (date: Date): string => {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, "0");
    const day = date.getDate().toString().padStart(2, "0");

    return `${year}-${month}-${day}`;
};

export const doesWeekStartWithSunday = (locale = DEFAULT_LOCALE) => {
    // Use the first week of 1970 (Jan 4, 1970) as a reference
    const referenceDate = new Date(1970, 0, 4); // Jan 4, 1970, is a Sunday
    const formatter = new Intl.DateTimeFormat(parseValidLocale(locale), {
        weekday: "short"
    });

    // Format the reference date to determine the first day of the week
    const firstDay = formatter.format(referenceDate);

    // Check if the first day is Sunday
    return firstDay.toLowerCase() === "sun";
};

export const getTzOffset = (): string => {
    const now = new Date();
    const offsetInMinutes = now.getTimezoneOffset();
    const offsetInHours = Math.abs(offsetInMinutes / 60);
    return (offsetInMinutes < 0 ? "+" : "-") + offsetInHours.toString();
};

export const formatDateToDmy = (
    date: Date,
    locale = DEFAULT_LOCALE
): string => {
    try {
        return date.toLocaleDateString(parseValidLocale(locale), {
            day: "numeric",
            month: "numeric",
            year: "numeric"
        });
    } catch {
        return date.toLocaleDateString(DEFAULT_LOCALE, {
            day: "numeric",
            month: "numeric",
            year: "numeric"
        });
    }
};

export const getISOString = (date: Date | string) => {
    try {
        return typeof date === "string"
            ? new Date(date).toISOString()
            : date.toISOString();
    } catch {
        return undefined;
    }
};

type CreatedAtSorterInput = { createdAt: string };

export const createdAtSorterAsc = (
    a: CreatedAtSorterInput,
    b: CreatedAtSorterInput
) => {
    if (!b.createdAt && !a.createdAt) return 0;
    if (!b.createdAt) return -1; // Move undefined dates to the end
    if (!a.createdAt) return 1; // Move undefined dates to the end

    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
};

export const createdAtSorterDesc = (
    a: CreatedAtSorterInput,
    b: CreatedAtSorterInput
) => {
    if (!b.createdAt && !a.createdAt) return 0;
    if (!b.createdAt) return 1; // Move undefined dates to the end
    if (!a.createdAt) return -1; // Move undefined dates to the end

    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
};

type UpdatedAtSorterInput = { updatedAt: string };

export const updatedAtSorterAsc = (
    a: UpdatedAtSorterInput,
    b: UpdatedAtSorterInput
) => {
    if (!b.updatedAt && !a.updatedAt) return 0;
    if (!b.updatedAt) return -1; // Move undefined dates to the end
    if (!a.updatedAt) return 1; // Move undefined dates to the end

    return new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
};

export const updatedAtSorterDesc = (
    a: UpdatedAtSorterInput,
    b: UpdatedAtSorterInput
) => {
    if (!b.updatedAt && !a.updatedAt) return 0;
    if (!b.updatedAt) return 1; // Move undefined dates to the end
    if (!a.updatedAt) return -1; // Move undefined dates to the end

    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
};

export const getPeriodDays = (period: FrequencyPeriod) => {
    if (period === FrequencyPeriod.Day) return 1;
    if (period === FrequencyPeriod.Week) return 7;
    if (period === FrequencyPeriod.Month) return 30;
    if (period === FrequencyPeriod.Year) return 365;
    return 0;
};

/**
 * Retrieves start and end date for given period
 * DAY = start at today 0:00, end at today 23:59:59
 * WEEK = start at this week's monday 0:00, end at this week's sunday 23:59:59
 * MONTH = start at this month's 1st day 0:00, end at this month's last day 23:59:59
 * YEAR = start at this year's 1st day 0:00, end at this year's last day 23:59:59
 * @param period
 * @returns
 */
export const getPeriodRange = (period: FrequencyPeriod) => {
    const now = new Date();
    const start = new Date(now);
    const end = new Date(now);

    if (period === FrequencyPeriod.Day) {
        // Start at today 0:00
        start.setHours(0, 0, 0, 0);
        // End at today 23:59:59
        end.setHours(23, 59, 59, 999);
        return { min: start, max: end };
    }

    if (period === FrequencyPeriod.Week) {
        // Get current day of week (0 = Sunday, 1 = Monday, etc.)
        const currentDay = now.getDay();
        // Calculate days to Monday (1 = Monday)
        // If today is Sunday (0), we need to go back 6 days to get to last Monday
        // If today is Monday (1), we need to go back 0 days
        // If today is Tuesday (2), we need to go back 1 day, etc.
        const daysToMonday = currentDay === 0 ? 6 : currentDay - 1;

        // Start at this week's Monday 0:00
        start.setDate(now.getDate() - daysToMonday);
        start.setHours(0, 0, 0, 0);

        // End at this week's Sunday 23:59:59
        end.setTime(start.getTime() + 6 * 24 * 60 * 60 * 1000);
        end.setHours(23, 59, 59, 999);
        return { min: start, max: end };
    }

    if (period === FrequencyPeriod.Month) {
        // Start at this month's 1st day 0:00
        start.setDate(1);
        start.setHours(0, 0, 0, 0);

        // End at this month's last day 23:59:59
        end.setMonth(end.getMonth() + 1, 0); // Set to last day of current month
        end.setHours(23, 59, 59, 999);
        return { min: start, max: end };
    }

    if (period === FrequencyPeriod.Year) {
        // Start at this year's 1st day 0:00
        start.setMonth(0, 1); // January 1st
        start.setHours(0, 0, 0, 0);

        // End at this year's last day 23:59:59
        end.setMonth(11, 31); // December 31st
        end.setHours(23, 59, 59, 999);
        return { min: start, max: end };
    }

    return { min: start, max: end };
};

/**
 * Safely converts a date string to a Date object, handling various formats
 * @param dateString - The date string to convert
 * @returns Date object if conversion is successful, undefined if not
 */
/**
 * Ensures that a date string contains time information. If the date only contains date (no time),
 * it adds the current time to the date.
 * @param dateString - The date string to check and potentially modify
 * @returns The original date string if it contains time, or a new date string with current time added
 */
export const ensureTimeInDate = (
    dateString: string | undefined | null
): string | undefined => {
    if (!dateString || typeof dateString !== "string") {
        return undefined;
    }

    try {
        const date = new Date(dateString);

        // Check if the date is valid
        if (isNaN(date.getTime())) {
            return undefined;
        }

        // Check if the original string contains time information
        // This includes formats like: "2023-12-25T10:30:00", "2023-12-25 10:30:00", etc.
        const hasTime = /[T\s]\d{1,2}:\d{2}(:\d{2}(\.\d{3})?)?/.test(
            dateString
        );

        // If it already has time, return as is
        if (hasTime) {
            return dateString;
        }

        // If no time, add current time to the date
        const now = new Date();
        const dateOnly = new Date(
            date.getFullYear(),
            date.getMonth(),
            date.getDate()
        );
        const timeOnly = new Date(
            now.getTime() -
                new Date(
                    now.getFullYear(),
                    now.getMonth(),
                    now.getDate()
                ).getTime()
        );

        const dateWithTime = new Date(dateOnly.getTime() + timeOnly.getTime());
        return dateWithTime.toISOString();
    } catch (error) {
        return undefined;
    }
};

export const parseDateFromString = (
    dateString: string | undefined | null
): Date | undefined => {
    if (!dateString || typeof dateString !== "string") {
        return undefined;
    }

    // Clean the input string
    const cleanDate = dateString.trim();

    if (!cleanDate) {
        return undefined;
    }

    // Try different date parsing strategies
    const parseStrategies = [
        // Strategy 1: Direct Date constructor (handles ISO and many formats)
        () => {
            const date = new Date(cleanDate);
            return isNaN(date.getTime()) ? null : date;
        },

        // Strategy 2: Handle DD.MM.YYYY format
        () => {
            const ddmmyyyyMatch = cleanDate.match(
                /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/
            );
            if (ddmmyyyyMatch) {
                const [, day, month, year] = ddmmyyyyMatch;
                const date = new Date(
                    parseInt(year),
                    parseInt(month) - 1,
                    parseInt(day)
                );
                return isNaN(date.getTime()) ? null : date;
            }
            return null;
        },

        // Strategy 3: Handle DD/MM/YYYY format
        () => {
            const ddmmyyyyMatch = cleanDate.match(
                /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/
            );
            if (ddmmyyyyMatch) {
                const [, day, month, year] = ddmmyyyyMatch;
                const date = new Date(
                    parseInt(year),
                    parseInt(month) - 1,
                    parseInt(day)
                );
                return isNaN(date.getTime()) ? null : date;
            }
            return null;
        },

        // Strategy 4: Handle MM/DD/YYYY format (US format)
        () => {
            const mmddyyyyMatch = cleanDate.match(
                /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/
            );
            if (mmddyyyyMatch) {
                const [, month, day, year] = mmddyyyyMatch;
                const date = new Date(
                    parseInt(year),
                    parseInt(month) - 1,
                    parseInt(day)
                );
                return isNaN(date.getTime()) ? null : date;
            }
            return null;
        },

        // Strategy 5: Handle YYYY-MM-DD format (ISO-like)
        () => {
            const yyyymmddMatch = cleanDate.match(
                /^(\d{4})-(\d{1,2})-(\d{1,2})$/
            );
            if (yyyymmddMatch) {
                const [, year, month, day] = yyyymmddMatch;
                const date = new Date(
                    parseInt(year),
                    parseInt(month) - 1,
                    parseInt(day)
                );
                return isNaN(date.getTime()) ? null : date;
            }
            return null;
        }
    ];

    // Try each strategy until one succeeds
    for (const strategy of parseStrategies) {
        try {
            const result = strategy();
            if (result) {
                return result;
            }
        } catch (error) {
            // Continue to next strategy
            continue;
        }
    }

    // If all strategies fail, return undefined
    return undefined;
};
