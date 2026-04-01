import {
    IonButtons,
    IonIcon,
    IonItem,
    IonItemOption,
    IonItemOptions,
    IonItemSliding,
    IonList,
    useIonRouter
} from "@ionic/react";
import { trash } from "ionicons/icons";
import { useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { canAddBiomarkerRecord } from "../../../features/access-control/access-control-utils";
import { deleteBiomarkerRecord } from "../../../features/biomarkers/biomarkers-db-queries";
import {
    BiomarkerModel,
    BiomarkerRecordModel
} from "../../../features/biomarkers/biomarkers-db-schemas";
import {
    formatBiomarkerRecordUnit,
    formatBiomarkerRecordValue,
    getBiomarkerValueOptionsFactory
} from "../../../features/biomarkers/biomarkers-utils";
import { useLocale } from "../../../db/db-hooks";
import { usePremiumModal } from "../../../hooks/usePremiumModal";
import { createdAtSorterDesc } from "../../../utils/date";
import {
    getBiomarkerAddRecordLink,
    getBiomarkerEditRecordLink
} from "../../../utils/links";

const Item = ({
    record,
    isEditable,
    unit
}: {
    record: BiomarkerRecordModel;
    isEditable: boolean;
    unit: string;
}) => {
    const router = useIonRouter();
    const { locale } = useLocale();
    const { t } = useTranslation();

    const handleEdit = (record: BiomarkerRecordModel) => {
        if (record.id) {
            router.push(
                getBiomarkerEditRecordLink({
                    biomarkerId: record.biomarkerId,
                    recordId: record.id
                }),
                "forward"
            );
        }
    };

    const handleDelete = (record: BiomarkerRecordModel) => {
        if (!record.id) return;
        deleteBiomarkerRecord(record.id);
    };

    const options = useMemo(() => {
        const getOptions = getBiomarkerValueOptionsFactory(t);
        return getOptions(record.biomarkerId);
    }, [record.biomarkerId, t]);

    const formattedValue = useMemo(() => {
        const value = formatBiomarkerRecordValue({
            biomarkerId: record.biomarkerId,
            value: record.value
        });

        const option = options?.find(
            (option) => option.value === String(record.value)
        );

        if (option) {
            return `${option.label} (${value}) ${formatBiomarkerRecordUnit(unit)}`;
        }

        return `${value} ${formatBiomarkerRecordUnit(unit)}`;
    }, [record.biomarkerId, record.value, options, unit]);

    if (isNaN(record.value)) {
        return null;
    }

    return (
        <IonItemSliding key={record.id}>
            <IonItem className="slidable-item">
                <section className="record-item">
                    <img src="/assets/imgs/biomarkers/record_icon.svg" alt="" />
                    <div className="record-item-data">
                        <section className="texts">
                            <span className="value">{formattedValue}</span>
                            <span className="date">
                                {new Date(record.createdAt)
                                    .toLocaleDateString(locale)
                                    .toString()}
                            </span>
                        </section>
                        {isEditable && record.id && (
                            <span
                                className="edit-btn"
                                onClick={() => handleEdit(record)}
                            >
                                {t("biomarkersPage.edit")}
                            </span>
                        )}
                    </div>
                </section>
            </IonItem>
            <IonItemOptions side="end">
                <IonItemOption
                    color="transparent"
                    onClick={() => handleDelete(record)}
                >
                    <IonIcon
                        color="red"
                        slot="icon-only"
                        icon={trash}
                    ></IonIcon>
                </IonItemOption>
            </IonItemOptions>
        </IonItemSliding>
    );
};

type Props = {
    records?: BiomarkerRecordModel[];
    isEditable: boolean;
    isAddable: boolean;
    unit: string;
    biomarker: BiomarkerModel;
};

export function RecordsList({
    unit,
    records,
    isEditable,
    biomarker,
    isAddable
}: Props) {
    const router = useIonRouter();
    const { t } = useTranslation();
    const [present] = usePremiumModal();

    const sortedData = useMemo(
        () => records?.sort(createdAtSorterDesc),
        [records]
    );

    // TODO: check this if works in async way (previously was not async)
    const goToAddNew = useCallback(async () => {
        if (!biomarker) return;

        const canAddRecord = await canAddBiomarkerRecord(biomarker.id);

        if (canAddRecord) {
            router.push(
                getBiomarkerAddRecordLink({ biomarkerId: biomarker.id }),
                "forward"
            );
        } else {
            present({
                cssClass: "floating-modal premium-feature"
            });
        }
    }, [biomarker, present, router]);

    return (
        <div className="biomarker-records">
            <div className="header">
                <h2 className="headline-3">
                    {t("biomarkersPage.records.title")}
                </h2>
                {isAddable && (
                    <IonButtons slot="end">
                        <img
                            onClick={goToAddNew}
                            src="/assets/imgs/biomarkers/add_new_icon.svg"
                            alt=""
                        />
                    </IonButtons>
                )}
            </div>
            <IonList>
                {sortedData?.map((record, index) => (
                    <Item
                        record={record}
                        key={"record" + index}
                        isEditable={isEditable}
                        unit={unit}
                    />
                ))}
            </IonList>
        </div>
    );
}
