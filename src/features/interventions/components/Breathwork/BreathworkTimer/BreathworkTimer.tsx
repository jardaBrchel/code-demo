import React from "react";
import "./BreathworkTimer.scss";

interface BreathworkTimerProps {
    remainingTime: number;
}

export const BreathworkTimer: React.FC<BreathworkTimerProps> = ({
    remainingTime
}) => {
    const formatTime = (seconds: number): string => {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
    };

    return (
        <div className="breathwork-timer">
            <div className="remaining-time">{formatTime(remainingTime)}</div>
        </div>
    );
};
