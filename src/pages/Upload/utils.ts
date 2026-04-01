import { Filesystem } from "@capacitor/filesystem";
import { PickedFile } from "@capawesome/capacitor-file-picker";
import { getDocument, GlobalWorkerOptions, PDFDocumentProxy } from "pdfjs-dist";
import { db } from "../../db/db";
import {
    detectBiomarkerRecords,
    DetectBiomarkersDataSource,
    DetectBiomarkersResponse,
    DetectedRecord
} from "../../features/biomarkers/biomarkers-api";
import { BiomarkerModel } from "../../features/biomarkers/biomarkers-db-schemas";
import {
    getBiomarkerAltNames,
    isBiomarkerUnitKeyFactory
} from "../../features/biomarkers/biomarkers-utils";
import { trackEvent } from "../../features/events/events-api";
import { debug } from "../../features/events/events-utils";
import { getCurrentUser } from "../../features/users/users-db-queries";
import { parseDateFromString } from "../../utils/date";

GlobalWorkerOptions.workerSrc = `${process.env.PUBLIC_URL}/pdf.worker.min.mjs`;

async function getBlobDataURL(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            if (typeof reader.result === "string") {
                resolve(reader.result);
            } else {
                reject(new Error("Failed to convert Blob to Data URL"));
            }
        };
        reader.onerror = () => reject(new Error("FileReader error"));
        reader.readAsDataURL(blob);
    });
}

const getFileDataURL = async (file: PickedFile) => {
    if (file.blob) {
        const response = await fetch(URL.createObjectURL(file.blob));
        const blob = await response.blob();
        return getBlobDataURL(blob);
    }

    if (file.path) {
        const fileData = await Filesystem.readFile({ path: file.path });
        return fileData.data instanceof Blob
            ? getBlobDataURL(fileData.data)
            : `data:${file.mimeType};base64,${fileData.data}`;
    }

    return null;
};

export type FileReaderOptions = {
    onPasswordRequest?: (callback: (password: string) => void) => void;
    onPasswordReject?: () => void;
};

enum PasswordPromptReason {
    PASSWORD_REQUIRED = 1,
    PASSWORD_INCORRECT = 2
}

/**
 * Returns an array of base64 encoded images extracted from the PDF
 */
async function extractImagesFromPdf(pdf: PDFDocumentProxy): Promise<string[]> {
    const images: string[] = [];

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);

        // Render the page to a canvas
        const scale = 2; // Adjust for better resolution
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");

        if (!context) continue;

        canvas.width = viewport.width;
        canvas.height = viewport.height;

        const renderTask = page.render({
            canvasContext: context,
            viewport: viewport
        });

        await renderTask.promise;

        // Convert the entire page to an image (temporary workaround)
        images.push(canvas.toDataURL()); // Base64 image of the full page
    }

    return images;
}

/**
 * Returns the text content of the PDF
 */
const extractTextFromPdf = async (pdf: PDFDocumentProxy): Promise<string> => {
    let text = "";

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const textContent = await page.getTextContent();

        let currentRow = "";
        const rows = [];
        let lastY: number | null = null;

        // Group text items by rows using the y-coordinate
        textContent.items.forEach((item) => {
            if ("type" in item) {
                return;
            }

            if (lastY !== null && Math.abs(item.transform[5] - lastY) > 5) {
                // If the Y difference is large enough, consider it a new row
                rows.push(currentRow.trim());
                currentRow = item.str;
            } else {
                currentRow += item.str;
            }
            lastY = item.transform[5];
        });

        // Push the last row to rows array
        rows.push(currentRow.trim());

        text += rows.join("\n") + "\n"; // Join rows with newline
    }

    return text.trim();
};

const recognizeSourceFromPdf = async (
    data: string,
    { onPasswordRequest, onPasswordReject }: FileReaderOptions = {}
): Promise<DetectBiomarkersDataSource> => {
    const pdfReader = getDocument(data);

    pdfReader.onPassword = (
        callback: (password: string) => void,
        reason: PasswordPromptReason
    ) => {
        if (reason === PasswordPromptReason.PASSWORD_REQUIRED) {
            onPasswordRequest?.(callback);
        }

        if (reason === PasswordPromptReason.PASSWORD_INCORRECT) {
            onPasswordReject?.();
        }
    };

    const pdf = await pdfReader.promise;
    const pdfText = await extractTextFromPdf(pdf);
    const pdfImages = await extractImagesFromPdf(pdf);

    return { text: pdfText, images: pdfImages };
};

const getSourceFromFile = async (
    file: PickedFile,
    options?: FileReaderOptions
): Promise<DetectBiomarkersDataSource> => {
    const dataUrl = await getFileDataURL(file);

    if (!dataUrl) {
        throw new Error("Unable to get data URL");
    }

    if (file.mimeType === "application/pdf") {
        const source = await recognizeSourceFromPdf(dataUrl, options);
        return source;
    }

    if (file.mimeType.startsWith("image/")) {
        return { images: [dataUrl], text: "" };
    }

    throw new Error("Unsupported file type");
};

type GetBiomarkersFromFileResult = {
    records: DetectedRecord[];
    date?: Date;
};

export const getBiomarkersFromFile = async (
    file: PickedFile,
    options?: FileReaderOptions
): Promise<GetBiomarkersFromFileResult> => {
    const source = await getSourceFromFile(file, options);
    debug("Recognized source:", source);

    const response = await detectBiomarkerRecords(source);
    debug("Received response:", response);

    const { unknownRecords, validRecords } =
        await detectRecordsFromResponse(response);

    debug("Detection result:", {
        validRecords,
        unknownRecords
    });

    if (unknownRecords.length > 0) {
        const user = await getCurrentUser();
        trackEvent({
            eventId: "unknown-biomarkers-records",
            payload: {
                unknownRecords
            },
            userId: user?.id ?? ""
        });
    }

    const parsedDate = response.date
        ? parseDateFromString(response.date)
        : undefined;

    return {
        records: validRecords,
        date: parsedDate ?? new Date()
    };
};

export const detectRecordsFromResponse = async (
    response: DetectBiomarkersResponse
) => {
    const biomarkers = await db.biomarkers.toArray();
    const biomarkersMap = new Map(
        biomarkers.map((biomarker) => [biomarker.id, biomarker])
    );

    const { validRecords, unknownRecords } = response.records.reduce(
        (acc, next) => {
            let biomarker = next.id ? biomarkersMap.get(next.id) : null;

            if (!biomarker && next.name) {
                biomarker = biomarkers.find((biomarker) => {
                    const lowerName = next.name?.toLocaleLowerCase() || "";
                    const biomarkerAltNames = getBiomarkerAltNames(biomarker);

                    return (
                        lowerName === biomarker.name.toLocaleLowerCase() ||
                        biomarkerAltNames.some((altName) =>
                            altName.toLocaleLowerCase().includes(lowerName)
                        )
                    );
                });
            }

            if (!biomarker) {
                acc.unknownRecords.push(next);
                return acc;
            }

            if (acc.validRecords.has(biomarker.id)) {
                return acc;
            }

            const { unit, certainty } = findBestMatchingUnit(biomarker, next);

            acc.validRecords.set(biomarker.id, {
                ...next,
                id: biomarker.id,
                value: next.value,
                unit,
                certainty
            });

            return acc;
        },
        {
            validRecords: new Map<string, DetectedRecord>(),
            unknownRecords: [] as DetectedRecord[]
        }
    );

    return {
        validRecords: Array.from(validRecords).map(([, record]) => record),
        unknownRecords
    };
};

type FindBestMatchingUnitResult = { unit: string; certainty: number };

/**
 * Finds the best matching unit for a biomarker based on the parsed record.
 * First tries to find an exact match using isEqualUnit, then falls back to value-based detection.
 */
export const findBestMatchingUnit = (
    biomarker: BiomarkerModel,
    record: Pick<DetectedRecord, "unit" | "value">
): FindBestMatchingUnitResult => {
    const isEqualToUnitKey = isBiomarkerUnitKeyFactory(record.unit);
    // First try to find an exact match using isEqualUnit
    const exactMatch = biomarker.units.find(isEqualToUnitKey);

    if (exactMatch) {
        return { unit: exactMatch.id, certainty: 100 };
    }

    const DEFAULT_RESULT: FindBestMatchingUnitResult = {
        unit: "",
        certainty: 0
    };

    if (!biomarker.limits) {
        return DEFAULT_RESULT;
    }

    const value = record.value.level;

    // Check if value is a valid number
    if (typeof value !== "number" || isNaN(value)) {
        return DEFAULT_RESULT;
    }

    // Get all biomarker limits as a flat array
    if (biomarker.limits.length === 0) {
        return DEFAULT_RESULT;
    }

    // Find the best matching unit using reduce
    const result = biomarker.limits.reduce(
        (best, limit) => {
            // Skip if we already have an exact match
            if (best.unit && best.distance === 0) {
                return best;
            }

            // Check if value is within range (perfect match)
            if (value >= limit.min && value <= limit.max) {
                return { unit: limit.unitId, distance: 0 };
            }

            // Calculate distance from range
            const distance =
                value < limit.min ? limit.min - value : value - limit.max;

            // If this is a better match than our current best, update
            if (best.unit === undefined || distance < best.distance) {
                return { unit: limit.unitId, distance };
            }

            return best;
        },
        {
            unit: undefined as string | undefined,
            distance: Infinity
        }
    );

    if (!result.unit) {
        return DEFAULT_RESULT;
    }

    return { unit: result.unit, certainty: 80 };
};

export const isUncertainRecord = (record: DetectedRecord): boolean => {
    return record.certainty !== undefined && record.certainty < 100;
};
