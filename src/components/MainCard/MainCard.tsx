import React, { HTMLAttributes, ReactNode } from "react";
import "./MainCard.scss";

type MainCardVariant = "green" | "orange";

type MainCardProps = {
    children: ReactNode;
    variant?: MainCardVariant;
} & HTMLAttributes<HTMLDivElement>;

const MainCard: React.FC<MainCardProps> = ({
    children,
    className = "",
    variant,
    ...rest
}) => {
    const variantClass = variant ? ` ${variant}` : "";
    const combinedClassName = `main-card${variantClass}${className ? ` ${className}` : ""}`;

    return (
        <div className={combinedClassName} {...rest}>
            {children}
        </div>
    );
};

export default MainCard;
