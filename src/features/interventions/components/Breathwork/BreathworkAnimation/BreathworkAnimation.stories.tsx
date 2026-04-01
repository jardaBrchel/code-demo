import type { Meta, StoryObj } from "@storybook/react-webpack5";
import { BreathAnimation, BreathPhaseType } from "./BreathworkAnimation";

const meta: Meta<typeof BreathAnimation> = {
    title: "Features/Interventions/Breathwork/BreathworkAnimation",
    component: BreathAnimation,
    argTypes: {
        phases: {
            control: { type: "object" },
            description: "Breathing configuration"
        },
        preparationDuration: {
            control: { type: "number", min: 0, max: 10, step: 1 },
            description: "Preparation countdown duration in seconds"
        }
    },
    parameters: {
        layout: "fullscreen",
        docs: {
            description: {
                component:
                    "Breathing animation component with customizable timing. Note: Haptic feedback may not work in Storybook."
            }
        }
    }
};

export default meta;

type Story = StoryObj<typeof BreathAnimation>;

export const Default: Story = {
    args: {
        phases: [
            { type: BreathPhaseType.IN, duration: 2 },
            { type: BreathPhaseType.HOLD, duration: 1 },
            { type: BreathPhaseType.OUT, duration: 4 },
            { type: BreathPhaseType.HOLD, duration: 1 }
        ]
    }
};

export const BoxBreathing: Story = {
    args: {
        phases: [
            { type: BreathPhaseType.IN, duration: 4 },
            { type: BreathPhaseType.HOLD, duration: 4 },
            { type: BreathPhaseType.OUT, duration: 4 },
            { type: BreathPhaseType.HOLD, duration: 4 }
        ]
    }
};

export const QuickStart: Story = {
    args: {
        phases: [
            { type: BreathPhaseType.IN, duration: 2 },
            { type: BreathPhaseType.HOLD, duration: 1 },
            { type: BreathPhaseType.OUT, duration: 4 },
            { type: BreathPhaseType.HOLD, duration: 1 }
        ],
        preparationDuration: 1
    }
};

export const LongPreparation: Story = {
    args: {
        phases: [
            { type: BreathPhaseType.IN, duration: 4 },
            { type: BreathPhaseType.HOLD, duration: 4 },
            { type: BreathPhaseType.OUT, duration: 4 },
            { type: BreathPhaseType.HOLD, duration: 4 }
        ],
        preparationDuration: 5
    }
};

export const NoPreparation: Story = {
    args: {
        phases: [
            { type: BreathPhaseType.IN, duration: 2 },
            { type: BreathPhaseType.HOLD, duration: 1 },
            { type: BreathPhaseType.OUT, duration: 4 },
            { type: BreathPhaseType.HOLD, duration: 1 }
        ],
        preparationDuration: 0
    }
};
