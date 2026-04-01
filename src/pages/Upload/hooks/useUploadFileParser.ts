import { PickedFile } from "@capawesome/capacitor-file-picker";
import { useRef, useState } from "react";
import { DetectedRecord } from "../../../features/biomarkers/biomarkers-api";
import { FileReaderOptions, getBiomarkersFromFile } from "../utils";

type ParseResult = { date?: Date; records: DetectedRecord[] };

type UploadFileParserProps = {
    readerOptions?: FileReaderOptions;
    onLoading?: () => void;
    onSuccess?: (result: ParseResult) => void;
    onError?: () => void;
};

export const useUploadFileParser = ({
    readerOptions,
    onLoading,
    onSuccess,
    onError
}: UploadFileParserProps) => {
    // used to avoid duplicated calls (do not know why api calls are duplicated here)
    const isParsingRef = useRef(false);
    const [detectedRecords, setDetectedRecords] = useState<DetectedRecord[]>();
    const [detectedDate, setDetectedDate] = useState<Date>();

    const parseFile = async (file: PickedFile) => {
        if (isParsingRef.current) {
            return;
        }

        isParsingRef.current = true;
        onLoading?.();

        try {
            const { records, date } = await getBiomarkersFromFile(
                file,
                readerOptions
            );

            if (!records) {
                throw new Error("Could not parse biomarkers from image");
            }

            setDetectedRecords(records);
            setDetectedDate(date);
            onSuccess?.({ records, date });
        } catch (e) {
            console.error(e);
            setDetectedRecords(undefined);
            setDetectedDate(undefined);
            onError?.();
        }

        isParsingRef.current = false;
    };

    return { date: detectedDate, records: detectedRecords, parse: parseFile };
};
