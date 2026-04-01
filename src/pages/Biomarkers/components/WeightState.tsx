import { useTranslation } from "react-i18next";
import { Bmi } from "../../../components/Form/BMI/Bmi";
import { useCurrentUser } from "../../../features/users/users-db-hooks";

export const WeightState = ({
    value,
    unit
}: {
    value: number;
    unit: string;
}) => {
    const { t } = useTranslation();
    const { user } = useCurrentUser();

    return (
        <div className="biomarker-state-wrapper">
            <div className="biomarker-state">
                <p className="paragraph">
                    {t("biomarkersPage.biomarkerYourValue")}
                    <strong className="value">
                        {value}&nbsp;{unit ?? user?.weightUnits}
                    </strong>
                </p>
            </div>
            <Bmi
                height={user?.height}
                weight={value}
                weightUnits={user?.weightUnits}
            />
        </div>
    );
};
