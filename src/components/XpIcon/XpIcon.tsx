import React from "react";
import "./XpIcon.scss";

type XpIconProps = {
    value: number;
    isInset?: boolean;
};

const XpIcon: React.FC<XpIconProps> = ({ value, isInset = false }) => {
    return (
        <div className="xp-icon">
            <div className="xp-icon__badge">
                <img
                    src="/assets/icons/profile/xp-icon.svg"
                    alt=""
                    className="xp-icon__badge-img"
                    aria-hidden="true"
                />
                <span
                    className={`xp-icon__badge-label${isInset ? " inset" : ""}`}
                >
                    {isInset ? `+${value}` : "XP"}
                </span>
            </div>
            {!isInset && <span className="xp-icon__value">{value}</span>}
        </div>
    );
};

export default XpIcon;
