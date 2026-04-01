import React from "react";
import "./SectionHeader.scss";

type SectionHeaderProps = {
    icon: string;
    label: string;
    iconClassName?: string;
};

export const SectionHeader = ({
    icon,
    label,
    iconClassName
}: SectionHeaderProps) => {
    return (
        <div className="section-header" data-test="section-header">
            <div className="left-container">
                <img
                    className={iconClassName}
                    src={icon}
                    alt=""
                    data-test="section-header-icon"
                />
                <h2 data-test="section-header-label">{label}</h2>
            </div>
        </div>
    );
};
