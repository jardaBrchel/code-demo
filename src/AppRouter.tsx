import { IonRouterOutlet } from "@ionic/react";
import { IonReactRouter } from "@ionic/react-router";
import { Redirect, Route } from "react-router-dom";
import { DailySurvey } from "./features/surveys/pages/DailySurvey";
import InterventionDetail from "./features/interventions/pages/InterventionDetail";
import { useCurrentUser } from "./features/users/users-db-hooks";
import Add from "./pages/Add/Add";
import { AddDetail } from "./pages/Add/AddDetail";
import AuthRouterOutlet from "./pages/Auth/AuthRouterOutlet";
import { BiomarkerDetail } from "./pages/Biomarkers/BiomarkerDetail";
import { BiomarkerEditRecord } from "./pages/Biomarkers/BiomarkerEditRecord";
import BloodStatus from "./pages/Profile/BloodStatus/BloodStatus";
import BodyStatus from "./pages/Profile/BodyStatus/BodyStatus";
import MindStatus from "./pages/Profile/MindStatus/MindStatus";
import PurchasePremium from "./pages/Profile/PurchasePremium/PurchasePremium";
import { FeaturesSurvey } from "./pages/Survey/FeaturesSurvey";
import Tabs from "./pages/Tabs/Tabs";
import { Upload } from "./pages/Upload/Upload";
import { useStoreUser } from "./store/store";
import "./theme/global.scss";
import NewIntervention from "./features/interventions/pages/NewIntervention/NewIntervention";
import PlanIntervention from "./features/interventions/pages/PlanIntervention/PlanIntervention";
import EditIntervention from "./features/interventions/pages/EditIntervention/EditIntervention";
import Settings from "./pages/Settings/Settings";
import Interventions from "./features/interventions/pages/Interventions";
import DurabilityDetail from "./pages/DurabilityDetail/DurabilityDetail";

export const AppRouter = () => {
    const zustandUser = useStoreUser();
    const { isReady: isUserReady, user: currentUser } = useCurrentUser();

    if (!isUserReady) {
        return null;
    }

    return (
        <IonReactRouter>
            <IonRouterOutlet>
                <Route path="/auth" component={AuthRouterOutlet} />
                <Route path="/app" component={Tabs} />
                <Route exact path="/add-record/:type" component={Add} />
                <Route path="/add/:id" component={AddDetail} />
                <Route path="/interventions" component={Interventions} />
                <Route
                    path="/biomarker/:id"
                    component={BiomarkerDetail}
                    exact={true}
                />
                <Route
                    path="/biomarker/:id/:recordId"
                    component={BiomarkerEditRecord}
                    exact={true}
                />
                <Route
                    path="/add-intervention"
                    component={NewIntervention}
                    exact={true}
                />
                <Route
                    path="/plan-intervention/:id"
                    component={PlanIntervention}
                    exact={true}
                />
                <Route
                    path="/intervention/:id"
                    component={InterventionDetail}
                    exact={true}
                />
                <Route
                    path="/edit-intervention/:id"
                    component={EditIntervention}
                    exact={true}
                />
                <Route path="/upload/:id" component={Upload} />
                <Route path="/purchase-premium" component={PurchasePremium} />
                <Route
                    path="/profile/blood-status"
                    component={BloodStatus}
                    exact={true}
                />
                <Route
                    path="/profile/body-status"
                    component={BodyStatus}
                    exact={true}
                />
                <Route
                    path="/profile/mind-status"
                    component={MindStatus}
                    exact={true}
                />
                <Route exact path="/">
                    {currentUser || zustandUser ? (
                        <Redirect to="/app" />
                    ) : (
                        <Redirect to="/auth" />
                    )}
                </Route>
                <Route path="/surveys/features" component={FeaturesSurvey} />
                <Route path="/surveys/daily" component={DailySurvey} />
                <Route path="/settings" component={Settings} exact={true} />
                <Route
                    path="/durability-detail"
                    component={DurabilityDetail}
                    exact={true}
                />
            </IonRouterOutlet>
        </IonReactRouter>
    );
};
