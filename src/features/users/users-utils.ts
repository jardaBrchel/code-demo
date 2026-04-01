export const getInitials = (name: string): string => {
    const trimmed = name.trim();
    if (!trimmed) {
        return "";
    }

    const parts = trimmed.split(/\s+/);
    if (parts.length >= 2) {
        const first = parts[0];
        const last = parts[parts.length - 1];
        return (first[0] + last[0]).toUpperCase();
    }

    return trimmed.substring(0, 2).toUpperCase();
};

export const getGeneratedAvatarUrl = (seed: string): string =>
    `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(seed)}`;

export const isFirebaseStorageUrl = (url: string | null | undefined): boolean =>
    Boolean(
        url &&
            url.includes("firebasestorage.googleapis.com") &&
            url.includes("/v0/b/") &&
            url.includes("/o/")
    );

export const getUserAge = (birthDateString: string): number => {
    const birthDate = new Date(birthDateString);
    const today = new Date();
    const ageMs = today.getTime() - birthDate.getTime();
    const ageYears = ageMs / (1000 * 60 * 60 * 24 * 365.25);
    return Math.floor(ageYears * 10) / 10;
};
