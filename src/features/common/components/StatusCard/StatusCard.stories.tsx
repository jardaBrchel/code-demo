import type { Meta, StoryObj } from "@storybook/react-webpack5";
import { StatusCard } from "./StatusCard";

const meta: Meta<typeof StatusCard> = {
    title: "Features/Common/StatusCard",
    component: StatusCard
};

export default meta;
type Story = StoryObj<typeof meta>;

export const NoMarkers: Story = {
    args: {
        icon: "/assets/icons/forms/error_icon.svg",
        title: "No biomarkers yet",
        description:
            "Upload your first blood test to get started with tracking your health metrics.",
        button: {
            text: "Upload",
            onClick: () => console.log("Upload clicked")
        }
    }
};

export const AllNormal: Story = {
    args: {
        icon: "/assets/icons/list/green_check.svg",
        title: "No improvements needed",
        description:
            "All your biomarkers are within optimal ranges. Keep up the great work!"
    }
};
