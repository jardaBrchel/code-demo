import { useIonAlert, useIonRouter } from "@ionic/react";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { match } from "ts-pattern";
import { useUserFlag } from "../../features/users-flags/users-flags-db-hooks";
import { upsertUserFlag } from "../../features/users-flags/users-flags-db-queries";
import {
    userFlagIdEnum,
    userFlagPayloadTypeEnum
} from "../../features/users-flags/users-flags-db-schemas";
import { getPickedFile, popPickedFile } from "../../store/store";
import { useUploadFileParser } from "./hooks/useUploadFileParser";
import "./Upload.scss";
import { UploadForm } from "./UploadForm";
import { UploadLoading } from "./UploadLoading";

type UploadSectionProps = {
    fileId: string | null;
    inOnboarding?: boolean;
    onSaved?: () => void;
    onError?: () => void;
};

type UploadStage =
    | { name: "LOADING" }
    | { name: "PASSWORD_REQUESTED"; callback: (password: string) => void }
    | { name: "PASSWORD_SUBMITTED" }
    | { name: "PASSWORD_REJECTED" }
    | { name: "SUCCESS" }
    | { name: "ERROR" };

export const UploadSection: React.FC<UploadSectionProps> = ({
    fileId,
    inOnboarding = false,
    onSaved,
    onError
}) => {
    const router = useIonRouter();
    const { t } = useTranslation();
    const [showForm, setShowForm] = useState(false);
    const [showLoading, setShowLoading] = useState(true);
    const [presentAlert, dismissAlert] = useIonAlert();

    const currentStageNameRef = useRef<UploadStage["name"]>();

    const biomarkerParserUsageFlag = useUserFlag(
        userFlagIdEnum.Enum.biomarker_parser_usage_count
    );
    const biomarkerParserUsageCount = biomarkerParserUsageFlag?.payload.value
        ? Number(biomarkerParserUsageFlag?.payload.value)
        : 0;

    const showPasswordRequestAlert = (callback: (password: string) => void) =>
        presentAlert({
            header: t("uploadPage.filePasswordRequest.header"),
            message: t("uploadPage.filePasswordRequest.message"),
            backdropDismiss: false,
            inputs: [
                {
                    type: "password",
                    placeholder: t("general.password"),
                    name: "password",
                    min: 1
                }
            ],
            buttons: [
                {
                    text: t("general.cancel"),
                    role: "cancel",
                    handler: () => {
                        router.goBack();
                    }
                },
                {
                    text: t("general.unlock"),
                    handler: (data) => {
                        if (data.password) {
                            callback(data.password || "");
                            showStage({ name: "PASSWORD_SUBMITTED" });
                        } else {
                            showStage({ name: "PASSWORD_REJECTED" });
                        }
                    }
                }
            ]
        });

    const showPasswordRejectAlert = () =>
        presentAlert({
            header: t("uploadPage.filePasswordReject.header"),
            buttons: [t("general.ok")],
            onDidDismiss: () => {
                router.goBack();
            }
        });

    const showErrorAlert = async () =>
        presentAlert({
            header: t("general.we-are-sorry"),
            message: t("uploadPage.parserError"),
            buttons: [t("general.ok")],
            cssClass: "aac-alert",
            onDidDismiss: () => {
                if (inOnboarding) {
                    setShowLoading(false);
                    setShowForm(false);
                    onError?.();
                    return;
                }
                router.goBack();
            }
        });

    const showStage = async (nextStage: UploadStage) => {
        if (currentStageNameRef.current === nextStage.name) {
            return;
        }

        currentStageNameRef.current = nextStage.name;

        await dismissAlert();

        switch (nextStage.name) {
            case "LOADING":
            case "PASSWORD_SUBMITTED":
                setShowLoading(true);
                setShowForm(false);
                break;
            case "PASSWORD_REQUESTED":
                setShowLoading(false);
                await showPasswordRequestAlert(nextStage.callback);
                break;
            case "PASSWORD_REJECTED":
                setShowLoading(false);
                await showPasswordRejectAlert();
                break;
            case "ERROR":
                await showErrorAlert();
                break;
            case "SUCCESS":
                setShowForm(true);
                upsertUserFlag({
                    id: userFlagIdEnum.Enum.biomarker_parser_usage_count,
                    payload: {
                        type: userFlagPayloadTypeEnum.Enum.number,
                        value: biomarkerParserUsageCount + 1
                    }
                });
                break;
        }
    };

    const {
        date: parsedDate,
        records: parsedRecords,
        parse
    } = useUploadFileParser({
        readerOptions: {
            onPasswordRequest: (callback) => {
                showStage({ name: "PASSWORD_REQUESTED", callback });
            },
            onPasswordReject: () => {
                showStage({ name: "PASSWORD_REJECTED" });
            }
        },
        onLoading: () => {
            showStage({ name: "LOADING" });
        },
        onSuccess: () => {
            showStage({ name: "SUCCESS" });
            fileId && popPickedFile(fileId);
        },
        onError: () => {
            showStage({ name: "ERROR" });
            fileId && popPickedFile(fileId);
        }
    });

    const parseRef = useRef(parse);
    parseRef.current = parse;

    const showStageRef = useRef(showStage);
    showStageRef.current = showStage;

    useEffect(() => {
        const pickedFile = fileId ? getPickedFile(fileId) : null;

        if (pickedFile) {
            parseRef.current(pickedFile);
        } else {
            showStageRef.current({ name: "ERROR" });
        }
    }, [fileId]);

    return (
        <section className="upload-result-section">
            {match({
                showForm,
                showLoading
            })
                .with({ showForm: true }, () => (
                    <UploadForm
                        initialValues={{
                            date: (parsedDate || new Date())
                                .toISOString()
                                .split("T")[0],
                            records: parsedRecords
                        }}
                        onSuccess={onSaved}
                        inOnboarding={inOnboarding}
                    />
                ))
                .with({ showLoading: true }, () => <UploadLoading />)
                .otherwise(() => null)}
        </section>
    );
};
