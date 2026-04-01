import { createPortal } from "react-dom";
import { AacLogoLoader } from "./AacLogoLoader";
import "./AacLoadingOverlay.scss";

interface AacLoadingOverlayProps {
    isOpen: boolean;
}

export const AacLoadingOverlay = ({ isOpen }: AacLoadingOverlayProps) => {
    if (!isOpen || typeof document === "undefined") {
        return null;
    }

    return createPortal(
        <div
            className="aac-loading-overlay"
            role="status"
            aria-live="polite"
            aria-busy="true"
        >
            <div className="aac-loading-content">
                <AacLogoLoader />
            </div>
        </div>,
        document.body
    );
};
