import { useIonModal, useIonRouter } from "@ionic/react";
import { PremiumFeatureModalPage } from "../components/Modals/PremiumFeatureModalPage";

export const usePremiumModal = () => {
    const router = useIonRouter();
    const [modalPresent, modalDismiss] = useIonModal(PremiumFeatureModalPage, {
        dismiss: (data: string, role: string) => {
            modalDismiss(data, role);
            if (role === "visit-premium") {
                router.push("/purchase-premium");
            }
        }
    });

    return [modalPresent, modalDismiss];
};
