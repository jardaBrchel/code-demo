import React from "react";
import WhitePlus from "../WhitePlus/WhitePlus";
import "./PageSectionHeader.scss";

type PageSectionHeaderProps = {
    title: string;
    onAddClick?: () => void;
    rightSlot?: React.ReactNode;
    className?: string;
};

const PageSectionHeader: React.FC<PageSectionHeaderProps> = ({
    title,
    onAddClick,
    rightSlot,
    className = ""
}) => {
    return (
        <div
            className={`page-section-header${className ? ` ${className}` : ""}`}
        >
            <h2 className="page-section-header__title">{title}</h2>
            {rightSlot ??
                (onAddClick ? <WhitePlus onClick={onAddClick} /> : null)}
        </div>
    );
};

export default PageSectionHeader;
