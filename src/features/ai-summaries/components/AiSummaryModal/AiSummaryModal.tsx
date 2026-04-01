import {
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonModal,
    IonToolbar
} from "@ionic/react";
import React from "react";
import { useTranslation } from "react-i18next";
import ReactMarkdown from "react-markdown";
import { AiSummaryModel } from "../../ai-summaries-db-schemas";
import "./AiSummaryModal.scss";
import { WarningBanner } from "../../../../components/WarningBanner/WarningBanner";

type AiSummaryModalProps = {
    isOpen: boolean;
    onClose: () => void;
    summary: AiSummaryModel;
};

export const AiSummaryModal = ({
    isOpen,
    onClose,
    summary
}: AiSummaryModalProps) => {
    const { t } = useTranslation();

    const getTypeIcon = (type: string) => {
        switch (type) {
            case "body":
                return "/assets/icons/records/record_type_body_metrics.svg";
            case "bloodwork":
                return "/assets/icons/records/record_type_bloodwork.svg";
            case "activities":
                return "/assets/icons/records/record_type_interventions.svg";
            default:
                return "/assets/icons/records/record_type_body_metrics.svg";
        }
    };

    const getTypeHeading = (type: string) => {
        switch (type) {
            case "body":
                return t("aiSummary.bodyStatusReport");
            case "bloodwork":
                return t("aiSummary.bloodStatusReport");
            case "activities":
                return t("aiSummary.activitiesReport");
            default:
                return t("aiSummary.bodyStatusReport");
        }
    };

    return (
        <IonModal
            isOpen={isOpen}
            onDidDismiss={onClose}
            className="ai-summary-modal"
            data-test="ai-summary-modal"
        >
            <IonHeader>
                <IonToolbar className="ai-summary-modal-toolbar">
                    <IonButtons slot="end">
                        <IonButton
                            onClick={onClose}
                            data-test="ai-summary-close"
                        >
                            <img
                                src="/assets/icons/modals/close_cross.svg"
                                alt="Close AI summary"
                                className="close-btn"
                                onClick={onClose}
                                data-test="ai-summary-close-icon"
                            />
                        </IonButton>
                    </IonButtons>
                </IonToolbar>
            </IonHeader>
            <IonContent
                className="ai-summary-modal-content"
                data-test="ai-summary-modal-content"
            >
                <div className="ai-summary-modal-body">
                    <div className="modal-header">
                        <div className="type-icon-container">
                            <img
                                src={getTypeIcon(summary.type)}
                                alt={`${summary.type} icon`}
                                className="type-icon"
                                data-test="ai-summary-type-icon"
                            />
                        </div>
                        <h1
                            className="modal-type-heading"
                            data-test="ai-summary-heading"
                        >
                            {getTypeHeading(summary.type)}
                        </h1>
                    </div>
                    <div className="modal-content">
                        <WarningBanner
                            message={t("aiSummary.disclaimer")}
                            size="small"
                            showIcon={false}
                        />
                        <div className="modal-perex">
                            <div data-test="ai-summary-perex">
                                <ReactMarkdown>{summary.perex}</ReactMarkdown>
                            </div>
                        </div>
                        <div className="modal-content">
                            <div data-test="ai-summary-content-body">
                                <ReactMarkdown>{summary.content}</ReactMarkdown>
                            </div>
                        </div>
                    </div>
                </div>
            </IonContent>
        </IonModal>
    );
};
