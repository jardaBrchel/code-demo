import React from "react";
import { useTranslation } from "react-i18next";
import XpIcon from "../../../components/XpIcon/XpIcon";
import { getInitials } from "../../../features/users/users-utils";
import type { XpSummary } from "../../../features/xp/xp-api";
import "./ProfileHeader.scss";

export type ProfileHeaderProps = {
    userName: string | null | undefined;
    avatarUrl?: string | null;
    xpSummary: XpSummary | null;
    userCreatedAt?: string | null;
    isPremium?: boolean;
};

const formatMemberSince = (createdAt: string, locale: string): string => {
    const date = new Date(createdAt);
    return date.toLocaleDateString(locale, { month: "long", year: "numeric" });
};

const PremiumMemberLabel = () => {
    const { t } = useTranslation();

    return (
        <div className="premium-member-label">
            <img src="/assets/imgs/premium/clown_white.svg" alt="" />
            {t("premium.premiumMember")}
        </div>
    );
};

export const ProfileHeader: React.FC<ProfileHeaderProps> = ({
    userName,
    avatarUrl,
    xpSummary,
    userCreatedAt,
    isPremium
}) => {
    const { t, i18n } = useTranslation();
    const displayInitials = getInitials(userName ?? "?");

    return (
        <div className="profile-header__card main-card">
            <div className="profile-header__avatar-row">
                <XpIcon value={xpSummary?.totalXp ?? 0} />
                <div className="profile-header__avatar" aria-hidden="true">
                    {avatarUrl ? (
                        <img
                            src={avatarUrl}
                            alt=""
                            className="profile-header__avatar-img"
                        />
                    ) : (
                        <div className="profile-header__avatar-initials">
                            {displayInitials}
                        </div>
                    )}
                </div>
                <div className="profile-header__level">
                    <img
                        src="/assets/icons/profile/level-icon.svg"
                        alt=""
                        className="profile-header__level-icon"
                        aria-hidden="true"
                    />
                    <span className="profile-header__level-value">
                        {xpSummary?.level ?? 0}
                    </span>
                </div>
            </div>

            <div className="profile-header__info">
                <h1 className="profile-header__name section-headline">
                    {userName ?? "-"}
                </h1>
                {userCreatedAt && (
                    <p className="profile-header__subtitle">
                        {t("profilePage.memberSince", {
                            date: formatMemberSince(
                                userCreatedAt,
                                i18n.language
                            )
                        })}
                    </p>
                )}
                {isPremium && (
                    <div className="profile-page__premium">
                        <PremiumMemberLabel />
                    </div>
                )}
            </div>
        </div>
    );
};
