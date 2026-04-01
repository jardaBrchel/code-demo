import type { Meta, StoryObj } from "@storybook/react-webpack5";
import { SectionHeader } from "./SectionHeader";

const meta: Meta<typeof SectionHeader> = {
    title: "Features/Common/SectionHeader",
    component: SectionHeader,
    argTypes: {
        icon: { control: "text" },
        label: { control: "text" }
    }
};

export default meta;

type Story = StoryObj<typeof SectionHeader>;

export const BodyStatus: Story = {
    args: {
        icon: "/assets/icons/hearth.svg",
        label: "Body status"
    }
};

export const BloodStatus: Story = {
    args: {
        icon: "/assets/icons/records/record_type_bloodwork.svg",
        label: "Blood status"
    }
};

export const BioAge: Story = {
    args: {
        icon: "/assets/icons/tabs/biomarkers.svg",
        label: "Biological Age"
    }
};
