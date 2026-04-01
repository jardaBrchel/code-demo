import DOMPurify from "dompurify";

// Allowed SVG attributes for security
const ALLOWED_SVG_ATTRIBUTES = [
    "xmlns",
    "xmlns:xlink",
    "width",
    "height",
    "viewBox",
    "preserveAspectRatio",
    "fill",
    "stroke",
    "stroke-width",
    "stroke-linecap",
    "stroke-linejoin",
    "d",
    "x",
    "y",
    "cx",
    "cy",
    "r",
    "rx",
    "ry",
    "x1",
    "y1",
    "x2",
    "y2",
    "points",
    "transform",
    "class",
    "id",
    "style",
    "opacity",
    "fill-opacity",
    "stroke-opacity"
];

// Allowed SVG elements
const ALLOWED_SVG_ELEMENTS = [
    "svg",
    "path",
    "circle",
    "rect",
    "line",
    "polyline",
    "polygon",
    "g",
    "defs",
    "clipPath",
    "mask",
    "pattern",
    "linearGradient",
    "radialGradient",
    "stop",
    "text",
    "tspan",
    "use"
];

/**
 * Sanitizes SVG content to prevent XSS attacks
 * @param svgContent - Raw SVG string from database
 * @returns Sanitized SVG string safe for rendering
 */
export function sanitizeSvg(svgContent: string): string {
    if (!svgContent || typeof svgContent !== "string") {
        return "";
    }

    // Configure DOMPurify for SVG
    const config = {
        ALLOWED_TAGS: ALLOWED_SVG_ELEMENTS,
        ALLOWED_ATTR: ALLOWED_SVG_ATTRIBUTES,
        ALLOW_DATA_ATTR: false,
        ALLOW_UNKNOWN_PROTOCOLS: false,
        SANITIZE_DOM: true,
        KEEP_CONTENT: true,
        RETURN_DOM: false,
        RETURN_DOM_FRAGMENT: false,
        RETURN_DOM_IMPORT: false
    };

    // Sanitize the SVG content
    const sanitized = DOMPurify.sanitize(svgContent, config);

    // Additional validation - ensure it's a valid SVG
    if (!sanitized.includes("<svg") || !sanitized.includes("</svg>")) {
        console.warn("Invalid SVG content detected, returning empty string");
        return "";
    }

    return sanitized;
}

/**
 * Validates if the provided string is a valid SVG
 * @param content - String to validate
 * @returns boolean indicating if content is valid SVG
 */
export function isValidSvg(content: string): boolean {
    if (!content || typeof content !== "string") {
        return false;
    }

    const trimmed = content.trim();

    // Must contain <svg tag and end with </svg>
    const hasSvgTag = trimmed.includes("<svg");
    const endsWithSvg = trimmed.endsWith("</svg>");

    if (!hasSvgTag || !endsWithSvg) {
        return false;
    }

    return true;
}
