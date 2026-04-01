import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useLocale } from "../../../../db/db-hooks";
import { InterventionProgress } from "../../interventions-types";
import "./InterventionPlanDetails.scss";

const CompletionCircle = ({
    completedCount,
    totalCount
}: {
    completedCount: number;
    totalCount: number;
}) => {
    const getCompletionPercentage = () => {
        if (totalCount === 0) return 0;
        return Math.round((completedCount / totalCount) * 100);
    };

    const completionPercentage = getCompletionPercentage();

    const completionCircleClass = useMemo(() => {
        if (completionPercentage >= 80) return "ok";
        if (completionPercentage >= 50) return "warning";
        return "danger";
    }, [completionPercentage]);

    // Calculate the SVG circle parameters for the progress indicator
    const radius = 35;
    const circumference = 2 * Math.PI * radius;
    const strokeDasharray = circumference;
    const strokeDashoffset =
        circumference - (completionPercentage / 100) * circumference;

    return (
        <div className={`completion-circle ${completionCircleClass}`}>
            <svg
                className="completion-progress"
                width="78"
                height="78"
                viewBox="0 0 78 78"
            >
                {/* Background circle */}
                <circle
                    cx="39"
                    cy="39"
                    r={radius}
                    fill="none"
                    stroke="var(--light-grey)"
                    strokeWidth="3"
                />
                {/* Progress circle */}
                <circle
                    cx="39"
                    cy="39"
                    r={radius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeDasharray={strokeDasharray}
                    strokeDashoffset={Math.max(strokeDashoffset, 0)}
                    strokeLinecap="round"
                    transform="rotate(-90 39 39)"
                />
            </svg>
            <span className="completion-percentage">
                {completionPercentage}%
            </span>
        </div>
    );
};

type InterventionPlanDetailsProps = {
    progress: InterventionProgress;
};

export const InterventionPlanDetails: React.FC<
    InterventionPlanDetailsProps
> = ({
    progress: {
        period,
        periodExpected,
        periodCompleted,
        totalCompleted,
        totalExpected,
        periodEndAt,
        startedAt
    }
}) => {
    const { t } = useTranslation();
    const { locale } = useLocale();

    const getFrequencyText = () => {
        return `${periodExpected} ${t(`general.per${period.toLocaleUpperCase()}`)}`;
    };

    const getPeriodText = () => {
        if (period === "day") return t("general.thisDay");
        if (period === "week") return t("general.thisWeek");
        if (period === "month") return t("general.thisMonth");
        if (period === "year") return t("general.thisYear");
        return "";
    };

    const getDueInText = () => {
        if (!periodEndAt) return t("interventionDetail.noDueDate");

        const now = new Date();
        const diffTime = periodEndAt.getTime() - now.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays <= 0) return t("interventionDetail.dueNow");
        return `${diffDays} ${t("general.plurals.days", {
            count: diffDays
        })}`;
    };

    const getStartedOnText = () => {
        if (!startedAt) return t("interventionDetail.notStarted");

        const startDate = new Date(startedAt);

        return startDate.toLocaleDateString(locale, {
            month: "short",
            day: "numeric"
        });
    };

    return (
        <div className="intervention-plan-details">
            {/* Completion Rate Card */}
            <div className="completion-card">
                <div className="completion-label">
                    {t("interventionDetail.completionRate")}
                </div>
                <CompletionCircle
                    completedCount={totalCompleted}
                    totalCount={totalExpected}
                />
            </div>

            {/* Details List Card */}
            <div className="details-container">
                <h2 className="headline-3">{getPeriodText()}</h2>
                <div className="details-card">
                    <div className="detail-row">
                        <span className="detail-label">
                            {t("interventionDetail.done")}
                        </span>
                        <span className="detail-value">
                            {periodCompleted} / {periodExpected}
                        </span>
                    </div>
                    <div className="detail-row">
                        <span className="detail-label">
                            {t("interventionDetail.dueIn")}
                        </span>
                        <span className="detail-value">{getDueInText()}</span>
                    </div>
                </div>
            </div>

            <div className="details-container">
                <h2 className="headline-3">{t("general.settings")}</h2>
                <div className="details-card">
                    <div className="detail-row">
                        <span className="detail-label">
                            {t("interventionDetail.frequency")}
                        </span>
                        <span className="detail-value">
                            {getFrequencyText()}
                        </span>
                    </div>
                    <div className="detail-row">
                        <span className="detail-label">
                            {t("interventionDetail.startedOn")}
                        </span>
                        <span className="detail-value">
                            {getStartedOnText()}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
};
