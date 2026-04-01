import { Capacitor } from "@capacitor/core";
import type { PickedFile } from "@capawesome/capacitor-file-picker";

export async function pickedFileToFile(picked: PickedFile): Promise<File> {
    if (picked.blob) {
        return new File([picked.blob], picked.name, { type: picked.mimeType });
    }
    if (picked.path) {
        const webPath = Capacitor.convertFileSrc(picked.path);
        const response = await fetch(webPath);
        const blob = await response.blob();
        return new File([blob], picked.name, { type: picked.mimeType });
    }
    throw new Error("PickedFile has neither blob nor path");
}
