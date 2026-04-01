import { z } from "zod";
import { FrequencyPeriod } from "../common/common-types";

export enum InterventionCategory {
    Breathwork = "breathwork"
}

export enum InterventionPlanStatus {
    Active = "active",
    Paused = "paused",
    Completed = "completed",
    Cancelled = "cancelled"
}

export const breathworkDurationsSchema = z.object({
    exhale: z.number(),
    inhale: z.number(),
    holdAfterExhale: z.number().nullish(),
    holdAfterInhale: z.number().nullish()
});

export type BreathworkDurations = z.infer<typeof breathworkDurationsSchema>;

export const breathworkConfigSchema = z.object({
    breathwork: z.object({
        durations: breathworkDurationsSchema,
        rounds: z.number()
    })
});

export type BreathworkConfig = z.infer<typeof breathworkConfigSchema>;

export type InterventionProgress = {
    startedAt: Date | null;
    period: FrequencyPeriod;
    periodStartAt: Date;
    periodEndAt: Date;
    periodExpected: number;
    periodCompleted: number;
    totalExpected: number;
    totalCompleted: number;
};

type InterventionNotification = {
    time: string;
    date?: string;
    dayOfWeek?: string;
};

export type NewInterventionPlan = {
    interventionId: string;
    frequencyCount: number;
    frequencyPeriod: FrequencyPeriod;
    startedAt: string; // ISO string
    notifications?: InterventionNotification[];
};
