import { useIonRouter } from "@ionic/react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useLocale } from "../../../db/db-hooks";
import { HeightUnitEnum, WeightUnitEnum } from "../../../db/db-schemas";
import { createdAtSorterDesc } from "../../../utils/date";
import { AiSummaryCard } from "../../ai-summaries/components/AiSummaryCard/AiSummaryCard";
import { useAiSummary } from "../../ai-summaries/ai-summaries-db-hooks";
import { useAiSummaryRefresh } from "../../ai-summaries/useAiSummaryRefresh";
import { useBiomarkerWithAllRecords } from "../../biomarkers/biomarkers-hooks";
import { BiomarkerId } from "../../biomarkers/biomarkers-types";
import {
    BiomarkerMetrics,
    formatBiomarkerRecordValue,
    getBiomarkerMetricsFactory
} from "../../biomarkers/biomarkers-utils";
import { useCurrentUser } from "../../users/users-db-hooks";
import { getAiSummaryStatus } from "../status-utils";
import MainCard from "../../../components/MainCard/MainCard";
import StatusBanner, {
    StatusBannerVariant
} from "../../../components/StatusBanner/StatusBanner";
import "./ProfileBodyStatus.scss";

const MOCK_POWER_LEVEL = 89;

const ITEM_ICONS = {
    co2: "/assets/icons/status/co2-tolerance.svg",
    powerLevel: "/assets/icons/status/power-level.svg",
    bmi: "/assets/icons/status/bmi.svg"
};

const calculateBmi = (
    weight: number,
    weightUnits: WeightUnitEnum,
    height: number,
    heightUnits: HeightUnitEnum
): number => {
    const weightKg = weightUnits === "lbs" ? weight * 0.453592 : weight;
    const heightM = heightUnits === "ft" ? height * 0.3048 : height / 100;
    if (heightM <= 0) return 0;
    return weightKg / (heightM * heightM);
};

const getBmiStatus = (bmi: number): StatusBannerVariant => {
    if (bmi < 18.5 || bmi >= 25) return "warning";
    return "ok";
};

const getOverallVariant = (
    metrics: BiomarkerMetrics[],
    bmiVariant: StatusBannerVariant
): StatusBannerVariant => {
    const statuses = metrics.map((m) => m.status).filter(Boolean);
    const hasWarning =
        statuses.some(
            (s) =>
                s === "high" ||
                s === "low" ||
                s === "borderline-high" ||
                s === "borderline-low"
        ) || bmiVariant === "warning";

    if (hasWarning) return "warning";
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

const getBmiStatusInfo = (
    variant: StatusBannerVariant
): { key: string; className: string } => {
    if (variant === "warning")
        return {
            key: "profile.status.needFocus",
            className: "status-label--warning"
        };
    return { key: "profile.status.good", className: "status-label--ok" };
};

export const ProfileBodyStatus = () => {
    const router = useIonRouter();
    const { t } = useTranslation();
    const { user } = useCurrentUser();
    const { locale } = useLocale();

    const { data: summary, isLoading: isLoadingSummary } = useAiSummary("body");
    const { data: co2, isLoading: isLoadingCo2 } = useBiomarkerWithAllRecords({
        biomarkerId: BiomarkerId.CO2Tolerance,
        sort: createdAtSorterDesc
    });

    const isLoading = isLoadingCo2 || isLoadingSummary;

    const co2Metrics = useMemo((): BiomarkerMetrics | null => {
        if (isLoading || !user || !co2) return null;
        const getBiomarkerMetrics = getBiomarkerMetricsFactory({
            user,
            locale
        });
        return getBiomarkerMetrics({
            biomarker: co2,
            record: co2.records[0],
            prevRecord: co2.records[1]
        });
    }, [isLoading, user, locale, co2]);

    const bmi = useMemo((): number | null => {
        if (!user || !user.weight || !user.height) return null;
        return calculateBmi(
            user.weight,
            user.weightUnits,
            user.height,
            user.heightUnits
        );
    }, [user]);

    const bmiVariant = useMemo(
        () => (bmi !== null ? getBmiStatus(bmi) : "ok"),
        [bmi]
    );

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
            records: [co2?.records[0]].filter(
                (r) => r && r.value !== undefined && r.createdAt !== null
            ) as Array<{ createdAt: string }>,
            summaryDayOfWeek: user.weekStart
        });
    }, [summary, co2, user]);

    useAiSummaryRefresh({
        type: "body",
        enabled: !isLoading && summaryStatus.status === "outdated",
        timestamp: summaryStatus.latestRecordCreatedAt
    });

    if (isLoading) {
        return null;
    }

    const overallVariant = getOverallVariant(
        co2Metrics ? [co2Metrics] : [],
        bmiVariant
    );
    const statusLabel = t(getStatusLabelKey(overallVariant));

    const co2StatusInfo = getMetricStatusInfo(co2Metrics?.status);
    const bmiStatusInfo = getBmiStatusInfo(bmiVariant);
    const bmiDisplay = bmi !== null ? parseFloat(bmi.toFixed(1)) : "—";

    const co2DisplayValue =
        co2Metrics?.value !== undefined
            ? formatBiomarkerRecordValue({
                  biomarkerId: BiomarkerId.CO2Tolerance,
                  value: co2Metrics.value
              })
            : "—";
    const co2DisplayUnit = co2Metrics?.unit ?? "";

    return (
        <div className="profile-body-status">
            <AiSummaryCard status={summaryStatus} type="body" />
            <MainCard className="profile-body-status__card">
                <StatusBanner variant={overallVariant} label={statusLabel} />

                <div
                    className="profile-status-row"
                    onClick={() =>
                        co2Metrics?.value !== undefined
                            ? router.push(
                                  `/biomarker/${BiomarkerId.CO2Tolerance}`
                              )
                            : router.push(`/add/${BiomarkerId.CO2Tolerance}`)
                    }
                >
                    <div className="profile-status-row__left">
                        <img
                            src={ITEM_ICONS.co2}
                            alt=""
                            className="profile-status-row__icon"
                        />
                        <div className="profile-status-row__meta">
                            <span className="profile-status-row__name">
                                {t("profile.body.co2Tolerance")}
                            </span>
                            {co2StatusInfo.key && (
                                <span
                                    className={`profile-status-row__status ${co2StatusInfo.className}`}
                                >
                                    {t(co2StatusInfo.key)}
                                </span>
                            )}
                        </div>
                    </div>
                    <span className="profile-status-row__value">
                        {co2DisplayValue}
                        {co2DisplayUnit ? ` ${co2DisplayUnit}` : ""}
                    </span>
                </div>

                <div className="profile-status-row">
                    <div className="profile-status-row__left">
                        <img
                            src={ITEM_ICONS.powerLevel}
                            alt=""
                            className="profile-status-row__icon"
                        />
                        <div className="profile-status-row__meta">
                            <span className="profile-status-row__name">
                                {t("profile.body.powerLevel")} (mocked)
                            </span>
                            <span className="profile-status-row__status status-label--ok">
                                {t("profile.status.good")}
                            </span>
                        </div>
                    </div>
                    <span className="profile-status-row__value">
                        {MOCK_POWER_LEVEL}%
                    </span>
                </div>

                <div className="profile-status-row">
                    <div className="profile-status-row__left">
                        <img
                            src={ITEM_ICONS.bmi}
                            alt=""
                            className="profile-status-row__icon"
                        />
                        <div className="profile-status-row__meta">
                            <span className="profile-status-row__name">
                                {t("profile.body.bmi")}
                            </span>
                            {bmi !== null && (
                                <span
                                    className={`profile-status-row__status ${bmiStatusInfo.className}`}
                                >
                                    {t(bmiStatusInfo.key)}
                                </span>
                            )}
                        </div>
                    </div>
                    <span className="profile-status-row__value">
                        {bmiDisplay}
                    </span>
                </div>
            </MainCard>
        </div>
    );
};
