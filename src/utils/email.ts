import { Device } from "@capacitor/device";
import { SUPPORT_EMAIL } from "../config";
import { UserModel } from "../features/users/users-db-schemas";

type SendSupportEmail = {
    subject: string;
    locale: string;
    user?: UserModel;
};

export const sendSupportEmail = async ({
    user,
    locale,
    subject
}: SendSupportEmail) => {
    const info = await Device.getInfo();
    const subjectWithInfo = `${subject} (#${user?.id}, ${info.manufacturer}, ${info.model}, ${info.platform}, ${info.osVersion}, ${locale})`;
    window.open(
        `mailto:${SUPPORT_EMAIL}?subject=${subjectWithInfo}`,
        "_system"
    );
};
