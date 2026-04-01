import useSWR, { mutate as globalMutate } from "swr";
import {
    getLeaderboard,
    getRankingsOverview,
    searchPublicGroups,
    type LeaderboardRequest,
    type RankingsPeriod
} from "./rankings-api";

type GroupWithCover = { id: string; coverImageUrl?: string | null };

const RANKINGS_KEY_PREFIX = "rankings";

const normalizeQuery = (query?: string): string | undefined => {
    const trimmed = query?.trim();
    return trimmed && trimmed.length > 0 ? trimmed : undefined;
};

export const rankingsKeys = {
    overview: (period: RankingsPeriod) =>
        [RANKINGS_KEY_PREFIX, "overview", period] as const,
    leaderboard: (request: LeaderboardRequest) =>
        [
            RANKINGS_KEY_PREFIX,
            "leaderboard",
            request.period,
            request.groupType,
            request.groupId ?? ""
        ] as const,
    publicGroups: (params: {
        query?: string;
        limit?: number;
        offset?: number;
    }) =>
        [
            RANKINGS_KEY_PREFIX,
            "public-groups",
            normalizeQuery(params.query) ?? "",
            params.limit ?? null,
            params.offset ?? null
        ] as const
};

const isRankingsKey = (key: unknown): key is readonly unknown[] =>
    Array.isArray(key) && key[0] === RANKINGS_KEY_PREFIX;

export const useRankingsOverview = (period: RankingsPeriod) => {
    return useSWR(rankingsKeys.overview(period), () =>
        getRankingsOverview(period)
    );
};

export const useRankingsLeaderboard = (request: LeaderboardRequest | null) => {
    const shouldFetch =
        !!request &&
        (request.groupType !== "custom" ||
            (typeof request.groupId === "string" &&
                request.groupId.length > 0));

    return useSWR(shouldFetch ? rankingsKeys.leaderboard(request) : null, () =>
        getLeaderboard(request as LeaderboardRequest)
    );
};

export const usePublicGroups = (params: {
    query?: string;
    limit?: number;
    offset?: number;
}) => {
    const normalizedParams = {
        ...params,
        query: normalizeQuery(params.query)
    };

    return useSWR(rankingsKeys.publicGroups(normalizedParams), () =>
        searchPublicGroups(normalizedParams)
    );
};

export const revalidateRankingsOverview = async (period?: RankingsPeriod) => {
    if (period) {
        await globalMutate(rankingsKeys.overview(period));
        return;
    }

    await globalMutate(
        (key) => isRankingsKey(key) && key[1] === "overview",
        undefined,
        { revalidate: true }
    );
};

export const revalidateRankingsLeaderboard = async () => {
    await globalMutate(
        (key) => isRankingsKey(key) && key[1] === "leaderboard",
        undefined,
        { revalidate: true }
    );
};

export const revalidatePublicGroups = async () => {
    await globalMutate(
        (key) => isRankingsKey(key) && key[1] === "public-groups",
        undefined,
        { revalidate: true }
    );
};

export const revalidateAllRankingsData = async () => {
    await globalMutate((key) => isRankingsKey(key), undefined, {
        revalidate: true
    });
};

const updateGroupCover = (
    g: GroupWithCover,
    groupId: string,
    coverImageUrl: string | null
) => (g.id === groupId ? { ...g, coverImageUrl } : g);

export const optimisticUpdateGroupCover = (
    groupId: string,
    coverImageUrl: string | null
) => {
    globalMutate(
        (key) => isRankingsKey(key),
        (data: unknown) => {
            if (!data || typeof data !== "object") return data;
            const d = data as Record<string, unknown>;

            if ("myGroups" in d && "otherGroups" in d) {
                return {
                    ...d,
                    myGroups: (d.myGroups as GroupWithCover[]).map((g) =>
                        updateGroupCover(g, groupId, coverImageUrl)
                    ),
                    otherGroups: (d.otherGroups as GroupWithCover[]).map((g) =>
                        updateGroupCover(g, groupId, coverImageUrl)
                    )
                };
            }

            if ("groupId" in d && d.groupId === groupId) {
                return { ...d, coverImageUrl };
            }

            if ("groups" in d && Array.isArray(d.groups)) {
                return {
                    ...d,
                    groups: (d.groups as GroupWithCover[]).map((g) =>
                        updateGroupCover(g, groupId, coverImageUrl)
                    )
                };
            }

            return data;
        },
        { revalidate: false }
    );
};
