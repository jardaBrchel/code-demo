import { FilePicker } from "@capawesome/capacitor-file-picker";

type FileBrowserProps = {
    readData?: boolean;
};
export function useFileBrowser({ readData = false }: FileBrowserProps = {}) {
    const pickFile = async () => {
        const result = await FilePicker.pickFiles({
            types: ["image/png", "image/jpg", "image/jpeg", "application/pdf"],
            limit: 1,
            readData
        });

        return result.files?.[0];
    };

    const safePickFile = async () => {
        try {
            return await pickFile();
        } catch (e) {
            console.log(e);
            return null;
        }
    };

    return {
        pickFile: safePickFile
    };
}
