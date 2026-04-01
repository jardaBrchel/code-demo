import { renderHook } from "@testing-library/react";
import { act } from "react";
import { forceSyncDb } from "../../../db/db-sync/db-sync";
import {
    deleteUserAvatar,
    uploadUserAvatar
} from "../../../services/firebase/firebase-client";
import { upsertUser } from "../users-db-queries";
import { useAvatarActions } from "./useAvatarActions";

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

vi.mock("@capawesome/capacitor-file-picker", () => ({
    FilePicker: {
        pickFiles: vi.fn()
    }
}));

vi.mock("../../../db/db-sync/db-sync", () => ({
    forceSyncDb: vi.fn()
}));

vi.mock("../../../services/firebase/firebase-client", () => ({
    uploadUserAvatar: vi.fn(),
    deleteUserAvatar: vi.fn()
}));

vi.mock("../users-db-queries", () => ({
    upsertUser: vi.fn()
}));

describe("useAvatarActions", () => {
    const forceSyncDbMock = vi.mocked(forceSyncDb);
    const deleteUserAvatarMock = vi.mocked(deleteUserAvatar);
    const uploadUserAvatarMock = vi.mocked(uploadUserAvatar);
    const upsertUserMock = vi.mocked(upsertUser);

    beforeEach(() => {
        vi.clearAllMocks();
        vi.spyOn(Date, "now").mockReturnValue(1_700_000_000_000);
        vi.spyOn(console, "error").mockImplementation(() => undefined);
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("opens generated avatar preview without persisting immediately", async () => {
        const { result } = renderHook(() =>
            useAvatarActions({
                userId: "user-1",
                avatarUrl: null
            })
        );

        await act(async () => {
            result.current.handleGenerate();
        });

        expect(result.current.isGeneratedAvatarModalOpen).toBe(true);
        expect(result.current.generatedAvatarPreviewUrl).toBe(
            "https://api.dicebear.com/9.x/avataaars/svg?seed=user-1-1700000000000"
        );
        expect(upsertUserMock).not.toHaveBeenCalled();
    });

    it("generates another preview while keeping the modal open", async () => {
        const { result } = renderHook(() =>
            useAvatarActions({
                userId: "user-1",
                avatarUrl: null
            })
        );

        await act(async () => {
            result.current.handleGenerate();
        });

        vi.spyOn(Date, "now").mockReturnValue(1_700_000_000_001);

        await act(async () => {
            result.current.handleGenerateAnother();
        });

        expect(result.current.isGeneratedAvatarModalOpen).toBe(true);
        expect(result.current.generatedAvatarPreviewUrl).toBe(
            "https://api.dicebear.com/9.x/avataaars/svg?seed=user-1-1700000000001"
        );
    });

    it("confirms generated avatar, persists it, syncs, and closes the modal", async () => {
        const onAvatarChange = vi.fn();
        upsertUserMock.mockResolvedValue("user-1");

        const { result } = renderHook(() =>
            useAvatarActions({
                userId: "user-1",
                avatarUrl: null,
                onAvatarChange
            })
        );

        await act(async () => {
            result.current.handleGenerate();
        });

        await act(async () => {
            await result.current.handleGeneratedAvatarConfirm();
        });

        const generatedUrl =
            "https://api.dicebear.com/9.x/avataaars/svg?seed=user-1-1700000000000";

        expect(upsertUserMock).toHaveBeenCalledWith({
            avatarUrl: generatedUrl
        });
        expect(onAvatarChange).toHaveBeenCalledWith(generatedUrl);
        expect(forceSyncDbMock).toHaveBeenCalledWith({
            taskKeys: ["syncCurrentUser"]
        });
        expect(result.current.isGeneratedAvatarModalOpen).toBe(false);
        expect(result.current.generatedAvatarPreviewUrl).toBeNull();
    });

    it("deletes the previous firebase avatar after confirming generated preview", async () => {
        const firebaseUrl =
            "https://firebasestorage.googleapis.com/v0/b/demo/o/user-avatars%2Fuser-1%2Fold.png?alt=media";

        upsertUserMock.mockResolvedValue("user-1");

        const { result } = renderHook(() =>
            useAvatarActions({
                userId: "user-1",
                avatarUrl: firebaseUrl
            })
        );

        await act(async () => {
            result.current.handleGenerate();
        });

        await act(async () => {
            await result.current.handleGeneratedAvatarConfirm();
        });

        expect(deleteUserAvatarMock).toHaveBeenCalledWith(firebaseUrl);
    });

    it("does not try to delete an external avatar when confirming a generated one", async () => {
        upsertUserMock.mockResolvedValue("user-1");

        const { result } = renderHook(() =>
            useAvatarActions({
                userId: "user-1",
                avatarUrl:
                    "https://api.dicebear.com/9.x/avataaars/svg?seed=old-seed"
            })
        );

        await act(async () => {
            result.current.handleGenerate();
        });

        await act(async () => {
            await result.current.handleGeneratedAvatarConfirm();
        });

        expect(deleteUserAvatarMock).not.toHaveBeenCalled();
    });

    it("closes generated avatar modal without saving changes", async () => {
        const { result } = renderHook(() =>
            useAvatarActions({
                userId: "user-1",
                avatarUrl: "https://example.com/original-avatar.png"
            })
        );

        await act(async () => {
            result.current.handleGenerate();
        });

        act(() => {
            result.current.handleGeneratedAvatarClose();
        });

        expect(result.current.isGeneratedAvatarModalOpen).toBe(false);
        expect(result.current.generatedAvatarPreviewUrl).toBeNull();
        expect(upsertUserMock).not.toHaveBeenCalled();
        expect(forceSyncDbMock).not.toHaveBeenCalled();
    });

    it("restores the previous avatar and keeps preview open when confirm fails", async () => {
        const onAvatarChange = vi.fn();

        upsertUserMock.mockRejectedValue(new Error("generation failed"));

        const { result } = renderHook(() =>
            useAvatarActions({
                userId: "user-1",
                avatarUrl: "https://example.com/original-avatar.png",
                onAvatarChange
            })
        );

        await act(async () => {
            result.current.handleGenerate();
        });

        await act(async () => {
            await result.current.handleGeneratedAvatarConfirm();
        });

        expect(onAvatarChange).toHaveBeenCalledWith(
            "https://example.com/original-avatar.png"
        );
        expect(result.current.error).toBe(
            "settingsPage.failedToGenerateAvatar"
        );
        expect(result.current.isGeneratedAvatarModalOpen).toBe(true);
        expect(forceSyncDbMock).not.toHaveBeenCalled();
    });

    it("removes a generated avatar without calling firebase delete", async () => {
        upsertUserMock.mockResolvedValue("user-1");

        const { result } = renderHook(() =>
            useAvatarActions({
                userId: "user-1",
                avatarUrl:
                    "https://api.dicebear.com/9.x/avataaars/svg?seed=user-1"
            })
        );

        await act(async () => {
            await result.current.handleRemove();
        });

        expect(deleteUserAvatarMock).not.toHaveBeenCalled();
        expect(upsertUserMock).toHaveBeenCalledWith({ avatarUrl: null });
        expect(forceSyncDbMock).toHaveBeenCalledWith({
            taskKeys: ["syncCurrentUser"]
        });
        expect(uploadUserAvatarMock).not.toHaveBeenCalled();
    });
});
