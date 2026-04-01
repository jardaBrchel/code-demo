import { Haptics } from "@capacitor/haptics";
import React, { memo, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import "./BreathworkAnimation.scss";

const animate = (diameter: number, duration: number) => {
    const element = document.querySelector(
        ".breath-animation-circle-inner"
    ) as HTMLElement;

    if (!element) return;

    element.style.transition = `width ${duration}ms linear, height ${duration}ms linear`;
    element.style.width = `${diameter}px`;
    element.style.height = `${diameter}px`;
};

export enum BreathPhaseType {
    IN = "inhale",
    OUT = "exhale",
    HOLD = "hold"
}

export type BreathPhase = {
    type: BreathPhaseType;
    duration: number;
};

const DEFAULT_PHASES: BreathPhase[] = [
    { type: BreathPhaseType.IN, duration: 2 },
    { type: BreathPhaseType.HOLD, duration: 1 },
    { type: BreathPhaseType.OUT, duration: 4 },
    { type: BreathPhaseType.HOLD, duration: 1 }
];

interface BreathAnimationProps {
    phases?: BreathPhase[]; // if not provided, default phases will be used
    minDiameter?: number;
    maxDiameter?: number;
    preparationDuration?: number; // in seconds, default 3
    onPhaseStart?: (phase: BreathPhase) => void;
    status?: "in-progress" | "paused";
    isHapticsEnabled?: boolean;
}

const BreathAnimationInner: React.FC<BreathAnimationProps> = ({
    phases = DEFAULT_PHASES,
    minDiameter = 100,
    maxDiameter = 300,
    preparationDuration = 3,
    onPhaseStart,
    status = "in-progress",
    isHapticsEnabled = true
}) => {
    const { t } = useTranslation();

    const [countdown, setCountdown] = useState(preparationDuration);
    const [phaseIndex, setPhaseIndex] = useState(
        phases.findIndex((phase) => phase.type === BreathPhaseType.IN)
    );

    const currentPhase = phases[phaseIndex];
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);
    const isInPreparation = countdown > 0;

    const onPhaseStartRef = useRef(onPhaseStart);
    onPhaseStartRef.current = onPhaseStart;

    useEffect(() => {
        const pause = () => {
            setPhaseIndex(0);
            setCountdown(preparationDuration);
            animate(minDiameter, 500);

            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
                timeoutRef.current = null;
            }
        };
        // Clear any existing timeout when paused
        if (status !== "in-progress") {
            pause();
            return;
        }

        const executeNext = () => {
            if (isInPreparation) {
                // Preparation countdown
                timeoutRef.current = setTimeout(() => {
                    setCountdown(countdown - 1);
                }, 1000);

                return;
            }

            onPhaseStartRef.current?.(currentPhase);

            // Breathing phase
            const durationMs = currentPhase.duration * 1000;

            if (currentPhase.type === BreathPhaseType.IN && isHapticsEnabled) {
                Haptics.vibrate({ duration: durationMs }).catch(() => {
                    console.log("Haptic feedback failed");
                });
            }

            if (currentPhase.type !== BreathPhaseType.HOLD) {
                requestAnimationFrame(() => {
                    animate(
                        currentPhase.type === BreathPhaseType.IN
                            ? maxDiameter
                            : minDiameter,
                        durationMs
                    );
                });
            }

            timeoutRef.current = setTimeout(() => {
                setPhaseIndex((prev) => (prev + 1) % phases.length);
            }, durationMs);
        };

        // Small delay for DOM initialization when starting immediately
        const initDelay =
            preparationDuration === 0 && countdown === 0 ? 100 : 0;

        if (initDelay > 0) {
            timeoutRef.current = setTimeout(executeNext, initDelay);
        } else {
            executeNext();
        }

        return () => {
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
        };
    }, [
        countdown,
        currentPhase,
        phases,
        minDiameter,
        maxDiameter,
        preparationDuration,
        isInPreparation,
        status,
        isHapticsEnabled
    ]);

    const displayText = useMemo(() => {
        if (status === "paused") {
            return t("breathAnimation.pause");
        }

        const labels: Record<BreathPhaseType, string> = {
            [BreathPhaseType.IN]: t("breathAnimation.inhale"),
            [BreathPhaseType.OUT]: t("breathAnimation.exhale"),
            [BreathPhaseType.HOLD]: t("breathAnimation.hold")
        };

        return isInPreparation
            ? countdown.toString()
            : labels[currentPhase.type];
    }, [status, countdown, currentPhase, isInPreparation, t]);

    return (
        <div className="breath-animation-container">
            <span className="breath-animation-label">{displayText}</span>
            <div
                className="breath-animation-circle-inner"
                style={{
                    width: `${minDiameter}px`,
                    height: `${minDiameter}px`
                }}
            ></div>
            <div className="breath-animation-circle-outter"></div>
        </div>
    );
};

export const BreathAnimation = memo(BreathAnimationInner, (prev, next) => {
    return (
        JSON.stringify(prev.phases) === JSON.stringify(next.phases) &&
        prev.preparationDuration === next.preparationDuration &&
        prev.minDiameter === next.minDiameter &&
        prev.maxDiameter === next.maxDiameter &&
        prev.status === next.status &&
        prev.isHapticsEnabled === next.isHapticsEnabled
    );
});
