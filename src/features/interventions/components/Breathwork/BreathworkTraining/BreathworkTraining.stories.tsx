import type { Meta, StoryObj } from "@storybook/react-webpack5";
import { breathworkConfigMocks } from "../../../../../__mocks__/data-mocks/interventions.mocks";
import { BreathworkTraining } from "./BreathworkTraining";

const meta: Meta<typeof BreathworkTraining> = {
    title: "Features/Interventions/BreathworkTraining",
    component: BreathworkTraining,
    argTypes: {
        onFinish: { action: "finished" },
        onClose: { action: "closed" }
    },
    parameters: {
        docs: {
            description: {
                component:
                    "A breathwork training component that guides users through breathing exercises with visual animation, timer, and controls."
            }
        }
    }
};

export default meta;

type Story = StoryObj<typeof BreathworkTraining>;

export const Basic: Story = {
    args: {
        config: breathworkConfigMocks.basic
    },
    parameters: {
        docs: {
            description: {
                story: "Basic breathwork session with 4-second inhale, 6-second exhale, 5 rounds (total 50 seconds). No holds between breaths."
            }
        }
    }
};

export const WithHolds: Story = {
    args: {
        config: breathworkConfigMocks.withHolds
    },
    parameters: {
        docs: {
            description: {
                story: "Breathwork session with holds: 4-second inhale, 2-second hold, 6-second exhale, 1-second hold, 3 rounds (total 39 seconds)."
            }
        }
    }
};

export const BoxBreathing: Story = {
    args: {
        config: breathworkConfigMocks.boxBreathing
    },
    parameters: {
        docs: {
            description: {
                story: "Box breathing technique: 4-second inhale, 4-second hold, 4-second exhale, 4-second hold, 10 rounds (total 160 seconds). Used by military and athletes."
            }
        }
    }
};
