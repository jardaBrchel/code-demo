import React from "react";
import type { RankingsGroup } from "../../rankings-api";
import type { GroupType } from "../../rankings-utils";
import {
    getGroupDisplayIcon,
    getGroupDisplayIconFromName,
    getGroupDisplayName,
    getInitials
} from "../../rankings-utils";
import "./GroupCoverDisplay.scss";

type GroupCoverDisplayProps = {
    coverImageUrl?: string | null;
    groupName: string;
    groupType: GroupType;
    groupId?: string;
    size?: "small" | "medium";
    group?: Pick<RankingsGroup, "id" | "type" | "name">;
};

function getDisplayNameForInitials(groupName: string): string {
    return groupName
        .replace(/^Country:\s*/i, "")
        .replace(/^Gender:\s*/i, "")
        .replace(/^Age:\s*/i, "");
}

export const GroupCoverDisplay: React.FC<GroupCoverDisplayProps> = ({
    coverImageUrl,
    groupName,
    groupType,
    size = "small",
    group
}) => {
    const flagEmoji = group
        ? getGroupDisplayIcon(group as RankingsGroup)
        : getGroupDisplayIconFromName(groupName, groupType);

    const displayName = group
        ? getGroupDisplayName(group as RankingsGroup)
        : getDisplayNameForInitials(groupName);
    const displayInitials = getInitials(displayName || groupName);

    const showCover = !!coverImageUrl;
    const showFlag = !showCover && !!flagEmoji;
    const showInitials = !showCover && !showFlag;

    return (
        <div
            className={`group-cover-display group-cover-display--${size}`}
            aria-hidden
        >
            {showCover && (
                <img
                    src={coverImageUrl ?? undefined}
                    alt=""
                    className="group-cover-display__image"
                />
            )}
            {showFlag && (
                <span className="group-cover-display__flag">{flagEmoji}</span>
            )}
            {showInitials && (
                <div className="group-cover-display__placeholder">
                    {displayInitials}
                </div>
            )}
        </div>
    );
};
