import { useIonRouter } from "@ionic/react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useLocale } from "../../../db/db-hooks";
import { useBloodworkUploadActionSheet } from "../../../hooks/useBloodworkUploadActionSheet";
import { AiSummaryCard } from "../../ai-summaries/components/AiSummaryCard/AiSummaryCard";
import { useAiSummary } from "../../ai-summaries/ai-summaries-db-hooks";
import { useAiSummaryRefresh } from "../../ai-summaries/useAiSummaryRefresh";
import { useAllBiomarkersWithLastRecord } from "../../biomarkers/biomarkers-hooks";
import {
    BiomarkerModel,
    BiomarkerRecordModel
} from "../../biomarkers/biomarkers-db-schemas";
import {
    BLOOD_WORK_CATEGORIES,
    formatBiomarkerRecord,
    getBiomarkerName,
    getBiomarkerRecordStatus,
    getBiomarkerRecordTarget,
    isOffLimits
} from "../../biomarkers/biomarkers-utils";
import { useCurrentUser } from "../../users/users-db-hooks";
import { UserModel } from "../../users/users-db-schemas";
import { getUserAge } from "../../users/users-utils";
import { getAiSummaryStatus } from "../status-utils";
import MainCard from "../../../components/MainCard/MainCard";
import DoughnutChart from "../../../components/DoughnutChart/DoughnutChart";
import "./ProfileBloodStatus.scss";

// TODO: add component id to a Figma file

type BiomarkerWithLastRecord = BiomarkerModel & {
    lastRecord: BiomarkerRecordModel;
};

type BloodCounts = {
    inRange: number;
    borderline: number;
    outOfRange: number;
};

const getBloodCounts = (
    biomarkers: BiomarkerWithLastRecord[],
    user: UserModel
): BloodCounts => {
    let inRange = 0;
    let borderline = 0;
    let outOfRange = 0;

    biomarkers.forEach(({ lastRecord, ...biomarkerFields }) => {
        const biomarker = biomarkerFields as unknown as BiomarkerModel;
        const status = getBiomarkerRecordStatus({
            biomarker,
            record: lastRecord,
            user
        });
        if (status === "normal") inRange++;
        else if (status === "borderline-high" || status === "borderline-low")
            borderline++;
        else outOfRange++;
    });

    return { inRange, borderline, outOfRange };
};

const BloodRow = ({
    biomarker,
    record,
    user,
    onClick
}: {
    biomarker: BiomarkerModel;
    record: BiomarkerRecordModel;
    user: UserModel;
    onClick: (id: string) => void;
}) => {
    const { t } = useTranslation();
    const { locale } = useLocale();

    const status = useMemo(
        () => getBiomarkerRecordStatus({ biomarker, record, user }),
        [biomarker, record, user]
    );

    const target = useMemo(
        () => getBiomarkerRecordTarget({ biomarker, record, user }),
        [biomarker, record, user]
    );

    const statusColorClass = useMemo(() => {
        if (status === "high" || status === "low")
            return "blood-row__status--danger";
        if (status === "borderline-high" || status === "borderline-low")
            return "blood-row__status--warning";
        return "blood-row__status--ok";
    }, [status]);

    const statusLabel = useMemo(() => {
        if (status === "high") return t("profile.blood.statusHigh");
        if (status === "low") return t("profile.blood.statusLow");
        if (status === "borderline-high" || status === "borderline-low")
            return t("profile.blood.statusBorderline");
        return t("profile.blood.statusInRange");
    }, [status, t]);

    return (
        <div className="blood-row" onClick={() => onClick(biomarker.id)}>
            <div className="blood-row__left">
                <span className="blood-row__name">
                    {getBiomarkerName(biomarker, locale)}
                </span>
                <span className={`blood-row__status ${statusColorClass}`}>
                    {statusLabel}
                </span>
            </div>
            <div className="blood-row__right">
                <span className="blood-row__value">
                    {formatBiomarkerRecord(record)}
                </span>
                {target && (
                    <span className="blood-row__target">
                        {t("profile.blood.target", { value: target })}
                    </span>
                )}
            </div>
        </div>
    );
};

export const ProfileBloodStatus = () => {
    const router = useIonRouter();
    const { user } = useCurrentUser();
    const { t } = useTranslation();
    const { presentBloodworkActionSheet } = useBloodworkUploadActionSheet();

    const { data: summary, isLoading: isLoadingSummary } =
        useAiSummary("bloodwork");

    const {
        data: biomarkersWithLastRecord = [],
        isLoading: isLoadingBiomarkers
    } = useAllBiomarkersWithLastRecord({ categories: BLOOD_WORK_CATEGORIES });

    const isLoading = isLoadingBiomarkers || isLoadingSummary;

    const offLimitsBiomarkers = useMemo(() => {
        if (!user) return [];
        return biomarkersWithLastRecord.filter(
            (biomarker) =>
                biomarker.lastRecord &&
                isOffLimits(
                    biomarker.lastRecord,
                    biomarker,
                    user.gender,
                    getUserAge(user.birthDate ?? "")
                )
        ) as BiomarkerWithLastRecord[];
    }, [biomarkersWithLastRecord, user]);

    const allBiomarkersWithRecord = useMemo(() => {
        return biomarkersWithLastRecord.filter(
            (b) => b.lastRecord !== null
        ) as BiomarkerWithLastRecord[];
    }, [biomarkersWithLastRecord]);

    const counts = useMemo(() => {
        if (!user || allBiomarkersWithRecord.length === 0) {
            return { inRange: 0, borderline: 0, outOfRange: 0 };
        }
        return getBloodCounts(allBiomarkersWithRecord, user);
    }, [allBiomarkersWithRecord, user]);

    const summaryStatus = useMemo(() => {
        if (!user || isLoading) {
            return {
                status: "missing-records" as const,
                missingRecordsCount: 3,
                latestRecordCreatedAt: 0,
                nextSummaryRunAt: null
            };
        }
        return getAiSummaryStatus({
            model: summary,
            records: biomarkersWithLastRecord
                .map((b) => b.lastRecord)
                .filter((r) => r !== null) as Array<{ createdAt: string }>,
            summaryDayOfWeek: user?.weekStart
        });
    }, [summary, biomarkersWithLastRecord, user, isLoading]);

    useAiSummaryRefresh({
        type: "bloodwork",
        enabled: !isLoading && summaryStatus.status === "outdated",
        timestamp: summaryStatus.latestRecordCreatedAt
    });

    const handleItemClick = (biomarkerId: string) => {
        router.push(`/biomarker/${biomarkerId}`);
    };

    if (isLoading || !user) {
        return null;
    }

    if (allBiomarkersWithRecord.length === 0) {
        return (
            <div className="profile-blood-status">
                <MainCard className="profile-blood-status__card">
                    <div
                        className="profile-blood-status__empty-banner"
                        onClick={presentBloodworkActionSheet}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                presentBloodworkActionSheet();
                            }
                        }}
                    >
                        <div className="profile-blood-status__empty-content">
                            <p className="profile-blood-status__empty-title">
                                {t("profile.blood.noResultsYet")}
                            </p>
                            <p className="profile-blood-status__empty-subtitle">
                                {t("profile.blood.addFirstBiomarkers")}{" "}
                                <img
                                    src="/assets/icons/arrow-right.svg"
                                    alt=""
                                    className="profile-blood-status__arrow-icon"
                                    width={11}
                                    height={6}
                                    aria-hidden
                                />
                            </p>
                        </div>
                        <img
                            src="/assets/icons/lab-icon.svg"
                            alt=""
                            className="profile-blood-status__empty-icon"
                        />
                    </div>
                </MainCard>
            </div>
        );
    }

    const totalForChart =
        counts.inRange + counts.borderline + counts.outOfRange;
    const doughnutSegments = [
        { value: counts.inRange, color: "var(--green-secondary)" },
        { value: counts.borderline, color: "var(--orange)" },
        { value: counts.outOfRange, color: "var(--red)" }
    ].filter((s) => s.value > 0);

    return (
        <div className="profile-blood-status">
            <AiSummaryCard status={summaryStatus} type="bloodwork" />
            <MainCard className="profile-blood-status__card">
                <div className="profile-blood-status__overview">
                    <div className="profile-blood-status__legend">
                        <span className="profile-blood-status__overview-title">
                            {t("profile.blood.overview")}
                        </span>
                        <div className="profile-blood-status__legend-items">
                            <div className="legend-item">
                                <span className="legend-item__badge legend-item__badge--ok">
                                    {counts.inRange}
                                </span>
                                <span className="legend-item__label">
                                    {t("profile.blood.inRange")}
                                </span>
                            </div>
                            <div className="legend-item">
                                <span className="legend-item__badge legend-item__badge--warning">
                                    {counts.borderline}
                                </span>
                                <span className="legend-item__label">
                                    {t("profile.blood.borderline")}
                                </span>
                            </div>
                            <div className="legend-item">
                                <span className="legend-item__badge legend-item__badge--danger">
                                    {counts.outOfRange}
                                </span>
                                <span className="legend-item__label">
                                    {t("profile.blood.outOfRange")}
                                </span>
                            </div>
                        </div>
                    </div>
                    {totalForChart > 0 && (
                        <DoughnutChart
                            segments={doughnutSegments}
                            size={64}
                            strokeWidth={12}
                        />
                    )}
                </div>

                {offLimitsBiomarkers.length > 0 && (
                    <>
                        <div className="profile-blood-status__divider" />
                        {offLimitsBiomarkers.map((item) => (
                            <BloodRow
                                key={`${item.id}-${item.lastRecord.id}`}
                                biomarker={item}
                                record={item.lastRecord}
                                user={user}
                                onClick={handleItemClick}
                            />
                        ))}
                    </>
                )}
            </MainCard>
        </div>
    );
};
