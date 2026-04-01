import { useCallback, useMemo, useState } from "react";
import { AacLoadingOverlay } from "../components/AacLoading/AacLoadingOverlay";

export const useAacLoading = () => {
    const [isOpen, setIsOpen] = useState(false);

    const present = useCallback(() => {
        setIsOpen(true);
    }, []);

    const dismiss = useCallback(() => {
        setIsOpen(false);
    }, []);

    const overlay = useMemo(() => {
        return <AacLoadingOverlay isOpen={isOpen} />;
    }, [isOpen]);

    return { present, dismiss, overlay, isOpen };
};
