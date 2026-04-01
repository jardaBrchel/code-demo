import { IonButton, IonIcon } from "@ionic/react";
import { chevronForward } from "ionicons/icons";
import { ComponentProps } from "react";

type ChevronButtonProps = ComponentProps<typeof IonButton> & {
    label: string;
};
export const ChevronButton = ({
    label,
    onClick,
    ...otherProps
}: ChevronButtonProps) => (
    <IonButton
        {...otherProps}
        className="button button-chevron"
        onClick={onClick}
        expand="block"
    >
        <div className="content">
            <span>{label}</span>
            <IonIcon
                className="icon"
                slot="end"
                ios={chevronForward}
                md={chevronForward}
            ></IonIcon>
        </div>
    </IonButton>
);
