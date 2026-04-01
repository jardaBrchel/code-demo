import { IonButton } from "@ionic/react";
import { useFileBrowser } from "../../../../hooks/useFileBrowser";
import { stashPickedFile } from "../../../../store/store";
import { useState } from "react";
import { UploadSection } from "../../../Upload/UploadSection";
import { useTranslation } from "react-i18next";

type BloodCheckSlideProps = {
    goToNextSlide: () => void;
};

function BloodCheckSlide({ goToNextSlide }: BloodCheckSlideProps) {
    const { pickFile } = useFileBrowser();
    const [fileId, setFileId] = useState<string | null>(null);
    const [bloodResultsSaved, setBloodResultsSaved] = useState(false);
    const { t } = useTranslation();

    const handleUploadFile = async () => {
        console.log("File uploaded");
        const file = await pickFile();

        if (!file) {
            return;
        }
        const fileId = stashPickedFile(file);
        setFileId(fileId);
    };

    const handleSaveFile = () => {
        setBloodResultsSaved(true);
    };

    return (
        <div className="blood-check-slide">
            {!fileId && (
                <>
                    <p className="paragraph">
                        {t("authPage.bloodCheck.uploadPrompt")}
                    </p>
                    <section className="upload-section">
                        <IonButton
                            data-test="upload-button"
                            className="button white"
                            type="submit"
                            onClick={handleUploadFile}
                        >
                            {t("authPage.bloodCheck.uploadButton")}
                        </IonButton>
                        <p className="paragraph secondary">
                            {t("authPage.bloodCheck.fileInstructions")}
                        </p>
                    </section>
                </>
            )}
            {fileId && !bloodResultsSaved && (
                <UploadSection
                    fileId={fileId}
                    inOnboarding={true}
                    onSaved={handleSaveFile}
                    onError={() => {
                        setFileId(null);
                        setBloodResultsSaved(false);
                    }}
                />
            )}
            {bloodResultsSaved && (
                <section className="upload-success">
                    <section className="top">
                        <img
                            src="/assets/icons/list/green_check.svg"
                            alt=""
                            data-test="upload-success-icon"
                        />
                        <p className="paragraph secondary">
                            {t("authPage.bloodCheck.successMessage")}
                        </p>
                    </section>

                    <section className="bottom">
                        <IonButton
                            className="button primary"
                            type="submit"
                            onClick={goToNextSlide}
                            data-test="next-button"
                        >
                            {t("general.next")}
                        </IonButton>
                    </section>
                </section>
            )}
        </div>
    );
}

export default BloodCheckSlide;
