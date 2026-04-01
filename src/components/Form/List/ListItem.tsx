import React from "react";
import "./ListItem.scss";

type ListItemProps = {
    label: string;
    onClick?: () => void;
};

const ListItem = ({ label, onClick }: ListItemProps) => {
    return (
        <div className="list-item" onClick={onClick}>
            <span>{label}</span>
            <img
                src="/assets/icons/forms/item_detail.svg"
                alt="detail"
                slot="end"
                className="icon-detail"
            />
        </div>
    );
};

export default ListItem;
