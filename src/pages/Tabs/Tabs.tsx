import {
    IonLabel,
    IonRouterOutlet,
    IonTabBar,
    IonTabButton,
    IonTabs
} from "@ionic/react";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Redirect, Route, useLocation } from "react-router-dom";
import Home from "../Home/Home";
import Profile from "../Profile/Profile";
import Rankings from "../Rankings/Rankings";
import RankingsGroups from "../Rankings/RankingsGroups";
import RankingsGroupsDetail from "../Rankings/RankingsGroupsDetail";
import "./Tabs.scss";

const Tabs: React.FC = () => {
    const { t } = useTranslation();
    const [activeTab, setActiveTab] = useState<string>("home");
    const location = useLocation();

    useEffect(() => {
        const page = location.pathname.split("/")[2];
        const section = location.pathname.split("/")[1];

        if (!page && section === "app") {
            setActiveTab("home");
            return;
        }
        if (page) {
            setActiveTab(page);
        }
    }, [location.pathname]);

    return (
        <>
            <IonTabs>
                <IonRouterOutlet>
                    <Route exact path="/app/home" component={Home} />
                    <Route exact path="/app/profile" component={Profile} />
                    <Route exact path="/app/rankings" component={Rankings} />
                    <Route
                        exact
                        path="/app/rankings/groups"
                        component={RankingsGroups}
                    />
                    <Route
                        path="/app/rankings/group/:key"
                        component={RankingsGroupsDetail}
                    />
                    <Route exact path="/app">
                        <Redirect to="/app/home" />
                    </Route>
                </IonRouterOutlet>
                <IonTabBar slot="bottom" mode="ios">
                    <IonTabButton
                        selected={activeTab === "home"}
                        tab="home"
                        href="/app/home"
                        onClick={() => setActiveTab("home")}
                    >
                        <img src="/assets/icons/tabs/home.svg" alt="" />
                        <IonLabel>{t("tabs.home")}</IonLabel>
                    </IonTabButton>
                    <IonTabButton
                        tab="rankings"
                        href="/app/rankings"
                        selected={activeTab === "rankings"}
                        onClick={() => setActiveTab("rankings")}
                    >
                        <img src="/assets/icons/tabs/rankings.svg" alt="" />
                        <IonLabel>{t("tabs.rankings")}</IonLabel>
                    </IonTabButton>
                    <IonTabButton
                        selected={activeTab === "profile"}
                        tab="profile"
                        href="/app/profile"
                        onClick={() => setActiveTab("profile")}
                    >
                        <img src="/assets/icons/tabs/profile.svg" alt="" />
                        <IonLabel>{t("tabs.profile")}</IonLabel>
                    </IonTabButton>
                </IonTabBar>
            </IonTabs>
        </>
    );
};

export default Tabs;
