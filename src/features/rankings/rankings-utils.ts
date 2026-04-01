import { RankingsGroup, RankingsPeriod } from "./rankings-api";

export type GroupType = "country" | "gender" | "age" | "custom";

export type ParsedGroupKey = {
    groupType: GroupType;
    groupId?: string;
};

export const getCountryFlagEmoji = (countryCode: string): string => {
    if (!countryCode || countryCode.length !== 2) return "";
    const codePoints = countryCode
        .toUpperCase()
        .split("")
        .map((char) => 127397 + char.charCodeAt(0));
    return String.fromCodePoint(...codePoints);
};

export const getGroupDisplayIcon = (group: RankingsGroup): string => {
    if (group.type === "country" && group.id.startsWith("virtual:country:")) {
        const parts = group.id.split(":");
        const countryCode = parts[2] ?? "";
        return getCountryFlagEmoji(countryCode);
    }
    return "";
};

export const getGroupDisplayIconFromName = (
    groupName?: string,
    groupType?: GroupType
): string => {
    if (groupType === "country") {
        const countryCodeMatch = groupName?.match(/^Country:\s*([A-Za-z]{2})$/);
        const countryCode = countryCodeMatch?.[1] ?? "";
        return getCountryFlagEmoji(countryCode);
    }
    return "";
};

export const getGroupDisplayName = (group: RankingsGroup): string => {
    return group.name
        .replace(/^Country:\s*/i, "")
        .replace(/^Gender:\s*/i, "")
        .replace(/^Age:\s*/i, "");
};

export const isRankingsPeriod = (
    value: string | null | undefined
): value is RankingsPeriod =>
    value === "weekly" || value === "monthly" || value === "yearly";

export const getRankingsPeriodFromSearch = (
    search: string,
    fallback: RankingsPeriod = "weekly"
): RankingsPeriod => {
    const period = new URLSearchParams(search).get("period");
    return isRankingsPeriod(period) ? period : fallback;
};

export const withRankingsPeriodSearch = (
    search: string,
    period: RankingsPeriod
): string => {
    const params = new URLSearchParams(search);
    params.set("period", period);
    const serialized = params.toString();
    return serialized ? `?${serialized}` : "";
};

export { getInitials } from "../users/users-utils";

export const buildRankingsGroupKey = (
    group: Pick<RankingsGroup, "id" | "type">
) => {
    if (group.type === "custom") {
        return `custom:${group.id}`;
    }
    return `virtual:${group.type}`;
};

export const parseRankingsGroupKey = (
    rawGroupKey: string
): ParsedGroupKey | null => {
    const groupKey = decodeURIComponent(rawGroupKey);
    const parts = groupKey.split(":");

    if (parts[0] === "custom") {
        const groupId = parts.slice(1).join(":");
        if (!groupId) return null;
        return { groupType: "custom", groupId: groupId };
    }

    if (parts[0] === "virtual") {
        const virtualType = parts[1];
        if (
            virtualType === "country" ||
            virtualType === "gender" ||
            virtualType === "age"
        ) {
            return { groupType: virtualType };
        }
    }

    // Backward compatibility for old links where the param was only UUID.
    return groupKey ? { groupType: "custom", groupId: groupKey } : null;
};
