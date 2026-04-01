/**
 * Truncates text to a maximum length and appends "..." when trimmed.
 * @param text - The string to truncate
 * @param maxLength - Maximum length including the ellipsis (e.g. 20 → "Some text...")
 * @returns Truncated string with "..." at the end, or the original string if within limit
 */
export function truncateWithEllipsis(text: string, maxLength: number): string {
    if (text.length <= maxLength) return text;
    if (maxLength <= 3) return text.slice(0, maxLength);
    return text.slice(0, maxLength - 3) + "...";
}
