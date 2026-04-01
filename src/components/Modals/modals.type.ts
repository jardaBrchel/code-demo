import { OnboardingUserData } from "../../pages/Auth/Onboarding/Onboarding.type";

export interface BaseModalProps {
    isOpen: boolean;
    onClosed: () => void;
    presentingElement?: HTMLElement | null;
}

export interface ModalWithResultProps extends BaseModalProps {
    onClosed: (result?: string) => void;
}

export interface DismisableModalProps {
    dismiss: (
        data?:
            | { email: string; password: string }
            | string
            | null
            | undefined
            | number,
        role?: string
    ) => void;
}

export interface RegistrationModalProps extends DismisableModalProps {
    userData: Required<OnboardingUserData>;
}

export type Dismissible = { dismiss?: () => void };
