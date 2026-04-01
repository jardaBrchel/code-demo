import React from "react";
import { useTranslation } from "react-i18next";
import "./StatusBanner.scss";

export type StatusBannerVariant = "ok" | "warning";

type StatusBannerProps = {
    variant: StatusBannerVariant;
    label: string;
};

const StatusBanner: React.FC<StatusBannerProps> = ({ variant, label }) => {
    const { t } = useTranslation();
    const iconSrc =
        variant === "ok"
            ? "/assets/icons/check_green_gradient.svg"
            : "/assets/icons/status/exclamation-warning.svg";

    return (
        <div className={`status-banner status-banner--${variant}`}>
            <div className="status-banner__text">
                <span className="status-banner__title">
                    {t("profile.status.overallStatus")}
                </span>
                <span className="status-banner__label">{label}</span>
            </div>
            <img src={iconSrc} alt="" className="status-banner__icon" />
        </div>
    );
};

export default StatusBanner;
