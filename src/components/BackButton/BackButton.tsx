import React from "react";
import { useIonRouter } from "@ionic/react";

function BackButton({
    onClick,
    backRoute
}: {
    onClick?: () => void;
    backRoute?: string;
}) {
    const router = useIonRouter();

    const goBack = () => {
        router.goBack();
    };

    const onButtonClick = () => {
        if (onClick) {
            onClick();
            return;
        }
        if (backRoute) {
            router.push(backRoute, "back");
            return;
        }
        goBack();
    };

    return (
        <img
            src="/assets/icons/arrow_back.svg"
            alt=""
            onClick={onButtonClick}
        />
    );
}

export default BackButton;
