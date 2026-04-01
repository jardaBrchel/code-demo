import { IonButton } from "@ionic/react";
import { ReactNode } from "react";
import "./StatusCard.scss";

type ButtonDef = {
    text: string;
    onClick: () => void;
};

type StatusCardProps = {
    // icon?: string;
    icon?: ReactNode;
    title: string;
    description: string;
    button?: ReactNode | ButtonDef;
    className?: string;
    iconClassName?: string;
};

export const StatusCard = ({
    icon,
    title,
    description,
    button,
    className = "",
    iconClassName = ""
}: StatusCardProps) => {
    const printIcon = (icon: ReactNode) => {
        if (typeof icon === "string") {
            return <img src={icon} alt="" />;
        }

        return icon;
    };

    return (
        <div className={`status-card ${className}`}>
            {/*{icon && <img className="icon" src={icon} alt="" />}*/}
            {icon && (
                <p className={`icon ${iconClassName}`}>{printIcon(icon)}</p>
            )}
            <p className="title">{title}</p>
            <p className="description">{description}</p>
            {button &&
                (typeof button === "object" &&
                "onClick" in button &&
                "text" in button ? (
                    <IonButton
                        className="button primary"
                        onClick={button.onClick}
                    >
                        {button.text}
                    </IonButton>
                ) : (
                    button
                ))}
        </div>
    );
};
