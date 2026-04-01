import {
    getGeneratedAvatarUrl,
    getInitials,
    getUserAge,
    isFirebaseStorageUrl
} from "./users-utils";

describe("users-utils", () => {
    describe("getInitials", () => {
        it("returns first and last name initials for full name", () => {
            expect(getInitials("Petr Světr")).toBe("PS");
        });

        it("returns first two chars for single word", () => {
            expect(getInitials("Petr")).toBe("PE");
        });

        it("returns first char of first and last word for three words", () => {
            expect(getInitials("Jan Novák Nový")).toBe("JN");
        });

        it("handles empty string", () => {
            expect(getInitials("")).toBe("");
        });
    });

    describe("getUserAge", () => {
        beforeEach(() => {
            vi.useFakeTimers();
        });

        afterEach(() => {
            vi.useRealTimers();
        });

        it("returns age with 1 decimal precision", () => {
            vi.setSystemTime(new Date("2026-03-02"));
            // Born ~36.4 years ago (36 years + ~6 months, floored to 1 decimal)
            const result = getUserAge("1989-09-02");
            expect(result).toBe(36.4);
        });

        it("returns exact age on birthday", () => {
            vi.setSystemTime(new Date("2026-03-02"));
            const result = getUserAge("1990-03-02");
            expect(result).toBe(36.0);
        });

        it("returns age just before birthday as one year less", () => {
            vi.setSystemTime(new Date("2026-03-01"));
            const result = getUserAge("1990-03-02");
            expect(result).toBe(35.9);
        });

        it("returns 0.0 for a newborn on the same day", () => {
            vi.setSystemTime(new Date("2026-03-02"));
            const result = getUserAge("2026-03-02");
            expect(result).toBe(0.0);
        });

        it("returns a value floored (not rounded) at one decimal", () => {
            // 30 years + ~9 months → should be 30.7 or 30.8, not rounded up
            vi.setSystemTime(new Date("2026-03-02"));
            const result = getUserAge("1995-06-01");
            expect(result).toBe(30.7);
        });
    });

    describe("getGeneratedAvatarUrl", () => {
        it("builds dicebear avatar url with encoded seed", () => {
            expect(getGeneratedAvatarUrl("user 1/+")).toBe(
                "https://api.dicebear.com/9.x/avataaars/svg?seed=user%201%2F%2B"
            );
        });
    });

    describe("isFirebaseStorageUrl", () => {
        it("returns true for firebase storage download urls", () => {
            expect(
                isFirebaseStorageUrl(
                    "https://firebasestorage.googleapis.com/v0/b/demo/o/user-avatars%2Fuser-1%2Ffile.png?alt=media"
                )
            ).toBe(true);
        });

        it("returns false for generated external avatar urls", () => {
            expect(
                isFirebaseStorageUrl(
                    "https://api.dicebear.com/9.x/avataaars/svg?seed=user-1"
                )
            ).toBe(false);
        });

        it("returns false for non-firebase urls that still contain user-avatars", () => {
            expect(
                isFirebaseStorageUrl(
                    "https://example.com/user-avatars/user-1/file.png"
                )
            ).toBe(false);
        });
    });
});
