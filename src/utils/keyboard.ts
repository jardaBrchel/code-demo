import { Capacitor } from "@capacitor/core";
import { Keyboard } from "@capacitor/keyboard";

export const hideKeyboardOnEnter = (e: any) => {
    if (!Capacitor.isNativePlatform()) {
        return;
    }
    if (e.key === "Enter") {
        e.preventDefault();
        Keyboard.hide();
    }
};
