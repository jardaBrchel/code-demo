import { IonContent, IonModal, useIonRouter } from "@ionic/react";
import { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { BaseModalProps } from "../../../../components/Modals/modals.type";
import "./InterventionsInstructionsModal.scss";
import { useBiomarkersByIds } from "../../../biomarkers/biomarkers-db-hooks";
import {
    BLOOD_WORK_CATEGORIES,
    getBiomarkerName
} from "../../../biomarkers/biomarkers-utils";
import { useLocale } from "../../../../db/db-hooks";
import { InterventionIcon } from "../InterventionIcon/InterventionIcon";

type InterventionsInstructionsModalProps = BaseModalProps & {
    interventionName: string;
    interventionInstructions: ReactNode;
    relatedBiomarkers?: { interventionId: string; biomarkerId: string }[];
    interventionIcon?: string | null;
};

export const InterventionsInstructionsModal = ({
    interventionName,
    interventionInstructions,
    isOpen,
    onClosed,
    relatedBiomarkers,
    interventionIcon,
    presentingElement
}: InterventionsInstructionsModalProps) => {
    const { t } = useTranslation();
    const router = useIonRouter();
    const { locale } = useLocale();

    const goToBiomarkerPage = (biomarkerId: string) => {
        router.push(`/biomarker/${biomarkerId}`);
        onClosed();
    };

    const relatedBiomarkersList =
        relatedBiomarkers?.map((rb) => rb.biomarkerId) || [];

    const { data: biomarkers } = useBiomarkersByIds(relatedBiomarkersList);

    const BiomarkerIcon = ({ category }: { category: string }) => {
        if (BLOOD_WORK_CATEGORIES.includes(category)) {
            return (
                <img
                    src="/assets/icons/records/record_type_bloodwork.svg"
                    alt="Blood Work"
                />
            );
        }

        return (
            <img
                src="/assets/icons/records/record_type_body_metrics.svg"
                alt="Body Metrics"
            />
        );
    };

    return (
        <IonModal
            isOpen={isOpen}
            canDismiss={true}
            presentingElement={presentingElement ?? undefined}
            className="interventions-instructions-modal"
            onDidDismiss={onClosed}
        >
            <IonContent className="ion-padding">
                <div className="header">
                    <InterventionIcon icon={interventionIcon || ""} />
                    <h1 className="headline-1">{interventionName}</h1>
                    <img
                        src="/assets/icons/modals/close_white.svg"
                        alt=""
                        className="close-btn"
                        onClick={() => onClosed()}
                    />
                </div>

                <div className="content">
                    <h2 className="headline-2">
                        {t("interventionDetail.instructions")}
                    </h2>
                    <div className="instructions-content">
                        {interventionInstructions}
                    </div>

                    {!!biomarkers?.length && (
                        <div className="related-biomarkers">
                            <h2 className="headline-2">
                                {t("interventionDetail.relatedBiomarkers")}
                            </h2>

                            {biomarkers.map((biomarker) => (
                                <button
                                    className="button grey"
                                    onClick={() =>
                                        goToBiomarkerPage(biomarker.id)
                                    }
                                    key={biomarker.id}
                                >
                                    <span>
                                        <BiomarkerIcon
                                            category={biomarker.category}
                                        />{" "}
                                        {getBiomarkerName(biomarker, locale)}
                                    </span>
                                    <img
                                        src="/assets/icons/button/grey_right_arrow.svg"
                                        alt=""
                                    />
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </IonContent>
        </IonModal>
    );
};
