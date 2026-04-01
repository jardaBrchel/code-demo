import { IonContent, IonModal, useIonRouter } from "@ionic/react";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
    useAllBiomarkerRecords,
    useAllBiomarkers
} from "../../features/biomarkers/biomarkers-db-hooks";
import { BiomarkerId } from "../../features/biomarkers/biomarkers-types";
import {
    getBiomarkerName,
    groupBiomarkerRecordsByBiomarkerId
} from "../../features/biomarkers/biomarkers-utils";
import { useLocale } from "../../db/db-hooks";
import { useCurrentUser } from "../../features/users/users-db-hooks";
import { BaseModalProps } from "./modals.type";
import "./BiologicalAgeModal.scss";

const BioAgeItem = ({
    onClick,
    name,
    has,
    dataTest
}: {
    onClick: () => void;
    name: string;
    has: boolean;
    dataTest?: string;
}) => {
    return (
        <div className="bio-age-item" onClick={onClick} data-test={dataTest}>
            <span>{name}</span>

            {has ? (
                <img
                    src="/assets/icons/list/green_check_filled.svg"
                    alt=""
                    data-test={dataTest ? `${dataTest}-icon` : undefined}
                />
            ) : (
                <img
                    src="/assets/imgs/biomarkers/add_new_icon.svg"
                    alt=""
                    data-test={dataTest ? `${dataTest}-icon` : undefined}
                />
            )}
        </div>
    );
};

export function BiologicalAgeModal({
    isOpen,
    onClosed,
    presentingElement
}: BaseModalProps) {
    const { user } = useCurrentUser();
    const { data: biomarkers = [] } = useAllBiomarkers();
    const { data: records } = useAllBiomarkerRecords();

    const recordsByBiomarkerId = useMemo(
        () => groupBiomarkerRecordsByBiomarkerId(records || []),
        [records]
    );

    const { t } = useTranslation();
    const { locale } = useLocale();
    const router = useIonRouter();

    const has: Record<string, boolean> = useMemo(() => {
        return {
            [BiomarkerId.TotalCholesterol]:
                !!recordsByBiomarkerId[BiomarkerId.TotalCholesterol],
            [BiomarkerId.BloodPressure]:
                !!recordsByBiomarkerId[BiomarkerId.BloodPressure],
            [BiomarkerId.FastingGlucose]:
                !!recordsByBiomarkerId[BiomarkerId.FastingGlucose],
            [BiomarkerId.Vo2Max]: !!recordsByBiomarkerId[BiomarkerId.Vo2Max],
            [BiomarkerId.Weight]: !!recordsByBiomarkerId[BiomarkerId.Weight],
            [BiomarkerId.PulseRate]:
                !!recordsByBiomarkerId[BiomarkerId.PulseRate],
            // Check if user has age and is older than 10 years
            age:
                !!user?.birthDate &&
                new Date().getFullYear() -
                    new Date(user.birthDate).getFullYear() >
                    10
        };
    }, [recordsByBiomarkerId, user]);

    const cholesterol = biomarkers.find(
        (b) => b.id === BiomarkerId.TotalCholesterol
    );
    const bloodPressure = biomarkers.find(
        (b) => b.id === BiomarkerId.BloodPressure
    );
    const fastingGlucose = biomarkers.find(
        (b) => b.id === BiomarkerId.FastingGlucose
    );
    const weight = biomarkers.find((b) => b.id === BiomarkerId.Weight);
    const pulseRate = biomarkers.find((b) => b.id === BiomarkerId.PulseRate);

    const vo2max = biomarkers.find((b) => b.id === BiomarkerId.Vo2Max);

    const onAddBiomarker = (id: string) => {
        if (!has[id]) {
            onClosed();
            // Redirect to add biomarker record
            router.push(`/add/${id}`, "forward");
        }
    };

    return (
        <IonModal
            isOpen={isOpen}
            canDismiss={true}
            presentingElement={presentingElement ?? undefined}
            className="bio-age-modal"
            onDidDismiss={onClosed}
            data-test="biological-age-modal"
        >
            <IonContent
                className="ion-padding"
                data-test="biological-age-content"
            >
                <h1 className="headline-1" data-test="bio-age-title">
                    {t("homePage.bioAgeTitle")}
                </h1>
                <img
                    src="/assets/icons/modals/close_white.svg"
                    alt=""
                    className="close-btn"
                    onClick={() => onClosed()}
                    data-test="bio-age-close"
                />

                <p className="paragraph" data-test="bio-age-have-biomarkers">
                    {t("homePage.haveTheseBiomarkers")}:
                </p>

                {cholesterol ? (
                    <BioAgeItem
                        onClick={() =>
                            onAddBiomarker(BiomarkerId.TotalCholesterol)
                        }
                        name={getBiomarkerName(cholesterol, locale)}
                        has={has[BiomarkerId.TotalCholesterol]}
                        dataTest={`bio-age-item-${BiomarkerId.TotalCholesterol}`}
                    />
                ) : null}
                {bloodPressure ? (
                    <BioAgeItem
                        onClick={() =>
                            onAddBiomarker(BiomarkerId.BloodPressure)
                        }
                        name={getBiomarkerName(bloodPressure, locale)}
                        has={has[BiomarkerId.BloodPressure]}
                        dataTest={`bio-age-item-${BiomarkerId.BloodPressure}`}
                    />
                ) : null}
                {fastingGlucose ? (
                    <BioAgeItem
                        onClick={() =>
                            onAddBiomarker(BiomarkerId.FastingGlucose)
                        }
                        name={getBiomarkerName(fastingGlucose, locale)}
                        has={has[BiomarkerId.FastingGlucose]}
                        dataTest={`bio-age-item-${BiomarkerId.FastingGlucose}`}
                    />
                ) : null}
                {weight ? (
                    <BioAgeItem
                        onClick={() => onAddBiomarker(BiomarkerId.Weight)}
                        name={getBiomarkerName(weight, locale)}
                        has={has[BiomarkerId.Weight]}
                        dataTest={`bio-age-item-${BiomarkerId.Weight}`}
                    />
                ) : null}
                <p className="paragraph">{t("homePage.optionalBiomarkers")}:</p>
                {pulseRate ? (
                    <BioAgeItem
                        onClick={() => onAddBiomarker(BiomarkerId.PulseRate)}
                        name={getBiomarkerName(pulseRate, locale)}
                        has={has[BiomarkerId.PulseRate]}
                        dataTest={`bio-age-item-${BiomarkerId.PulseRate}`}
                    />
                ) : null}
                {vo2max ? (
                    <BioAgeItem
                        onClick={() => onAddBiomarker(BiomarkerId.Vo2Max)}
                        name={getBiomarkerName(vo2max, locale)}
                        has={has[BiomarkerId.Vo2Max]}
                        dataTest={`bio-age-item-${BiomarkerId.Vo2Max}`}
                    />
                ) : null}
            </IonContent>
        </IonModal>
    );
}
