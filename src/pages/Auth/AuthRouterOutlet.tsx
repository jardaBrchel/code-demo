import React from "react";
import { Redirect, Route } from "react-router-dom";
import Onboarding from "./Onboarding/Onboarding";
import { Intro } from "./Intro/Intro";
import { IonRouterOutlet } from "@ionic/react";

function AuthRouterOutlet() {
    return (
        <IonRouterOutlet>
            <Route exact path="/auth/onboarding" component={Onboarding} />
            <Route exact path="/auth/intro" component={Intro} />
            <Route exact path="/auth">
                <Redirect to="/auth/intro" />
            </Route>
        </IonRouterOutlet>
    );
}

export default AuthRouterOutlet;
