import React from "react";
import { useTranslation } from "react-i18next";
import "./SectionLoading.scss";

type SectionLoadingProps = {
    className?: string;
    type?: "default" | "card";
};

export const SectionLoading = ({
    className,
    type = "default"
}: SectionLoadingProps) => {
    const { t } = useTranslation();

    return (
        <div className={`section-loading ${className || ""} ${type}-style`}>
            <p>{t("general.loading")}...</p>
        </div>
    );
};
