import { z } from "zod";
import { getLocale } from "../../db/db-queries";
import { fetchApiPost } from "../../server/api";
import { ERROR_CODE } from "../events/events-types";
import { trackError } from "../events/events-utils";

const recordValueOperatorEnum = z.enum(["<", ">", "="]);
const recordValueSchema = z.object({
    level: z.number(),
    operator: recordValueOperatorEnum
});

export const detectedRecordSchema = z.object({
    id: z.string(),
    name: z.string().optional(),
    value: recordValueSchema,
    unit: z.string(),
    certainty: z.number().optional()
});

export type DetectedRecord = z.infer<typeof detectedRecordSchema>;

const detectBiomarkersResponseSchema = z.object({
    message: z.string().optional(),
    date: z.string().optional(),
    records: z
        .array(z.any())
        .transform((biomarkers) =>
            biomarkers.filter((biomarker) => {
                const parseResult = detectedRecordSchema.safeParse(biomarker);

                if (!parseResult.success) {
                    trackError({
                        code: ERROR_CODE.BIOMARKER_PARSE_FAILED,
                        payload: { biomarker, issues: parseResult.error.issues }
                    });
                }

                return parseResult.data;
            })
        )
        .pipe(z.array(detectedRecordSchema))
});

export type DetectBiomarkersResponse = Omit<
    z.infer<typeof detectBiomarkersResponseSchema>,
    "values"
> & { records: DetectedRecord[] };

export type DetectBiomarkersDataSource = { text: string; images: string[] };

/**
 * Invokes api call to detect biomarkers from text or base64 image
 * @param source text or base64 image
 * @returns
 */
export const detectBiomarkerRecords = async (
    source: DetectBiomarkersDataSource
): Promise<DetectBiomarkersResponse> => {
    const locale = await getLocale();
    const response = await fetchApiPost("/records/parse", {
        body: JSON.stringify({
            source,
            language: locale
        })
    });

    const parsedResponse = detectBiomarkersResponseSchema.safeParse(response);

    if (!parsedResponse.success) {
        throw new Error("Invalid response");
    }
    return parsedResponse.data;
};

export const addFavouriteBiomarker = async (
    biomarkerId: string
): Promise<void> => {
    const response = await fetchApiPost("/biomarkers/add-favourite", {
        body: JSON.stringify({ biomarkerId })
    });

    return response;
};

export const removeFavouriteBiomarker = async (
    biomarkerId: string
): Promise<void> => {
    const response = await fetchApiPost("/biomarkers/remove-favourite", {
        body: JSON.stringify({ biomarkerId })
    });

    return response;
};

export const pushRecommendedBiomarkers = async (
    biomarkerIds: string[]
): Promise<void> => {
    const response = await fetchApiPost("/biomarkers/recommended/push", {
        body: JSON.stringify({ biomarkerIds })
    });

    return response;
};
