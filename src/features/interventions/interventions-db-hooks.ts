import { useLoadingLiveQuery } from "../../db/db-cache/useLoadingLiveQuery";
import {
    getActivePlanByInterventionId,
    getAllInterventions,
    getInterventionById,
    getInterventionPlanActivities,
    getInterventionPlanNotifications,
    getInterventionsByCategory,
    getNotSubscribedInterventions,
    getSubscribedInterventions,
    getInterventionsByIds
} from "./interventions-db-queries";
import { InterventionCategory } from "./interventions-types";

export const useAllInterventions = () => {
    return useLoadingLiveQuery(() => getAllInterventions());
};

export const useInterventionById = (interventionId: string) => {
    return useLoadingLiveQuery(
        () => getInterventionById(interventionId),
        [interventionId]
    );
};

export const useInterventionsByCategory = (category: InterventionCategory) => {
    return useLoadingLiveQuery(
        () => getInterventionsByCategory(category),
        [category]
    );
};

export const useInterventionsByIds = (ids?: string[]) => {
    return useLoadingLiveQuery(
        () => (ids && ids.length ? getInterventionsByIds(ids) : []),
        [ids ? JSON.stringify(ids) : undefined]
    );
};

export const useActivePlanByInterventionId = (interventionId: string) => {
    return useLoadingLiveQuery(
        () => getActivePlanByInterventionId(interventionId),
        [interventionId]
    );
};

export const useSubscribedInterventions = (userId: string) => {
    return useLoadingLiveQuery(
        () => getSubscribedInterventions(userId),
        [userId]
    );
};

export const useNotSubscribedInterventions = (userId: string) => {
    return useLoadingLiveQuery(
        () => getNotSubscribedInterventions(userId),
        [userId]
    );
};

export const useInterventionPlanActivities = (planId: string) => {
    return useLoadingLiveQuery(
        () => getInterventionPlanActivities(planId),
        [planId]
    );
};

export const useInterventionPlanNotifications = (planId?: string) => {
    // When planId is not yet known (latest plan still loading), return an empty array to keep hook call stable
    // and avoid invoking the underlying query with an undefined id.
    return useLoadingLiveQuery(
        () => (planId ? getInterventionPlanNotifications(planId) : []),
        [planId]
    );
};
