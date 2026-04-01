import {
    IonIcon,
    IonInput,
    IonItem,
    IonLabel,
    IonList,
    IonModal,
    IonSearchbar,
    useIonAlert
} from "@ionic/react";
import { helpCircleOutline } from "ionicons/icons";
import { get } from "lodash";
import { useState, useMemo } from "react";
import { Control, Controller, FieldErrors } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { COUNTRIES, getCountryLocalName } from "../../../utils/countries";

type CountryPickerProps = {
    field: string;
    label?: string;
    hint?: string;
    placeholder?: string;
    isRequired?: boolean;
    errors: FieldErrors<any>;
    control: Control<any>;
    onCountryChange?: (country: string) => void;
    dataTest?: string;
};

function CountryPickerModal({
    isOpen,
    onClosed,
    onSaved,
    selectedValue,
    title
}: {
    isOpen: boolean;
    onClosed: () => void;
    onSaved: (countryCode: string) => void;
    selectedValue?: string;
    title?: string;
}) {
    const { t } = useTranslation();
    const [searchQuery, setSearchQuery] = useState("");

    const filteredCountries = useMemo(() => {
        // Start with a copy of all countries
        let countries: (typeof COUNTRIES)[number][] = [...COUNTRIES];

        // Filter by search query if provided
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            countries = countries.filter(
                (country) =>
                    country.name.toLowerCase().includes(query) ||
                    country.code.toLowerCase().includes(query)
            );
        }

        // Sort: primary by defaultSort descending, secondary alphabetically by name
        return countries.sort((a, b) => {
            const sortA = a.defaultSort ?? 0;
            const sortB = b.defaultSort ?? 0;

            // Primary sort: defaultSort descending
            if (sortA !== sortB) {
                return sortB - sortA;
            }

            // Secondary sort: alphabetically by name
            return a.name.localeCompare(b.name);
        });
    }, [searchQuery]);

    // Find the index of the last country with defaultSort > 0
    const lastPrioritizedIndex = useMemo(() => {
        let lastIndex = -1;
        filteredCountries.forEach((country, index) => {
            if ((country.defaultSort ?? 0) > 0) {
                lastIndex = index;
            }
        });
        return lastIndex;
    }, [filteredCountries]);

    return (
        <IonModal
            isOpen={isOpen}
            initialBreakpoint={1}
            breakpoints={[0, 1]}
            canDismiss={false}
            onDidDismiss={() => onClosed()}
            className="auto-height-modal country-picker-modal"
            handle={false}
        >
            <section className="country-picker-modal-header">
                {title && <p className="title paragraph centered">{title}</p>}
                <img
                    src="/assets/icons/modals/close_cross.svg"
                    alt=""
                    className="close-btn"
                    onClick={() => onClosed()}
                />
            </section>
            <IonSearchbar
                placeholder={t("authPage.findCountry")}
                value={searchQuery}
                onIonInput={(e) => setSearchQuery(e.detail.value || "")}
                debounce={300}
            />
            <IonList lines="none" className="country-list">
                {filteredCountries.map((country, index) => (
                    <IonItem
                        key={country.code}
                        button
                        onClick={() => {
                            onSaved(country.code);
                        }}
                        className={
                            selectedValue === country.code
                                ? "selected"
                                : index === lastPrioritizedIndex
                                  ? "divider-after"
                                  : ""
                        }
                    >
                        <IonLabel>{country.name_local}</IonLabel>
                    </IonItem>
                ))}
            </IonList>
        </IonModal>
    );
}

export function FormCountryPicker({
    field,
    label,
    hint,
    placeholder,
    isRequired = false,
    errors,
    control,
    onCountryChange,
    dataTest
}: CountryPickerProps) {
    const { t } = useTranslation();
    const error = get(errors, field);
    const [isModalOpened, setIsModalOpened] = useState(false);

    const [presentHint] = useIonAlert();

    const handleCountryChange = (countryCode: string, field: any) => {
        field.onChange(countryCode);
        onCountryChange?.(countryCode);
    };

    const handleInputClick = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsModalOpened(true);
    };

    return (
        <section className="form-input">
            {label ? (
                <span className="label">
                    {label}{" "}
                    {hint ? (
                        <IonIcon
                            className="label-hint"
                            onClick={() => {
                                presentHint(hint);
                            }}
                            icon={helpCircleOutline}
                        />
                    ) : null}
                </span>
            ) : null}

            <Controller
                name={field}
                control={control}
                rules={{
                    required: isRequired
                        ? t("general.requiredField")
                        : undefined
                }}
                render={({ field }) => (
                    <div className="country-picker-container">
                        <div
                            className="input-overlay"
                            onClick={handleInputClick}
                        ></div>
                        <IonInput
                            data-test={dataTest}
                            mode="ios"
                            type="text"
                            placeholder={
                                placeholder || t("authPage.selectCountry")
                            }
                            value={
                                field.value
                                    ? getCountryLocalName(field.value)
                                    : ""
                            }
                            readonly
                        ></IonInput>
                        {error && (
                            <span className="validation-error">
                                {error.message?.toString()}
                            </span>
                        )}
                        {isModalOpened && (
                            <CountryPickerModal
                                onSaved={(countryCode) => {
                                    handleCountryChange(countryCode, field);
                                    setIsModalOpened(false);
                                }}
                                isOpen={isModalOpened}
                                onClosed={() => setIsModalOpened(false)}
                                selectedValue={field.value}
                                title={label}
                            />
                        )}
                    </div>
                )}
            />
        </section>
    );
}

// Standalone component for use without react-hook-form (e.g., Profile page)
export function CountryPickerRow({
    value,
    onCountryChange
}: {
    value: string;
    onCountryChange: (countryCode: string) => void;
}) {
    const { t } = useTranslation();
    const [isModalOpened, setIsModalOpened] = useState(false);

    const selectedCountryName = value ? getCountryLocalName(value) : "";

    const handleItemClick = () => {
        setIsModalOpened(true);
    };

    return (
        <>
            <IonItem button onClick={handleItemClick}>
                <IonLabel slot="start">{t("authPage.country")}</IonLabel>
                <IonLabel className="ion-text-right">
                    {selectedCountryName || t("authPage.selectCountry")}
                </IonLabel>
            </IonItem>
            {isModalOpened && (
                <CountryPickerModal
                    onSaved={(countryCode) => {
                        onCountryChange(countryCode);
                        setIsModalOpened(false);
                    }}
                    isOpen={isModalOpened}
                    onClosed={() => setIsModalOpened(false)}
                    selectedValue={value}
                    title={t("authPage.country")}
                />
            )}
        </>
    );
}
