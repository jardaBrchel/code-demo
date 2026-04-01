import {
    IonButtons,
    IonContent,
    IonHeader,
    IonPage,
    IonSearchbar,
    IonToolbar,
    useIonRouter
} from "@ionic/react";
import React, { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router-dom";
import BackButton from "../../components/BackButton/BackButton";
import ListItem from "../../components/Form/List/ListItem";
import { useLocale } from "../../db/db-hooks";
import { canAddBiomarkerRecord } from "../../features/access-control/access-control-utils";
import { useAllBiomarkers } from "../../features/biomarkers/biomarkers-db-hooks";
import {
    BLOOD_WORK_CATEGORIES,
    BODY_COMPOSITION_CATEGORIES,
    filterBiomarkerByQueryFactory,
    getBiomarkerName,
    MIND_CATEGORIES
} from "../../features/biomarkers/biomarkers-utils";
import { usePremiumModal } from "../../hooks/usePremiumModal";
import { getBiomarkerAddRecordLink } from "../../utils/links";
import "./Add.scss";

type AddType = "blood" | "body" | "mind";

const Add: React.FC = () => {
    const router = useIonRouter();
    const { type } = useParams<{ type: AddType }>();
    const { data: biomarkers = [] } = useAllBiomarkers();
    const [query, setQuery] = useState("");

    const { t } = useTranslation();
    const [present] = usePremiumModal();
    const { locale } = useLocale();

    const handleInput = (ev: Event) => {
        const target = ev.target as HTMLIonSearchbarElement;
        setQuery(String(target.value ?? ""));
    };

    const goToBiomarker = async (id: string) => {
        const canAddRecord = await canAddBiomarkerRecord(id);

        if (canAddRecord) {
            router.push(
                getBiomarkerAddRecordLink({ biomarkerId: id }),
                "forward"
            );
        } else {
            present({
                cssClass: "floating-modal premium-feature"
            });
        }
    };

    const filteredBiomarkers = useMemo(() => {
        return biomarkers.filter((biomarker) => {
            if (!biomarker.isVisible || !biomarker.isAddable) {
                return false;
            }
            if (
                type === "blood" &&
                !BLOOD_WORK_CATEGORIES.includes(biomarker.category)
            ) {
                return false;
            }

            if (
                type === "body" &&
                !BODY_COMPOSITION_CATEGORIES.includes(biomarker.category)
            ) {
                return false;
            }

            if (
                type === "mind" &&
                !MIND_CATEGORIES.includes(biomarker.category)
            ) {
                return false;
            }

            const filterBiomarkerByQuery = filterBiomarkerByQueryFactory({
                locale,
                query
            });

            return filterBiomarkerByQuery(biomarker);
        });
    }, [biomarkers, locale, query, type]);

    return (
        <IonPage className="aac-detail-page">
            <IonHeader>
                <IonToolbar>
                    <IonButtons slot="start">
                        <BackButton />
                    </IonButtons>
                </IonToolbar>
            </IonHeader>
            <IonContent scrollY={false}>
                <section className="content-wrapper">
                    <section className="top-fixed">
                        <h1 className="headline-1">
                            {t("addBiomarkerPage.title")}
                        </h1>
                        <IonSearchbar
                            placeholder={t("addBiomarkerPage.searchBiomarker")}
                            mode="ios"
                            debounce={600}
                            onIonInput={handleInput}
                        ></IonSearchbar>
                    </section>
                    <section className="bottom-stretch">
                        <div className="list">
                            {filteredBiomarkers.map((biomarker) => (
                                <ListItem
                                    label={getBiomarkerName(biomarker, locale)}
                                    key={biomarker.id}
                                    onClick={() => goToBiomarker(biomarker.id)}
                                />
                            ))}
                        </div>
                    </section>
                </section>
            </IonContent>
        </IonPage>
    );
};

export default Add;
