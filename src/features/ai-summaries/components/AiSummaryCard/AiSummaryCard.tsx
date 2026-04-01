import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { match, P } from "ts-pattern";
import { usePluralTranslation } from "../../../../utils/i18n/hooks/usePluralTranslation";
import { AiSummaryStatus } from "../../../status/status-utils";
import { useAiSummaryReadStatus } from "../../ai-summaries-db-hooks";
import { AiSummaryModel } from "../../ai-summaries-db-schemas";
import { AiSummaryModal } from "../AiSummaryModal/AiSummaryModal";
import "./AiSummaryCard.scss";

export type AiSummaryCardProps = {
    status: AiSummaryStatus;
    type: AiSummaryModel["type"];
};

const MS_IN_DAY = 1000 * 60 * 60 * 24;

export const AiSummaryCard = ({
    type,
    status: { missingRecordsCount, status, model, nextSummaryRunAt }
}: AiSummaryCardProps) => {
    const { t } = useTranslation();
    const { tPlural } = usePluralTranslation();

    const [isModalOpen, setIsModalOpen] = useState(false);
    const { isNew, markAsRead } = useAiSummaryReadStatus(type, model || null);

    const truncateText = (text: string, maxLength = 140) => {
        if (text.length <= maxLength) {
            return text;
        }
        return text.substring(0, maxLength).trim() + "...";
    };

    const emptyText = useMemo(() => {
        const getPluralTranslation = () => {
            if (type === "body") {
                return tPlural(
                    "aiSummary.noDataForSummary.plurals.body",
                    missingRecordsCount
                );
            }

            if (type === "activities") {
                return tPlural(
                    "aiSummary.noDataForSummary.plurals.activities",
                    missingRecordsCount
                );
            }

            return tPlural(
                "aiSummary.noDataForSummary.plurals.bloodwork",
                missingRecordsCount
            );
        };

        return t("aiSummary.noDataForSummary.general", {
            count: missingRecordsCount,
            plural: getPluralTranslation()
        });
    }, [type, missingRecordsCount, tPlural, t]);

    const daysUntilNextSummary = useMemo(() => {
        if (status !== "ok" || !nextSummaryRunAt) {
            return null;
        }

        const diffMs = nextSummaryRunAt - Date.now();

        if (diffMs <= 0) {
            return null;
        }

        return Math.max(1, Math.ceil(diffMs / MS_IN_DAY));
    }, [status, nextSummaryRunAt]);

    const nextRunBadgeLabel = useMemo(() => {
        if (!daysUntilNextSummary) {
            return null;
        }

        return t("aiSummary.nextIn", { count: daysUntilNextSummary });
    }, [daysUntilNextSummary, t]);

    const showNewLabel = Boolean(isNew && model && status === "ok");
    const showUnchangedLabel = !showNewLabel && status === "unchanged";
    const showNextRunBadge =
        !showNewLabel && !showUnchangedLabel && Boolean(nextRunBadgeLabel);

    return (
        <>
            <button
                onClick={() => {
                    setIsModalOpen(true);
                    markAsRead();
                }}
                className="ai-summary-card"
                data-test={`ai-summary-card-${type}`}
            >
                {showNewLabel && (
                    <div
                        className="new-badge"
                        data-test={`ai-summary-new-badge-${type}`}
                    >
                        {t("aiSummary.new")}
                    </div>
                )}
                {showNextRunBadge && (
                    <div
                        className="next-run-badge"
                        data-test={`ai-summary-next-badge-${type}`}
                    >
                        {nextRunBadgeLabel}
                    </div>
                )}
                {showUnchangedLabel && (
                    <div
                        className="unchanged-badge"
                        data-test={`ai-summary-unchanged-badge-${type}`}
                    >
                        {t("aiSummary.unchanged")}
                    </div>
                )}
                <div className="ai-summary-header">
                    <img
                        src="/assets/icons/sparkle-gradient.svg"
                        alt="AI generated"
                        className="sparkle-icon"
                    />
                    <span className="ai-summary-title">
                        {t("aiSummary.title")}
                    </span>
                </div>
                {match({ model, missingRecordsCount, status })
                    .with(
                        {
                            status: P.union("ok", "unchanged"),
                            model: P.not(P.nullish)
                        },
                        (input) => (
                            <p
                                className="ai-summary-perex"
                                data-test={`ai-summary-perex-${type}`}
                            >
                                {truncateText(input.model.perex)}{" "}
                                <span
                                    className="read-more-button"
                                    data-test={`ai-summary-read-more-${type}`}
                                >
                                    {t("aiSummary.readMore")}
                                    <img
                                        src="/assets/icons/buttons/small_white_arrow.svg"
                                        alt="arrow"
                                    />
                                </span>
                            </p>
                        )
                    )
                    .with({ status: "missing-records" }, () => (
                        <p
                            className="ai-summary-empty"
                            data-test={`ai-summary-empty-${type}`}
                        >
                            {emptyText}
                        </p>
                    ))
                    .otherwise(() => (
                        <p
                            className="ai-summary-stale"
                            data-test={`ai-summary-stale-${type}`}
                        >
                            <div
                                className="loading-spinner"
                                data-test={`ai-summary-loading-${type}`}
                            ></div>
                            <span>{t("aiSummary.stale")}</span>
                        </p>
                    ))}
            </button>

            {model && (
                <AiSummaryModal
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    summary={model}
                />
            )}
        </>
    );
};
