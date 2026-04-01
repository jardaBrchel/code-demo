import { ReactNode } from "react";
import { breathworkConfigSchema } from "../../../interventions-types";
import { BreathworkPhases } from "../BreathworkPhases/BreathworkPhases";

export const BreathworkInstructions = ({
    text,
    config
}: {
    text: ReactNode;
    config?: unknown;
}) => {
    const parsedConfig = breathworkConfigSchema.safeParse(config);

    return (
        <div className="breathwork-instructions">
            {text}
            {parsedConfig.success ? (
                <BreathworkPhases
                    durations={parsedConfig.data.breathwork.durations}
                />
            ) : null}
        </div>
    );
};
