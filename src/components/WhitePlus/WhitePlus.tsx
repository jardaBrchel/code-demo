import React, { ButtonHTMLAttributes } from "react";
import "./WhitePlus.scss";

type WhitePlusProps = ButtonHTMLAttributes<HTMLButtonElement>;

const WhitePlus: React.FC<WhitePlusProps> = ({ className = "", ...rest }) => {
    return (
        <button
            type="button"
            className={`white-plus${className ? ` ${className}` : ""}`}
            aria-label="Add"
            {...rest}
        >
            <span className="white-plus__vertical" />
            <span className="white-plus__horizontal" />
        </button>
    );
};

export default WhitePlus;
