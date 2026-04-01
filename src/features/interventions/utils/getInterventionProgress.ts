import { getPeriodDays, getPeriodRange } from "../../../utils/date";
import { FrequencyPeriod } from "../../common/common-types";
import {
    InterventionActivityModel,
    InterventionPlanModel
} from "../interventions-db-schemas";
import { InterventionProgress } from "../interventions-types";

/**
 * Retrieves expected completions count since the plan started
 * @param plan
 * @returns
 */
const getTotalExpected = (plan: InterventionPlanModel) => {
    const startedAt = plan.startedAt ? new Date(plan.startedAt) : null;

    if (!startedAt) return 0;

    const periodDays = getPeriodDays(plan.frequencyPeriod as FrequencyPeriod);

    // calculates how many frequency periods have passed since the plan started
    const periodsPassed = Math.floor(
        (Date.now() - startedAt.getTime()) / (1000 * 60 * 60 * 24 * periodDays)
    );

    const totalPeriods = periodsPassed + 1;
    return totalPeriods * plan.frequencyCount;
};

type GetPeriodActivitiesProps = {
    plan: InterventionPlanModel;
    activities: InterventionActivityModel[];
    periodStartAt: Date;
    periodEndAt: Date;
};

/**
 * Retrieves activities for the given period
 * @param param0
 * @returns
 */
const getPeriodActivities = ({
    plan,
    activities,
    periodStartAt,
    periodEndAt
}: GetPeriodActivitiesProps) => {
    return activities.filter((activity) => {
        if (activity.interventionsPlanId !== plan.id) {
            return false;
        }

        const activityDate = new Date(activity.createdAt);
        return activityDate >= periodStartAt && activityDate <= periodEndAt;
    });
};

type GetTotalActivitiesProps = {
    plan: InterventionPlanModel;
    activities: InterventionActivityModel[];
};

/**
 * Retrieves all activities for the given plan
 * @param param0
 * @returns
 */
const getTotalActivities = ({ plan, activities }: GetTotalActivitiesProps) => {
    const startedAt = plan.startedAt ? new Date(plan.startedAt) : null;

    if (!startedAt) return [];

    return activities?.filter((activity) => {
        if (activity.interventionsPlanId !== plan.id) {
            return false;
        }

        const activityDate = new Date(activity.createdAt);
        return activityDate >= startedAt;
    });
};

type GetInterventionProgressProps = {
    plan: InterventionPlanModel;
    activities: InterventionActivityModel[];
};

/**
 * Retrieves the progress of the given intervention plan and activities
 * @returns
 */
export const getInterventionProgress = ({
    plan,
    activities
}: GetInterventionProgressProps): InterventionProgress => {
    const { min: periodStartAt, max: periodEndAt } = getPeriodRange(
        plan.frequencyPeriod as FrequencyPeriod
    );

    const periodExpected = plan.frequencyCount;
    const periodActivities = getPeriodActivities({
        plan,
        activities,
        periodStartAt,
        periodEndAt
    });

    const totalExpected = getTotalExpected(plan);
    const totalActivities = getTotalActivities({ plan, activities });

    return {
        startedAt: plan.startedAt ? new Date(plan.startedAt) : null,
        period: plan.frequencyPeriod as FrequencyPeriod,
        periodStartAt,
        periodEndAt,
        periodExpected,
        periodCompleted: periodActivities?.length ?? 0,
        totalExpected,
        totalCompleted: totalActivities?.length ?? 0
    };
};
