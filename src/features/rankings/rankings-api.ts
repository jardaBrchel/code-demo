import { z } from "zod";
import { fetchApiGet, fetchApiPost } from "../../server/api";

const rankingsGroupSchema = z.object({
    id: z.string(), // can be UUID or virtual ID (e.g. "virtual:country:US")
    type: z.enum(["country", "gender", "age", "custom"]),
    name: z.string(),
    ownerUserId: z.string().uuid().nullable(),
    inviteCode: z.string().nullable(),
    isPublic: z.boolean(),
    createdAt: z.string(),
    updatedAt: z.string(),
    isMember: z.boolean(),
    currentUserRank: z.number().nullable().optional(),
    coverImageUrl: z.string().nullable().optional()
});

const getRankingsOverviewResponseSchema = z.object({
    myGroups: z.array(rankingsGroupSchema),
    otherGroups: z.array(rankingsGroupSchema)
});

export type RankingsGroup = z.infer<typeof rankingsGroupSchema>;
export type RankingsOverviewResponse = z.infer<
    typeof getRankingsOverviewResponseSchema
>;
export type RankingsPeriod = "weekly" | "monthly" | "yearly";

export const getRankingsOverview = async (
    period: RankingsPeriod = "weekly"
): Promise<RankingsOverviewResponse> => {
    const dataWithPeriod = await fetchApiGet("/rankings/groups", {
        queryParams: { period }
    });
    const parsed = getRankingsOverviewResponseSchema.safeParse(dataWithPeriod);
    if (!parsed.success) {
        throw new Error("Invalid rankings groups response");
    }
    return parsed.data;
};

const leaderboardUserSchema = z.object({
    userId: z.string().uuid(),
    name: z.string(),
    rank: z.number(),
    xp: z.number(),
    streak: z.number(),
    avatarUrl: z.string().nullable()
});

const getLeaderboardResponseSchema = z.object({
    groupId: z.string(),
    groupName: z.string(),
    coverImageUrl: z.string().nullable().optional(),
    period: z.enum(["weekly", "monthly", "yearly"]),
    periodStart: z.string(),
    periodEnd: z.string(),
    ownerUserId: z.string().uuid().nullable(),
    inviteCode: z.string().nullable(),
    isPublic: z.boolean(),
    topUsers: z.array(leaderboardUserSchema),
    currentUser: leaderboardUserSchema.nullable(),
    isCurrentUserMember: z.boolean()
});

export type LeaderboardUser = z.infer<typeof leaderboardUserSchema>;
export type LeaderboardResponse = z.infer<typeof getLeaderboardResponseSchema>;

export type LeaderboardRequest = {
    period: "weekly" | "monthly" | "yearly";
    groupType: "country" | "gender" | "age" | "custom";
    groupId?: string; // Optional for default groups, required for custom
};

export const getLeaderboard = async ({
    period,
    groupType,
    groupId
}: LeaderboardRequest): Promise<LeaderboardResponse> => {
    const data = await fetchApiGet("/rankings/leaderboard", {
        queryParams: {
            period,
            groupType,
            groupId
        }
    });
    const parsed = getLeaderboardResponseSchema.safeParse(data);
    if (!parsed.success) {
        throw new Error("Invalid leaderboard response");
    }
    return parsed.data;
};

const createCustomGroupResponseSchema = z.object({
    id: z.string().uuid(),
    name: z.string(),
    inviteCode: z.string()
});

export type CreateCustomGroupResponse = z.infer<
    typeof createCustomGroupResponseSchema
>;

export const createCustomGroup = async (
    name: string,
    isPublic: boolean
): Promise<CreateCustomGroupResponse> => {
    const data = await fetchApiPost("/rankings/groups/custom", {
        body: JSON.stringify({ name, isPublic })
    });
    const parsed = createCustomGroupResponseSchema.safeParse(data);
    if (!parsed.success) {
        throw new Error("Invalid create custom group response");
    }
    return parsed.data;
};

const joinGroupByCodeResponseSchema = z.object({
    id: z.string().uuid(),
    name: z.string()
});

export type JoinGroupByCodeResponse = z.infer<
    typeof joinGroupByCodeResponseSchema
>;

export const joinGroupByCode = async (
    inviteCode: string
): Promise<JoinGroupByCodeResponse> => {
    const data = await fetchApiPost("/rankings/groups/join-by-code", {
        body: JSON.stringify({ inviteCode })
    });
    const parsed = joinGroupByCodeResponseSchema.safeParse(data);
    if (!parsed.success) {
        throw new Error("Invalid join group by code response");
    }
    return parsed.data;
};

export const joinGroup = async (groupId: string): Promise<void> => {
    await fetchApiPost(`/rankings/groups/${groupId}/join`, {
        body: JSON.stringify({ groupId })
    });
};

export const leaveGroup = async (groupId: string): Promise<void> => {
    await fetchApiPost(`/rankings/groups/${groupId}/leave`, {
        body: JSON.stringify({ groupId })
    });
};

const updateCustomGroupResponseSchema = z.object({
    id: z.string().uuid(),
    name: z.string(),
    inviteCode: z.string().nullable(),
    isPublic: z.boolean(),
    coverImageUrl: z.string().nullable().optional()
});

export type UpdateCustomGroupResponse = z.infer<
    typeof updateCustomGroupResponseSchema
>;

export const updateCustomGroup = async (
    groupId: string,
    input: { name: string; isPublic: boolean; coverImageUrl?: string | null }
): Promise<UpdateCustomGroupResponse> => {
    const body: {
        name: string;
        isPublic: boolean;
        coverImageUrl?: string | null;
    } = {
        name: input.name,
        isPublic: input.isPublic
    };
    if (input.coverImageUrl !== undefined) {
        body.coverImageUrl = input.coverImageUrl;
    }
    const data = await fetchApiPost(`/rankings/groups/${groupId}/update`, {
        body: JSON.stringify(body)
    });
    const parsed = updateCustomGroupResponseSchema.safeParse(data);
    if (!parsed.success) {
        throw new Error("Invalid update custom group response");
    }
    return parsed.data;
};

export const deleteCustomGroup = async (groupId: string): Promise<void> => {
    await fetchApiPost(`/rankings/groups/${groupId}/delete`, {
        body: JSON.stringify({ groupId })
    });
};

const searchPublicGroupsResponseSchema = z.object({
    groups: z.array(rankingsGroupSchema)
});

export type SearchPublicGroupsResponse = z.infer<
    typeof searchPublicGroupsResponseSchema
>;

export const searchPublicGroups = async (params: {
    query?: string;
    limit?: number;
    offset?: number;
}): Promise<SearchPublicGroupsResponse> => {
    const { query, limit, offset } = params;
    const trimmedQuery = query?.trim();

    const data = await fetchApiGet("/rankings/groups/public", {
        queryParams: {
            // Avoid sending an empty string which violates the API's
            // `q: z.string().min(1)` validation. Treat empty/whitespace-only
            // strings as "no query" and omit the parameter instead.
            q:
                trimmedQuery && trimmedQuery.length > 0
                    ? trimmedQuery
                    : undefined,
            limit,
            offset
        }
    });
    const parsed = searchPublicGroupsResponseSchema.safeParse(data);
    if (!parsed.success) {
        throw new Error("Invalid public groups response");
    }
    return parsed.data;
};
