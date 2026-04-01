import { fireEvent, render } from "@testing-library/react";
import { useIonActionSheet } from "@ionic/react";
import { useAvatarActions } from "../../hooks/useAvatarActions";
import { AvatarRow } from "./AvatarRow";

vi.mock("react-i18next", () => ({
    useTranslation: () => ({
        t: (key: string) => key
    })
}));

vi.mock("@capacitor/core", () => ({
    Capacitor: {
        isNativePlatform: () => false
    }
}));

vi.mock("@ionic/react", async () => {
    const actual =
        await vi.importActual<typeof import("@ionic/react")>("@ionic/react");

    return {
        ...actual,
        useIonActionSheet: vi.fn()
    };
});

vi.mock("../../hooks/useAvatarActions", () => ({
    useAvatarActions: vi.fn(() => ({
        handlePick: vi.fn(),
        handleRemove: vi.fn(),
        handleGenerate: vi.fn(),
        handleGenerateAnother: vi.fn(),
        handleGeneratedAvatarClose: vi.fn(),
        handleGeneratedAvatarConfirm: vi.fn(),
        handleCropConfirm: vi.fn(),
        handleFileChange: vi.fn(),
        closeCropModal: vi.fn(),
        inputRef: { current: null },
        imageToCropUrl: null,
        isCropModalOpen: false,
        generatedAvatarPreviewUrl: null,
        isGeneratedAvatarModalOpen: false,
        isUploading: false,
        error: null
    }))
}));

vi.mock("../GeneratedAvatarModal/GeneratedAvatarModal", () => ({
    GeneratedAvatarModal: ({
        isOpen,
        avatarUrl,
        onClose,
        onConfirm,
        onGenerateAnother
    }: {
        isOpen: boolean;
        avatarUrl: string | null;
        onClose: () => void;
        onConfirm: () => void;
        onGenerateAnother: () => void;
    }) =>
        isOpen ? (
            <div data-testid="generated-avatar-modal">
                <span>{avatarUrl}</span>
                <button onClick={onConfirm}>
                    settingsPage.useGeneratedAvatar
                </button>
                <button onClick={onGenerateAnother}>
                    settingsPage.generateAnotherAvatar
                </button>
                <button onClick={onClose}>generated-avatar-close</button>
            </div>
        ) : null
}));

describe("AvatarRow", () => {
    const presentActionSheet = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
        vi.mocked(useIonActionSheet).mockReturnValue([
            presentActionSheet,
            vi.fn()
        ]);
    });

    it("offers upload and generate actions when the user has no avatar", () => {
        const { container } = render(
            <AvatarRow userId="user-1" userName="John Doe" avatarUrl={null} />
        );

        fireEvent.click(container.querySelector(".avatar-row") as Element);

        expect(presentActionSheet).toHaveBeenCalledWith(
            expect.objectContaining({
                buttons: expect.arrayContaining([
                    expect.objectContaining({
                        text: "settingsPage.uploadAvatar"
                    }),
                    expect.objectContaining({
                        text: "settingsPage.generateAvatar"
                    }),
                    expect.objectContaining({
                        text: "general.cancel"
                    })
                ])
            })
        );
    });

    it("keeps remove action available when the user already has an avatar", () => {
        const { container } = render(
            <AvatarRow
                userId="user-1"
                userName="John Doe"
                avatarUrl="https://example.com/avatar.png"
            />
        );

        fireEvent.click(container.querySelector(".avatar-row") as Element);

        expect(presentActionSheet).toHaveBeenCalledWith(
            expect.objectContaining({
                buttons: expect.arrayContaining([
                    expect.objectContaining({
                        text: "settingsPage.generateAvatar"
                    }),
                    expect.objectContaining({
                        text: "settingsPage.removeAvatar",
                        role: "destructive"
                    })
                ])
            })
        );
    });

    it("renders generated avatar preview modal with confirm, regenerate, and close controls", () => {
        vi.mocked(useAvatarActions).mockReturnValue({
            handlePick: vi.fn(),
            handleRemove: vi.fn(),
            handleGenerate: vi.fn(),
            handleGenerateAnother: vi.fn(),
            handleGeneratedAvatarClose: vi.fn(),
            handleGeneratedAvatarConfirm: vi.fn(),
            handleCropConfirm: vi.fn(),
            handleFileChange: vi.fn(),
            closeCropModal: vi.fn(),
            inputRef: { current: null },
            imageToCropUrl: null,
            isCropModalOpen: false,
            generatedAvatarPreviewUrl:
                "https://api.dicebear.com/9.x/avataaars/svg?seed=user-1",
            isGeneratedAvatarModalOpen: true,
            isUploading: false,
            error: null
        });

        const { getByText, getByTestId } = render(
            <AvatarRow userId="user-1" userName="John Doe" avatarUrl={null} />
        );

        expect(getByTestId("generated-avatar-modal")).toBeTruthy();
        expect(getByText("settingsPage.useGeneratedAvatar")).toBeTruthy();
        expect(getByText("settingsPage.generateAnotherAvatar")).toBeTruthy();
        expect(getByText("generated-avatar-close")).toBeTruthy();
    });
});
