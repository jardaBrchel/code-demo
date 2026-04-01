import type { Meta, StoryObj } from "@storybook/react-webpack5";
import { FrequencyPeriod } from "../../../common/common-types";
import { InterventionProgress } from "../../interventions-types";
import { InterventionPlanDetails } from "./InterventionPlanDetails";
import { getPeriodRange } from "../../../../utils/date";

const meta: Meta<typeof InterventionPlanDetails> = {
    title: "Features/Interventions/InterventionPlanDetails",
    component: InterventionPlanDetails,
    parameters: {
        layout: "centered",
        backgrounds: {
            default: "dark",
            values: [
                {
                    name: "dark",
                    value: "#01040d"
                }
            ]
        }
    }
};

export default meta;

type Story = StoryObj<typeof InterventionPlanDetails>;

type CreatePlanDetailsProps = {
    period: FrequencyPeriod;
    periodExpected: number;
    periodCompleted: number;
    totalExpected: number;
    totalCompleted: number;
    startedBeforeDays?: number;
};
// Helper function to create sample PlanDetails data
const createProgress = ({
    period,
    periodExpected,
    periodCompleted,
    totalExpected,
    totalCompleted,
    startedBeforeDays = 21
}: CreatePlanDetailsProps): InterventionProgress => {
    const now = new Date();

    const { min: periodStartAt, max: periodEndAt } = getPeriodRange(
        period as FrequencyPeriod
    );

    const startedAt = new Date(
        now.getTime() - startedBeforeDays * 24 * 60 * 60 * 1000
    );

    return {
        period,
        periodStartAt,
        periodEndAt,
        periodExpected,
        periodCompleted,
        totalExpected,
        totalCompleted,
        startedAt
    };
};

export const DailyPlan: Story = {
    args: {
        progress: createProgress({
            period: FrequencyPeriod.Day,
            periodExpected: 3,
            periodCompleted: 2,
            totalExpected: 6,
            totalCompleted: 3
        })
    }
};

export const WeeklyPlan: Story = {
    args: {
        progress: createProgress({
            period: FrequencyPeriod.Week,
            periodExpected: 7,
            periodCompleted: 5,
            totalExpected: 14,
            totalCompleted: 8
        })
    }
};

export const MonthlyPlan: Story = {
    args: {
        progress: createProgress({
            period: FrequencyPeriod.Month,
            periodExpected: 10,
            periodCompleted: 4,
            totalExpected: 30,
            totalCompleted: 12
        })
    }
};

export const YearlyPlan: Story = {
    args: {
        progress: createProgress({
            period: FrequencyPeriod.Year,
            periodExpected: 40,
            periodCompleted: 8,
            totalExpected: 100,
            totalCompleted: 50
        })
    }
};
