import { IonButton } from "@ionic/react";
import React from "react";
import "./BreathworkToolbar.scss";

interface BreathworkToolbarProps {
    isHapticsEnabled: boolean;
    isPaused: boolean;
    onToggleHaptics: () => void;
    onTogglePause: () => void;
    onClose: () => void;
}

export const BreathworkToolbar: React.FC<BreathworkToolbarProps> = ({
    isHapticsEnabled,
    isPaused,
    onToggleHaptics,
    onTogglePause,
    onClose
}) => {
    return (
        <div className="breathwork-toolbar">
            <IonButton
                className={`toolbar-button haptics-button ${isHapticsEnabled ? "enabled" : "disabled"}`}
                onClick={onToggleHaptics}
            >
                <img
                    slot="icon-only"
                    src="/assets/icons/breathwork/haptics.svg"
                    className="icon haptics-icon"
                    onClick={onToggleHaptics}
                />
            </IonButton>

            <IonButton
                size="large"
                className="toolbar-button pause-button"
                onClick={onTogglePause}
            >
                {isPaused ? (
                    <img
                        slot="icon-only"
                        src="/assets/icons/breathwork/play.svg"
                        className="icon play-icon"
                        onClick={onTogglePause}
                    />
                ) : (
                    <img
                        slot="icon-only"
                        src="/assets/icons/breathwork/pause.svg"
                        className="icon pause-icon"
                        onClick={onTogglePause}
                    />
                )}
            </IonButton>

            <IonButton
                className="toolbar-button close-button"
                onClick={onClose}
            >
                <img
                    slot="icon-only"
                    src="/assets/icons/breathwork/close.svg"
                    className="icon close-icon"
                    onClick={onClose}
                />
            </IonButton>
        </div>
    );
};
