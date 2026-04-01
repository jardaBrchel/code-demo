import { useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useBiomarkerWithAllRecords } from "../../../features/biomarkers/biomarkers-hooks";
import {
    getBiomarkerName,
    getVO2MaxLimitMin
} from "../../../features/biomarkers/biomarkers-utils";
import { useLocale } from "../../../db/db-hooks";
import { useCurrentUser } from "../../../features/users/users-db-hooks";
import { BiomarkerId } from "../../../features/biomarkers/biomarkers-types";
import { formatBiomarkerRecordValue } from "../../../features/biomarkers/biomarkers-utils";
import { createdAtSorterDesc } from "../../../utils/date";
import { genderSchema } from "../../../db/db-schemas";
import { getUserAge } from "../../../features/users/users-utils";
import {
    StatusTag,
    StatusTagType
} from "../../../features/common/components/StatusTag/StatusTag";

export const Vo2MaxState = () => {
    const { t } = useTranslation();
    const { locale } = useLocale();

    const { user } = useCurrentUser();
    const { data: biomarker } = useBiomarkerWithAllRecords({
        biomarkerId: BiomarkerId.Vo2Max
    });

    const getIndicatorValue = useCallback(
        (
            gender: string,
            age: number
        ): {
            indicator: string;
            indicatorClass: StatusTagType;
        } => {
            const lastOne = biomarker?.records
                .filter((record) => record.biomarkerId === biomarker.id)
                .sort(createdAtSorterDesc)[0];
            const value = lastOne?.value as number;

            if (gender === "male") {
                if (age < 30) {
                    if (value < 36.3) {
                        return {
                            indicator: t("biomarkersPage.vo2maxState.poor"),
                            indicatorClass: "low"
                        };
                    }
                    if (value < 42) {
                        return {
                            indicator: t("biomarkersPage.vo2maxState.fair"),
                            indicatorClass: "borderline-low"
                        };
                    }
                    if (value < 48) {
                        return {
                            indicator: t("biomarkersPage.vo2maxState.good"),
                            indicatorClass: "normal"
                        };
                    }
                    if (value < 55) {
                        return {
                            indicator: t(
                                "biomarkersPage.vo2maxState.excellent"
                            ),
                            indicatorClass: "normal"
                        };
                    }
                    return {
                        indicator: t("biomarkersPage.vo2maxState.superior"),
                        indicatorClass: "normal"
                    };
                } else if (age < 40) {
                    if (value < 35.3) {
                        return {
                            indicator: t("biomarkersPage.vo2maxState.poor"),
                            indicatorClass: "low"
                        };
                    }
                    if (value < 39.2) {
                        return {
                            indicator: t("biomarkersPage.vo2maxState.fair"),
                            indicatorClass: "borderline-low"
                        };
                    }
                    if (value < 45.5) {
                        return {
                            indicator: t("biomarkersPage.vo2maxState.good"),
                            indicatorClass: "normal"
                        };
                    }
                    if (value < 52.5) {
                        return {
                            indicator: t(
                                "biomarkersPage.vo2maxState.excellent"
                            ),
                            indicatorClass: "normal"
                        };
                    }
                    return {
                        indicator: t("biomarkersPage.vo2maxState.superior"),
                        indicatorClass: "normal"
                    };
                } else if (age < 50) {
                    if (value < 34.7) {
                        return {
                            indicator: t("biomarkersPage.vo2maxState.poor"),
                            indicatorClass: "low"
                        };
                    }
                    if (value < 38.5) {
                        return {
                            indicator: t("biomarkersPage.vo2maxState.fair"),
                            indicatorClass: "borderline-low"
                        };
                    }
                    if (value < 43.8) {
                        return {
                            indicator: t("biomarkersPage.vo2maxState.good"),
                            indicatorClass: "normal"
                        };
                    }
                    if (value < 51.5) {
                        return {
                            indicator: t(
                                "biomarkersPage.vo2maxState.excellent"
                            ),
                            indicatorClass: "normal"
                        };
                    }
                    return {
                        indicator: t("biomarkersPage.vo2maxState.superior"),
                        indicatorClass: "normal"
                    };
                } else if (age < 60) {
                    if (value < 29) {
                        return {
                            indicator: t("biomarkersPage.vo2maxState.poor"),
                            indicatorClass: "low"
                        };
                    }
                    if (value < 35) {
                        return {
                            indicator: t("biomarkersPage.vo2maxState.fair"),
                            indicatorClass: "borderline-low"
                        };
                    }
                    if (value < 39.9) {
                        return {
                            indicator: t("biomarkersPage.vo2maxState.good"),
                            indicatorClass: "normal"
                        };
                    }
                    if (value < 49) {
                        return {
                            indicator: t(
                                "biomarkersPage.vo2maxState.excellent"
                            ),
                            indicatorClass: "normal"
                        };
                    }
                    return {
                        indicator: t("biomarkersPage.vo2maxState.superior"),
                        indicatorClass: "normal"
                    };
                } else {
                    if (value < 24.8) {
                        return {
                            indicator: t("biomarkersPage.vo2maxState.poor"),
                            indicatorClass: "low"
                        };
                    }
                    if (value < 30) {
                        return {
                            indicator: t("biomarkersPage.vo2maxState.fair"),
                            indicatorClass: "borderline-low"
                        };
                    }
                    if (value < 36) {
                        return {
                            indicator: t("biomarkersPage.vo2maxState.good"),
                            indicatorClass: "normal"
                        };
                    }
                    if (value < 46) {
                        return {
                            indicator: t(
                                "biomarkersPage.vo2maxState.excellent"
                            ),
                            indicatorClass: "normal"
                        };
                    }
                    return {
                        indicator: t("biomarkersPage.vo2maxState.superior"),
                        indicatorClass: "normal"
                    };
                }
            } else if (gender === "female") {
                if (age < 30) {
                    if (value < 28.1) {
                        return {
                            indicator: t("biomarkersPage.vo2maxState.poor"),
                            indicatorClass: "low"
                        };
                    }
                    if (value < 35) {
                        return {
                            indicator: t("biomarkersPage.vo2maxState.fair"),
                            indicatorClass: "borderline-low"
                        };
                    }
                    if (value < 40.3) {
                        return {
                            indicator: t("biomarkersPage.vo2maxState.good"),
                            indicatorClass: "normal"
                        };
                    }
                    if (value < 50) {
                        return {
                            indicator: t(
                                "biomarkersPage.vo2maxState.excellent"
                            ),
                            indicatorClass: "normal"
                        };
                    }
                    return {
                        indicator: t("biomarkersPage.vo2maxState.superior"),
                        indicatorClass: "normal"
                    };
                } else if (age < 40) {
                    if (value < 27.1) {
                        return {
                            indicator: t("biomarkersPage.vo2maxState.poor"),
                            indicatorClass: "low"
                        };
                    }
                    if (value < 32.9) {
                        return {
                            indicator: t("biomarkersPage.vo2maxState.fair"),
                            indicatorClass: "borderline-low"
                        };
                    }
                    if (value < 38.2) {
                        return {
                            indicator: t("biomarkersPage.vo2maxState.good"),
                            indicatorClass: "normal"
                        };
                    }
                    if (value < 48) {
                        return {
                            indicator: t(
                                "biomarkersPage.vo2maxState.excellent"
                            ),
                            indicatorClass: "normal"
                        };
                    }
                    return {
                        indicator: t("biomarkersPage.vo2maxState.superior"),
                        indicatorClass: "normal"
                    };
                } else if (age < 50) {
                    if (value < 26) {
                        return {
                            indicator: t("biomarkersPage.vo2maxState.poor"),
                            indicatorClass: "low"
                        };
                    }
                    if (value < 31.5) {
                        return {
                            indicator: t("biomarkersPage.vo2maxState.fair"),
                            indicatorClass: "borderline-low"
                        };
                    }
                    if (value < 36.4) {
                        return {
                            indicator: t("biomarkersPage.vo2maxState.good"),
                            indicatorClass: "normal"
                        };
                    }
                    if (value < 46.6) {
                        return {
                            indicator: t(
                                "biomarkersPage.vo2maxState.excellent"
                            ),
                            indicatorClass: "normal"
                        };
                    }
                    return {
                        indicator: t("biomarkersPage.vo2maxState.superior"),
                        indicatorClass: "normal"
                    };
                } else if (age < 60) {
                    if (value < 24.6) {
                        return {
                            indicator: t("biomarkersPage.vo2maxState.poor"),
                            indicatorClass: "low"
                        };
                    }
                    if (value < 28.4) {
                        return {
                            indicator: t("biomarkersPage.vo2maxState.fair"),
                            indicatorClass: "borderline-low"
                        };
                    }
                    if (value < 35) {
                        return {
                            indicator: t("biomarkersPage.vo2maxState.good"),
                            indicatorClass: "normal"
                        };
                    }
                    if (value < 45.5) {
                        return {
                            indicator: t(
                                "biomarkersPage.vo2maxState.excellent"
                            ),
                            indicatorClass: "normal"
                        };
                    }
                    return {
                        indicator: t("biomarkersPage.vo2maxState.superior"),
                        indicatorClass: "normal"
                    };
                } else {
                    if (value < 21.1) {
                        return {
                            indicator: t("biomarkersPage.vo2maxState.poor"),
                            indicatorClass: "low"
                        };
                    }
                    if (value < 24.5) {
                        return {
                            indicator: t("biomarkersPage.vo2maxState.fair"),
                            indicatorClass: "borderline-low"
                        };
                    }
                    if (value < 29.8) {
                        return {
                            indicator: t("biomarkersPage.vo2maxState.good"),
                            indicatorClass: "normal"
                        };
                    }
                    if (value < 48.9) {
                        return {
                            indicator: t(
                                "biomarkersPage.vo2maxState.excellent"
                            ),
                            indicatorClass: "normal"
                        };
                    }
                    return {
                        indicator: t("biomarkersPage.vo2maxState.superior"),
                        indicatorClass: "normal"
                    };
                }
            }

            return { indicator: "Unknown", indicatorClass: "unknown" };
        },
        [biomarker, t]
    );

    const stateInfo = useMemo(() => {
        const lastOne = biomarker?.records
            .filter((record) => record.biomarkerId === biomarker.id)
            .sort(createdAtSorterDesc)[0];

        if (!lastOne || !user?.gender || !user?.birthDate) {
            return;
        }
        const gender =
            user.gender === genderSchema.Enum.other
                ? genderSchema.Enum.male
                : user.gender;
        const age = getUserAge(user.birthDate);

        const min = getVO2MaxLimitMin(gender, age);

        if (!min) {
            return;
        }

        const { indicator, indicatorClass } = getIndicatorValue(gender, age);

        return {
            record: lastOne,
            min,
            indicator,
            indicatorClass
        };
    }, [user, biomarker, getIndicatorValue]);

    if (!biomarker || !stateInfo) {
        return null;
    }

    return (
        <div className="biomarker-state">
            <section className="header">
                <h2>{t("biomarkersPage.stateTitle")}</h2>
                <StatusTag
                    type={stateInfo.indicatorClass}
                    text={stateInfo.indicator}
                />
            </section>
            <p className="paragraph">
                {t("biomarkersPage.vo2maxRange", {
                    biomarkerName: getBiomarkerName(biomarker, locale),
                    min: stateInfo?.min,
                    unit: stateInfo?.record.unitId
                })}
            </p>
            <p className="paragraph">
                {t("biomarkersPage.biomarkerYourValue")}
                <strong className="value">
                    {stateInfo?.record
                        ? formatBiomarkerRecordValue(stateInfo.record)
                        : "?"}

                    {stateInfo?.record.unitId}
                </strong>
            </p>
        </div>
    );
};
