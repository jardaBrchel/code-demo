import SafeSvg from "../../../../components/SafeSvg/SafeSvg";
import "./InterventionIcon.scss";

type InterventionIconProps = {
    icon: string;
};

export const InterventionIcon = ({ icon }: InterventionIconProps) => {
    return (
        <div className={`intervention-icon`}>
            <SafeSvg
                svgContent={icon}
                fallbackSrc={
                    "/assets/imgs/interventions/intervention_general_icon.svg"
                }
            />
        </div>
    );
};
