import React from "react";
import "./Notification.scss";

interface NotificationProps {
    message: string;
    type?: "success" | "error" | "info" | "blue";
    iconSrc?: string;
}

const Notification: React.FC<NotificationProps> = ({
    message,
    type = "info",
    iconSrc
}) => {
    const Icon = iconSrc ? (
        <img src={iconSrc} alt="" />
    ) : (
        <>
            {type === "info" && (
                <img src="/assets/icons/info_icon.svg" alt="" />
            )}
            {type === "blue" && (
                <img src="/assets/icons/info_icon_blue.svg" alt="" />
            )}
            {type === "error" && (
                <img
                    src="/assets/icons/notification/icon_red_error.svg"
                    alt=""
                />
            )}
        </>
    );

    return (
        <div className={`notification notification-${type}`}>
            {Icon}
            <p>{message}</p>
        </div>
    );
};

export default Notification;
