import { z } from "zod";
import { FEATURES_SURVEY_KEY } from "../../config";
import { fetchApiGet, fetchApiPost } from "../../server/api";
import { getCurrentUser } from "../users/users-db-queries";

const translationSchema = z.record(z.string());

export type TranslationSchema = z.infer<typeof translationSchema>;

const answerSchema = z.object({
    id: z.number(),
    survey_id: z.number(),
    question_id: z.number(),
    user_id: z.string(),
    value: z.coerce.string()
});

export type AnswerSchema = z.infer<typeof answerSchema>;

const questionOptionSchema = z.object({
    id: z.number(),
    label: translationSchema,
    order: z.number(),
    value: z.coerce.string()
});

const questionSchema = z.object({
    id: z.number(),
    survey_id: z.number(),
    options_list_id: z.number().nullish(),
    is_active: z.coerce.boolean(),
    is_optional: z.coerce.boolean().default(false),
    order: z.number(),
    title: translationSchema,
    description: translationSchema.nullish(),
    icon: z.string().nullish(),
    optionsList: z
        .object({
            id: z.number(),
            name: z.string(),
            optionsListItems: z.array(questionOptionSchema)
        })
        .nullish()
});

export type QuestionSchema = z.infer<typeof questionSchema>;

const getSurveyResponseSchema = z.object({
    id: z.number(),
    key: z.string(),
    title: translationSchema.nullish(),
    description: translationSchema.nullish(),
    answers: z.array(answerSchema),
    questions: z.array(questionSchema),
    status: z.enum(["ANSWERED", "PARTIALLY_ANSWERED", "UNANSWERED"])
});

export type GetSurveyResponse = z.infer<typeof getSurveyResponseSchema>;

/**
 * Invokes api call to fetch survey data
 */
export const getSurvey = async (
    key = FEATURES_SURVEY_KEY
): Promise<GetSurveyResponse | null> => {
    const user = await getCurrentUser();
    const response = await fetchApiGet(`/surveys/${key}?user_id=${user?.id}`);
    const parsedResponse = getSurveyResponseSchema.safeParse(response);

    if (!parsedResponse.success) {
        console.error("Invalid survey response", parsedResponse.error.errors);
        return null;
    }

    return parsedResponse.data;
};

const submitSurveyInputSchema = z.object({
    survey_id: z.coerce.number(),
    user_id: z.coerce.string(),
    answers: z.record(z.coerce.string()),
    updateOnDuplicates: z.boolean().default(true).optional()
});

export type SubmitSurveyInput = z.infer<typeof submitSurveyInputSchema>;

/**
 * Submits survey data
 */
export const submitSurvey = async (key: string, input: SubmitSurveyInput) => {
    try {
        const response = await fetchApiPost(`/surveys/${key}/submit`, {
            body: JSON.stringify(input)
        });

        return response;
    } catch (error) {
        console.error("Invalid submit survey response", error);
        return false;
    }
};

const getSurveyStatusResponseSchema = z.object({
    status: z.enum(["ANSWERED", "PARTIALLY_ANSWERED", "UNANSWERED"])
});

type GetSurveyProps = {
    userId: string;
    key: string;
};

export const getSurveyStatus = async ({ key, userId }: GetSurveyProps) => {
    try {
        const response = await fetchApiGet(
            `/surveys/${key}/status?user_id=${userId}`
        );
        const parsedResponse =
            getSurveyStatusResponseSchema.safeParse(response);

        if (!parsedResponse.success) {
            console.error(
                "Invalid response from API",
                parsedResponse.error.errors
            );
            return "UNANSWERED";
        }

        return parsedResponse.data.status;
    } catch (error) {
        console.error("Error fetching survey status:", error);
        return "ERROR";
    }
};
