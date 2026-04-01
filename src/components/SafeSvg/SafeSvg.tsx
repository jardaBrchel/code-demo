import React from "react";
import { isValidSvg, sanitizeSvg } from "../../utils/svg-utils";

interface SafeSvgProps {
    svgContent: string;
    className?: string;
    width?: string | number;
    height?: string | number;
    alt?: string;
    fallbackSrc?: string;
}

export const SafeSvg: React.FC<SafeSvgProps> = ({
    svgContent,
    className,
    fallbackSrc = "/assets/imgs/interventions/intervention_general_icon.svg"
}) => {
    // Validate, sanitize, and normalize SVG content
    const preparedSvg = React.useMemo(() => {
        if (!isValidSvg(svgContent)) {
            return null;
        }
        return sanitizeSvg(svgContent);
    }, [svgContent]);

    // If we have valid prepared SVG, render it directly
    if (preparedSvg) {
        return (
            <div
                style={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center"
                }}
                dangerouslySetInnerHTML={{ __html: preparedSvg }}
                role="img"
            />
        );
    }

    // Fallback to regular img tag with fallback source
    return <img src={fallbackSrc} className={className} />;
};

export default SafeSvg;
