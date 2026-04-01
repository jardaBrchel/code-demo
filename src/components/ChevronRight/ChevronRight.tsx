import React from "react";

type ChevronRightProps = {
    color?: string;
    size?: number;
};

const ChevronRight: React.FC<ChevronRightProps> = ({
    color = "currentColor",
    size = 8
}) => {
    const width = size * 0.5;
    return (
        <svg
            width={width}
            height={size}
            viewBox="0 0 4 8"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M1 1L3.5 4L1 7"
                stroke={color}
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
};

export default ChevronRight;
