import { useIonRouter } from "@ionic/react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import MainCard from "../../../components/MainCard/MainCard";
import StatusBanner, {
    StatusBannerVariant
} from "../../../components/StatusBanner/StatusBanner";
import { useLocale } from "../../../db/db-hooks";
import { useAiSummary } from "../../ai-summaries/ai-summaries-db-hooks";
import { useAiSummaryRefresh } from "../../ai-summaries/useAiSummaryRefresh";
import { useBiomarkerWithLastRecord } from "../../biomarkers/biomarkers-hooks";
import { BiomarkerId } from "../../biomarkers/biomarkers-types";
import {
    BiomarkerMetrics,
    getBiomarkerMetricsFactory
} from "../../biomarkers/biomarkers-utils";
import { useCurrentUser } from "../../users/users-db-hooks";
import "../ProfileBodyStatus/ProfileBodyStatus.scss";
import { getAiSummaryStatus } from "../status-utils";
import "./ProfileMindStatus.scss";

const METRIC_ICONS: Record<string, string> = {
    [BiomarkerId.SleepQuality]: "/assets/icons/status/sleep-quality.svg",
    [BiomarkerId.StressLevel]: "/assets/icons/status/stress-level.svg"
};

const scaleToKey = (value: number): string => {
    if (value <= 2) return "profile.mind.low";
    if (value <= 3) return "profile.mind.medium";
    return "profile.mind.high";
};

const getOverallVariant = (
    metrics: BiomarkerMetrics[]
): StatusBannerVariant => {
    const statuses = metrics.map((m) => m.status).filter(Boolean);
    if (
        statuses.some(
            (s) =>
                s === "high" ||
                s === "low" ||
                s === "borderline-high" ||
                s === "borderline-low"
        )
    )
        return "warning";
    return "ok";
};

const getStatusLabelKey = (variant: StatusBannerVariant): string => {
    if (variant === "ok") return "profile.status.good";
    return "profile.status.needFocus";
};

const getMetricStatusInfo = (
    status: BiomarkerMetrics["status"]
): { key: string; className: string } => {
    if (status === "high" || status === "low")
        return { key: "profile.status.bad", className: "status-label--danger" };
    if (status === "borderline-high" || status === "borderline-low")
        return {
            key: "profile.status.needFocus",
            className: "status-label--warning"
        };
    if (status === "normal")
        return { key: "profile.status.good", className: "status-label--ok" };
    return { key: "", className: "" };
};

export const ProfileMindStatus = () => {
    const router = useIonRouter();
    const { t } = useTranslation();
    const { user } = useCurrentUser();
    const { locale } = useLocale();

    const { data: summary, isLoading: isLoadingSummary } = useAiSummary("body");

    const { data: sleepQuality, isLoading: isLoadingSleep } =
        useBiomarkerWithLastRecord({
            biomarkerId: BiomarkerId.SleepQuality
        });

    const { data: stressLevel, isLoading: isLoadingStress } =
        useBiomarkerWithLastRecord({
            biomarkerId: BiomarkerId.StressLevel
        });

    const isLoading = isLoadingSleep || isLoadingStress || isLoadingSummary;

    const metrics = useMemo((): BiomarkerMetrics[] => {
        if (isLoading || !user) return [];
        const getBiomarkerMetrics = getBiomarkerMetricsFactory({
            user,
            locale
        });
        const result: BiomarkerMetrics[] = [];
        if (sleepQuality)
            result.push(
                getBiomarkerMetrics({
                    biomarker: sleepQuality,
                    record: sleepQuality.lastRecord,
                    defaultUnit: "/ 5"
                })
            );
        if (stressLevel)
            result.push(
                getBiomarkerMetrics({
                    biomarker: stressLevel,
                    record: stressLevel.lastRecord,
                    defaultUnit: "/ 5"
                })
            );
        return result;
    }, [isLoading, user, locale, sleepQuality, stressLevel]);

    const summaryStatus = useMemo(() => {
        if (!user) {
            return {
                status: "missing-records" as const,
                missingRecordsCount: 3,
                latestRecordCreatedAt: 0,
                nextSummaryRunAt: null
            };
        }
        return getAiSummaryStatus({
            model: summary,
            records: [sleepQuality?.lastRecord, stressLevel?.lastRecord].filter(
                (r) => r && r.value !== undefined && r.createdAt !== null
            ) as Array<{ createdAt: string }>,
            summaryDayOfWeek: user.weekStart
        });
    }, [summary, sleepQuality, stressLevel, user]);

    useAiSummaryRefresh({
        type: "body",
        enabled: !isLoading && summaryStatus.status === "outdated",
        timestamp: summaryStatus.latestRecordCreatedAt
    });

    if (isLoading || metrics.length === 0) {
        return null;
    }

    const overallVariant = getOverallVariant(metrics);
    const statusLabel = t(getStatusLabelKey(overallVariant));

    const handleItemClick = (metric: BiomarkerMetrics) => {
        if (metric.value === undefined || metric.value === null) {
            router.push(`/add/${metric.biomarkerId}`);
        } else {
            router.push(`/biomarker/${metric.biomarkerId}`);
        }
    };

    return (
        <div className="profile-mind-status">
            <MainCard className="profile-mind-status__card">
                {metrics.every((metric) => metric.value !== undefined) ? (
                    <StatusBanner
                        variant={overallVariant}
                        label={statusLabel}
                    />
                ) : null}
                {metrics.map((metric) => {
                    const statusInfo = getMetricStatusInfo(metric.status);
                    const displayValue =
                        metric.value !== undefined
                            ? t(scaleToKey(metric.value))
                            : "—";

                    return (
                        <div
                            key={metric.biomarkerId}
                            className="profile-status-row"
                            onClick={() => handleItemClick(metric)}
                        >
                            <div className="profile-status-row__left">
                                <img
                                    src={
                                        METRIC_ICONS[metric.biomarkerId] ??
                                        "/assets/icons/records/record_type_questionare.svg"
                                    }
                                    alt=""
                                    className="profile-status-row__icon"
                                />
                                <div className="profile-status-row__meta">
                                    <span className="profile-status-row__name">
                                        {metric.name}
                                    </span>
                                    {statusInfo.key && (
                                        <span
                                            className={`profile-status-row__status ${statusInfo.className}`}
                                        >
                                            {t(statusInfo.key)}
                                        </span>
                                    )}
                                </div>
                            </div>
                            <span className="profile-status-row__value">
                                {displayValue}
                            </span>
                        </div>
                    );
                })}
            </MainCard>
        </div>
    );
};
