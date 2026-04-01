import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useLocale } from "../../../db/db-hooks";
import {
    BiomarkerRecordStatus,
    BiomarkerWithRecords
} from "../../../features/biomarkers/biomarkers-types";
import {
    formatBiomarkerRecord,
    formatBiomarkerRecordUnit,
    getBiomarkerAverageRecord,
    getBiomarkerLimits,
    getBiomarkerName,
    getBiomarkerRecordStatus,
    getLastBiomarkerRecord
} from "../../../features/biomarkers/biomarkers-utils";
import { TimePeriod } from "../../../features/common/common-types";
import {
    StatusTag,
    StatusTagType
} from "../../../features/common/components/StatusTag/StatusTag";
import { useCurrentUser } from "../../../features/users/users-db-hooks";
import { getUserAge } from "../../../features/users/users-utils";

type BiomarkerStateProps = {
    biomarker: BiomarkerWithRecords;
    timePeriod?: TimePeriod;
};

export const BiomarkerState = ({
    biomarker,
    timePeriod
}: BiomarkerStateProps) => {
    const { user } = useCurrentUser();
    const { locale } = useLocale();
    const { t } = useTranslation();

    const record = useMemo(() => {
        if (!timePeriod) {
            return getLastBiomarkerRecord(biomarker.records);
        }

        return getBiomarkerAverageRecord(biomarker.records, timePeriod);
    }, [biomarker.records, timePeriod]);

    const status = useMemo(() => {
        if (!user || !record) {
            return BiomarkerRecordStatus.Unknown;
        }

        return getBiomarkerRecordStatus({ biomarker, record, user });
    }, [record, biomarker, user]);

    const { min, max } = useMemo(() => {
        if (!user || !record) {
            return { min: undefined, max: undefined };
        }

        return getBiomarkerLimits({
            biomarker,
            unit: record.unitId,
            gender: user.gender,
            age: getUserAge(user.birthDate)
        });
    }, [biomarker, record, user]);

    if (!biomarker.limits && !biomarker.userLimits) {
        return null;
    }

    if (status === BiomarkerRecordStatus.Unknown) {
        return null;
    }

    const getValueLabel = (timePeriod?: TimePeriod) => {
        if (!timePeriod) {
            return t("biomarkersPage.biomarkerYourValue");
        }

        return t("biomarkersPage.biomarkerAverageValue", {
            timePeriod: `${timePeriod.count} ${t(
                `general.plurals.${timePeriod.type}`,
                {
                    count: timePeriod.count
                }
            )}`
        });
    };

    return (
        <div className="biomarker-state">
            <section className="header">
                <h2>{t("biomarkersPage.stateTitle")}</h2>
                <StatusTag type={status as StatusTagType} />
            </section>
            {min !== undefined && max !== undefined ? (
                <p className="paragraph">
                    {t("biomarkersPage.biomarkerRange", {
                        biomarkerName: getBiomarkerName(biomarker, locale),
                        min,
                        max,
                        unit: formatBiomarkerRecordUnit(record?.unitId ?? "")
                    })}
                </p>
            ) : null}
            <p className="paragraph">
                {getValueLabel(timePeriod)}
                <strong className="value">
                    {record ? formatBiomarkerRecord(record) : "?"}
                </strong>
            </p>
        </div>
    );
};
