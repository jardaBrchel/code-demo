import type { Meta, StoryObj } from "@storybook/react-webpack5";
import { SectionLoading } from "./SectionLoading";

const meta: Meta<typeof SectionLoading> = {
    title: "Features/Common/SectionLoading",
    component: SectionLoading,
    argTypes: {
        className: { control: "text" }
    }
};

export default meta;

type Story = StoryObj<typeof SectionLoading>;

export const Default: Story = {
    args: {}
};

export const CardStyle: Story = {
    args: {
        className: "card-style"
    }
};
