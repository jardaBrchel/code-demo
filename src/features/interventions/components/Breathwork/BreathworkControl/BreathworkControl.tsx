import { useIonModal } from "@ionic/react";
import { useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useLocale } from "../../../../../db/db-hooks";
import { ChevronButton } from "../../../../common/components/buttons/ChevronButton";
import {
    InterventionModel,
    InterventionPlanModel
} from "../../../interventions-db-schemas";
import { breathworkConfigSchema } from "../../../interventions-types";
import { getInterventionName } from "../../../interventions-utils";
import { BreathworkModal } from "../BreathworkModal/BreathworkModal";
import "./BreathworkControl.scss";

type GetConfigProps = {
    intervention: InterventionModel;
    plan: InterventionPlanModel;
};

const getConfig = (props: GetConfigProps) => {
    const { intervention, plan } = props;

    const planConfig = breathworkConfigSchema.safeParse(plan.userConfig);

    if (planConfig.success) {
        return planConfig.data;
    }

    const interventionConfig = breathworkConfigSchema.safeParse(
        intervention.config
    );

    if (interventionConfig.success) {
        return interventionConfig.data;
    }

    return null;
};

type BreathworkControlProps = {
    plan: InterventionPlanModel;
    intervention: InterventionModel;
    onDone: () => void;
};

export const BreathworkControl = ({
    plan,
    intervention,
    onDone
}: BreathworkControlProps) => {
    const { t } = useTranslation();
    const { locale } = useLocale();

    const onFinishTriggered = useRef(false);
    const handleOnFinished = () => {
        if (onFinishTriggered.current) {
            return;
        }

        onFinishTriggered.current = true;
        onDone();
    };

    const config = useMemo(
        () => getConfig({ intervention, plan }),
        [intervention, plan]
    );

    const [animationModalPresent, animationModalDismiss] = useIonModal(
        BreathworkModal,
        {
            onClosed: () => {
                animationModalDismiss();
            },
            onFinished: () => {
                handleOnFinished();
            },
            config: config,
            title: getInterventionName(intervention, locale)
        }
    );

    if (!config) {
        return null;
    }

    return (
        <div className="breathwork-control">
            <ChevronButton
                label={t("interventionDetail.startBreathworkActivity")}
                onClick={() => {
                    onFinishTriggered.current = false;
                    animationModalPresent();
                }}
            />
        </div>
    );
};
