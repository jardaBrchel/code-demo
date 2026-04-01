import { useState } from "react";
import "./PersonalInfoListPicker.scss";

export type PersonalInfoItem = {
    id: string;
    label: string;
    description?: string;
    icon: string;
};

export const PersonalInfoListPicker = ({
    items,
    onSelect
}: {
    items: PersonalInfoItem[];
    onSelect?: (id: string) => void;
}) => {
    const [selectedValue, setSelectedValue] = useState<string>("");

    return (
        <div className="personal-info-list-picker">
            {items.map((item) => (
                <div
                    key={item.id}
                    className={`personal-info-item ${selectedValue === item.id ? "selected" : ""}`}
                    onClick={() => {
                        setSelectedValue(item.id);
                        if (onSelect) onSelect(item.id);
                    }}
                >
                    <div className="item-icon">{item.icon}</div>

                    <section className="texts">
                        <span className="section-headline">{item.label}</span>
                        {item.description && (
                            <p className="paragraph">{item.description}</p>
                        )}
                    </section>
                </div>
            ))}
        </div>
    );
};
