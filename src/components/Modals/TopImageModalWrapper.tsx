import { IonContent, IonModal } from "@ionic/react";

type TopImageModalWrapperProps = {
    isOpen: boolean;
    onClosed: () => void;
    presentingElement?: HTMLElement | null;
    children: React.ReactNode;
    title: string;
    imgSrc: string;
};

export function TopImageModalWrapper({
    children,
    isOpen,
    onClosed,
    presentingElement,
    title,
    imgSrc
}: TopImageModalWrapperProps) {
    return (
        <IonModal
            isOpen={isOpen}
            canDismiss={true}
            presentingElement={presentingElement ?? undefined}
            className="aac-modal top-image-modal"
            onDidDismiss={onClosed}
        >
            <IonContent className="ion-padding">
                <section className="top-image-wrapper">
                    <div
                        className="top-image"
                        style={{ backgroundImage: `url(${imgSrc})` }}
                    ></div>
                </section>

                <img
                    src="/assets/icons/modals/close_white.svg"
                    alt=""
                    className="close-btn"
                    onClick={() => onClosed()}
                />

                <h1 className="headline-3 top-header">{title}</h1>

                {children}
            </IonContent>
        </IonModal>
    );
}
