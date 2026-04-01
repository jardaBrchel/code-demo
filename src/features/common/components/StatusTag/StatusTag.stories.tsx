import type { Meta, StoryObj } from "@storybook/react-webpack5";
import { StatusTag } from "./StatusTag";

const meta: Meta<typeof StatusTag> = {
    title: "Features/Common/StatusTag",
    component: StatusTag,
    argTypes: {
        type: {
            control: "select",
            options: [
                "low",
                "borderline-low",
                "borderline-high",
                "normal",
                "high"
            ]
        },
        className: { control: "text" },
        text: { control: "text" }
    }
};

export default meta;

type Story = StoryObj<typeof StatusTag>;

export const Low: Story = {
    args: {
        type: "low"
    }
};

export const BorderlineLow: Story = {
    args: {
        type: "borderline-low"
    }
};

export const BorderlineHigh: Story = {
    args: {
        type: "borderline-high"
    }
};

export const Normal: Story = {
    args: {
        type: "normal"
    }
};

export const High: Story = {
    args: {
        type: "high"
    }
};

export const CustomTranslation: Story = {
    args: {
        type: "normal",
        text: "Ok"
    }
};

export const WithCustomClass: Story = {
    args: {
        type: "high",
        className: "custom-status"
    }
};
