import React, { useEffect, useMemo, useRef, useState } from "react";
import { BreathworkConfig } from "../../../interventions-types";
import { getBreathworkTotalDuration } from "../../../interventions-utils";
import {
    BreathAnimation,
    BreathPhaseType
} from "../BreathworkAnimation/BreathworkAnimation";
import { BreathworkTimer } from "../BreathworkTimer/BreathworkTimer";
import { BreathworkToolbar } from "../BreathworkToolbar/BreathworkToolbar";
import "./BreathworkTraining.scss";

type BreathworkStatus = "idle" | "in-progress" | "paused" | "finished";

interface BreathworkTrainingProps {
    config: BreathworkConfig;
    onFinish?: () => void;
    onClose?: () => void;
}

export const BreathworkTraining: React.FC<BreathworkTrainingProps> = ({
    config,
    onFinish,
    onClose
}) => {
    const [status, setStatus] = useState<BreathworkStatus>("idle");

    const [isHapticsEnabled, setIsHapticsEnabled] = useState(true);
    const [elapsedTime, setElapsedTime] = useState(0);

    const onFinishRef = useRef(onFinish);
    onFinishRef.current = onFinish;

    const totalDurationSeconds = useMemo(() => {
        return getBreathworkTotalDuration(config);
    }, [config]);

    const phases = useMemo(() => {
        const phaseArray = [
            {
                type: BreathPhaseType.IN,
                duration: config.breathwork.durations.inhale
            }
        ];

        // Only add hold after inhale if duration > 0
        if (
            config.breathwork.durations.holdAfterInhale &&
            config.breathwork.durations.holdAfterInhale > 0
        ) {
            phaseArray.push({
                type: BreathPhaseType.HOLD,
                duration: config.breathwork.durations.holdAfterInhale
            });
        }

        phaseArray.push({
            type: BreathPhaseType.OUT,
            duration: config.breathwork.durations.exhale
        });

        // Only add hold after exhale if duration > 0
        if (
            config.breathwork.durations.holdAfterExhale &&
            config.breathwork.durations.holdAfterExhale > 0
        ) {
            phaseArray.push({
                type: BreathPhaseType.HOLD,
                duration: config.breathwork.durations.holdAfterExhale
            });
        }

        return phaseArray;
    }, [config.breathwork.durations]);

    // Timer effect - counts down when training starts
    useEffect(() => {
        if (status === "finished") {
            onFinishRef.current?.();
            return;
        }

        if (status !== "in-progress") {
            return;
        }

        const interval = setInterval(() => {
            setElapsedTime((prev) => {
                const newElapsed = prev + 1;
                if (newElapsed >= totalDurationSeconds) {
                    setStatus("finished");
                    return totalDurationSeconds;
                }
                return newElapsed;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [status, totalDurationSeconds]);

    const remainingTime = useMemo(() => {
        if (status === "finished") return 0;
        return totalDurationSeconds - elapsedTime;
    }, [totalDurationSeconds, elapsedTime, status]);

    if (status === "finished") {
        return null; // Training is complete, parent should handle this state
    }

    return (
        <div className="breathwork-training">
            <BreathworkTimer remainingTime={remainingTime} />

            <BreathAnimation
                status={status === "paused" ? "paused" : "in-progress"}
                preparationDuration={5}
                phases={phases}
                onPhaseStart={() => {
                    if (status === "idle") {
                        setStatus("in-progress");
                    }
                }}
                isHapticsEnabled={isHapticsEnabled}
            />

            <BreathworkToolbar
                isPaused={status === "paused"}
                isHapticsEnabled={isHapticsEnabled}
                onToggleHaptics={() => setIsHapticsEnabled(!isHapticsEnabled)}
                onTogglePause={() =>
                    setStatus(status === "paused" ? "idle" : "paused")
                }
                onClose={() => onClose?.()}
            />
        </div>
    );
};
