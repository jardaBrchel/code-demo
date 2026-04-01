import { IonIcon } from "@ionic/react";
import { alertCircleOutline } from "ionicons/icons";
import "./WarningBanner.scss";

type WarningBannerProps = {
    message: string;
    showIcon?: boolean;
    size?: "small" | "medium" | "large";
};

export const WarningBanner = ({
    message,
    showIcon = true,
    size = "medium"
}: WarningBannerProps) => {
    return (
        <div className="warning-banner">
            {showIcon && (
                <IonIcon icon={alertCircleOutline} className="warning-icon" />
            )}
            <div className={`warning-message ${size}`}>{message}</div>
        </div>
    );
};
