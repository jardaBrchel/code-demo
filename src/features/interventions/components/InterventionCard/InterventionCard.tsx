import { useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useLocale } from "../../../../db/db-hooks";
import { usePluralTranslation } from "../../../../utils/i18n/hooks/usePluralTranslation";
import { FrequencyPeriod } from "../../../common/common-types";
import { InterventionModel } from "../../interventions-db-schemas";
import {
    getInterventionDescription,
    getInterventionName
} from "../../interventions-utils";
import { InterventionIcon } from "../InterventionIcon/InterventionIcon";
import MainCard from "../../../../components/MainCard/MainCard";
import "./InterventionCard.scss";
import { truncateWithEllipsis } from "../../../../utils/text";
import XpIcon from "../../../../components/XpIcon/XpIcon";

type InterventionCardContentProps = {
    intervention: InterventionModel;
    completedCount: number;
    expectedCount: number;
    dueDate: Date;
    period: FrequencyPeriod;
    isDone: boolean;
    isDailyActivity?: boolean;
};

type InterventionCardProps = Omit<InterventionCardContentProps, "isDone"> & {
    onClick?: (interventionId: string) => void;
};

export const InterventionCardContent = ({
    intervention,
    completedCount,
    expectedCount,
    dueDate,
    period,
    isDone,
    isDailyActivity
}: InterventionCardContentProps) => {
    const { t } = useTranslation();
    const { tPlural } = usePluralTranslation();
    const { locale } = useLocale();

    const getProgressText = useCallback(
        (intervention: InterventionModel, locale: string) => {
            if (isDone) {
                return (
                    <>
                        <img
                            src="/assets/icons/small_green_check.svg"
                            alt="Completed"
                        />
                        {t("interventionCard.done")}
                    </>
                );
            }

            if (isDailyActivity) {
                return truncateWithEllipsis(
                    getInterventionDescription(intervention, locale),
                    30
                );
            }

            return `${completedCount}/${expectedCount} ${t("interventionCard.done")}`;
        },
        [completedCount, expectedCount, isDone, isDailyActivity, t]
    );

    const dueDateState = useMemo(() => {
        // For daily tasks, show remaining hours instead of days
        if (period === FrequencyPeriod.Day) {
            const hours = Math.ceil(
                (dueDate.getTime() - Date.now()) / (1000 * 60 * 60)
            );

            const hourText = tPlural("general.plurals.hours", hours);

            if (isDone) {
                return {
                    status: "done",
                    text: `${t("interventionCard.nextIn")} ${hours} ${hourText}`
                };
            }

            return {
                status: hours <= 6 ? "urgent" : "normal",
                text: `${t("interventionCard.dueIn")} ${hours} ${hourText}`
            };
        }

        // For other periods (week, month, year), show days as before
        const days = Math.ceil(
            (dueDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)
        );

        const dayText = tPlural("general.plurals.days", days);

        if (isDone) {
            return {
                status: "done",
                text: `${t("interventionCard.nextIn")} ${days} ${dayText}`
            };
        }

        return {
            status: days <= 1 ? "urgent" : "normal",
            text:
                days <= 1
                    ? t("interventionCard.dueNow")
                    : `${t("interventionCard.dueIn")} ${days} ${dayText}`
        };
    }, [dueDate, period, isDone, tPlural, t]);

    return (
        <>
            <InterventionIcon icon={intervention.icon || ""} />

            <div className="intervention-content">
                <div className=" section-headline">
                    {getInterventionName(intervention, locale)}
                </div>
                <div className="intervention-schedule">
                    <div className="intervention-progress">
                        {getProgressText(intervention, locale)}
                    </div>
                    {!isDailyActivity && (
                        <span className={`due-date ${dueDateState.status}`}>
                            {dueDateState.text}
                        </span>
                    )}
                </div>
            </div>

            {isDailyActivity && isDone && <XpIcon value={3} isInset />}
        </>
    );
};

export const InterventionCard = ({
    intervention,
    completedCount,
    expectedCount,
    dueDate,
    period,
    onClick,
    isDailyActivity = false
}: InterventionCardProps) => {
    const isDone = expectedCount > 0 && completedCount >= expectedCount;

    return (
        <MainCard
            className={`intervention-card${isDone ? " green completed" : ""}`}
            onClick={() => onClick?.(intervention.id)}
        >
            <InterventionCardContent
                intervention={intervention}
                completedCount={completedCount}
                expectedCount={expectedCount}
                dueDate={dueDate}
                period={period}
                isDone={isDone}
                isDailyActivity={isDailyActivity}
            />
        </MainCard>
    );
};
