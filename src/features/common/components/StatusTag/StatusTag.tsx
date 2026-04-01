import { useTranslation } from "react-i18next";
import "./StatusTag.scss";

export type StatusTagType =
    | "low"
    | "borderline-low"
    | "borderline-high"
    | "normal"
    | "high"
    | "unknown";

type StatusTagProps = {
    type: StatusTagType;
    className?: string;
    text?: string;
};

export const StatusTag = ({ type, className, text }: StatusTagProps) => {
    const { t } = useTranslation();

    return (
        <span className={`status-tag ${type} ${className || ""}`}>
            {text || t(`bloodStatus.tag.${type}`)}
        </span>
    );
};
