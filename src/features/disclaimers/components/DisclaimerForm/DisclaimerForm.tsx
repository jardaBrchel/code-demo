import { IonButton, IonCheckbox } from "@ionic/react";
import { useTranslation } from "react-i18next";
import "./DisclaimerForm.scss";
import { useState } from "react";

type DisclaimerBannerProps = {
    title: string;
    description: string;
    checkboxLabel: string;
    onAccept: () => void;
};

export const DisclaimerBanner = ({
    title,
    description,
    checkboxLabel,
    onAccept
}: DisclaimerBannerProps) => {
    const { t } = useTranslation();

    const [isAccepted, setIsAccepted] = useState(false);

    return (
        <div className="disclaimer-form">
            <div className="disclaimer-content">
                <h3 className="headline-2">{title}</h3>
                <div className="description">{description}</div>
            </div>
            <div className="disclaimer-footer">
                <IonCheckbox
                    className="checkbox"
                    labelPlacement="end"
                    checked={isAccepted}
                    onIonChange={() => setIsAccepted(!isAccepted)}
                >
                    {checkboxLabel}
                </IonCheckbox>
                <IonButton
                    className="primary"
                    expand="block"
                    disabled={!isAccepted}
                    onClick={() => isAccepted && onAccept()}
                    mode="ios"
                >
                    {t("general.submit")}
                </IonButton>
            </div>
        </div>
    );
};
