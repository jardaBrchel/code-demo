import {
    InterventionModel,
    InterventionPlanModel,
    SubscribedInterventionModel
} from "../../features/interventions/interventions-db-schemas";
import { BreathworkConfig } from "../../features/interventions/interventions-types";

export const interventionMocks: Record<string, InterventionModel> = {
    breathwork: {
        id: "breathwork",
        name: "Breathwork",
        i18n: {
            cs: {
                name: "Dechové cvičení",
                description: "Techniky pro zlepšení dýchání a relaxace",
                instructions: "Dýchejte hluboce a pomalu po dobu 5 minut"
            },
            en: {
                name: "Breathwork",
                description:
                    "Techniques for improving breathing and relaxation",
                instructions: "Breathe deeply and slowly for 5 minutes"
            }
        },
        config: {
            duration: 300,
            type: "breathing"
        },
        category: "mindfulness",
        icon: "lungs.svg",
        isActive: true,
        createdAt: "2025-01-01T00:00:00.000Z",
        updatedAt: "2025-01-01T00:00:00.000Z",
        syncStatus: "pushed",
        isArchived: false
    },
    meditation: {
        id: "meditation",
        name: "Meditation",
        i18n: {
            cs: {
                name: "Meditace",
                description:
                    "Praktiky pro zklidnění mysli a zlepšení koncentrace",
                instructions: "Posaďte se pohodlně a soustřeďte se na svůj dech"
            },
            en: {
                name: "Meditation",
                description:
                    "Practices for calming the mind and improving focus",
                instructions: "Sit comfortably and focus on your breath"
            }
        },
        config: {
            duration: 600,
            type: "mindfulness"
        },
        category: "mindfulness",
        icon: "brain.svg",
        isActive: true,
        createdAt: "2025-01-01T00:00:00.000Z",
        updatedAt: "2025-01-01T00:00:00.000Z",
        syncStatus: "pushed",
        isArchived: false
    },
    cold_exposure: {
        id: "cold_exposure",
        name: "Cold Exposure",
        i18n: {
            cs: {
                name: "Chladová terapie",
                description: "Kontrolled vystavení chladu pro zlepšení imunity",
                instructions: "Začněte s 30 sekundami studené sprchy"
            },
            en: {
                name: "Cold Exposure",
                description:
                    "Controlled exposure to cold for immune improvement",
                instructions: "Start with 30 seconds of cold shower"
            }
        },
        config: {
            duration: 30,
            type: "cold_therapy"
        },
        category: "recovery",
        icon: "snowflake.svg",
        isActive: true,
        createdAt: "2025-01-01T00:00:00.000Z",
        updatedAt: "2025-01-01T00:00:00.000Z",
        syncStatus: "pushed",
        isArchived: false
    }
};

export const interventionPlanMocks: Record<string, InterventionPlanModel> = {
    breathwork_plan: {
        id: "breathwork_plan",
        interventionId: "breathwork",
        userId: "mock-user-id",
        status: "active",
        frequencyCount: 1,
        frequencyPeriod: "day",
        userConfig: {
            preferredTime: "morning"
        },
        startedAt: "2025-01-01T00:00:00.000Z",
        finishedAt: null,
        createdAt: "2025-01-01T00:00:00.000Z",
        updatedAt: "2025-01-01T00:00:00.000Z",
        syncStatus: "pushed",
        isArchived: false
    },
    meditation_plan: {
        id: "meditation_plan",
        interventionId: "meditation",
        userId: "mock-user-id",
        status: "active",
        frequencyCount: 1,
        frequencyPeriod: "day",
        userConfig: {
            preferredTime: "evening"
        },
        startedAt: "2025-01-01T00:00:00.000Z",
        finishedAt: null,
        createdAt: "2025-01-01T00:00:00.000Z",
        updatedAt: "2025-01-01T00:00:00.000Z",
        syncStatus: "pushed",
        isArchived: false
    },
    cold_exposure_plan: {
        id: "cold_exposure_plan",
        interventionId: "cold_exposure",
        userId: "mock-user-id",
        status: "active",
        frequencyCount: 3,
        frequencyPeriod: "week",
        userConfig: {
            preferredTime: "morning"
        },
        startedAt: "2025-01-01T00:00:00.000Z",
        finishedAt: null,
        createdAt: "2025-01-01T00:00:00.000Z",
        updatedAt: "2025-01-01T00:00:00.000Z",
        syncStatus: "pushed",
        isArchived: false
    }
};

export const interventionWithPlanMocks: Record<
    string,
    SubscribedInterventionModel
> = {
    breathwork: {
        ...interventionMocks.breathwork,
        plan: interventionPlanMocks.breathwork_plan,
        activities: []
    },
    meditation: {
        ...interventionMocks.meditation,
        plan: interventionPlanMocks.meditation_plan,
        activities: []
    },
    coldExposure: {
        ...interventionMocks.cold_exposure,
        plan: interventionPlanMocks.cold_exposure_plan,
        activities: []
    }
};

// BreathworkConfig mocks for different training scenarios
export const breathworkConfigMocks: Record<string, BreathworkConfig> = {
    basic: {
        breathwork: {
            durations: {
                inhale: 4,
                exhale: 6,
                holdAfterInhale: 0,
                holdAfterExhale: 0
            },
            rounds: 5
        }
    },
    withHolds: {
        breathwork: {
            durations: {
                inhale: 4,
                exhale: 6,
                holdAfterInhale: 2,
                holdAfterExhale: 1
            },
            rounds: 3
        }
    },
    shortSession: {
        breathwork: {
            durations: {
                inhale: 2,
                exhale: 3,
                holdAfterInhale: 0,
                holdAfterExhale: 0
            },
            rounds: 2
        }
    },
    longSession: {
        breathwork: {
            durations: {
                inhale: 6,
                exhale: 8,
                holdAfterInhale: 3,
                holdAfterExhale: 2
            },
            rounds: 8
        }
    },
    boxBreathing: {
        breathwork: {
            durations: {
                inhale: 4,
                exhale: 4,
                holdAfterInhale: 4,
                holdAfterExhale: 4
            },
            rounds: 10
        }
    },
    wimHof: {
        breathwork: {
            durations: {
                inhale: 2,
                exhale: 0,
                holdAfterInhale: 0,
                holdAfterExhale: 0
            },
            rounds: 30
        }
    }
};
