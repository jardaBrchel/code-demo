import React from "react";
import { Route } from "react-router-dom";
import { IonRouterOutlet } from "@ionic/react";
import Add from "./Add";
import { AddDetail } from "./AddDetail";

function AddRouterOutlet() {
    return (
        <IonRouterOutlet>
            <Route exact path="/add" component={Add} />
            <Route path="/add/:id" component={AddDetail} />
        </IonRouterOutlet>
    );
}

export default AddRouterOutlet;
