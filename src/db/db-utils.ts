import { z } from "zod";
import { ERROR_CODE } from "../features/events/events-types";
import {
    GenderEnum,
    genderSchema,
    HeightUnitEnum,
    heightUnitSchema,
    WeightUnitEnum,
    weightUnitSchema
} from "./db-schemas";

class QueryError extends Error {
    constructor(
        message: string,
        public code: ERROR_CODE,
        public payload?: unknown
    ) {
        super(message);
    }

    toJSON() {
        return {
            message: this.message,
            code: this.code,
            payload: this.payload
        };
    }

    toString() {
        return JSON.stringify(this.toJSON());
    }
}

type QueryConfig<TInput extends z.ZodType, TOutput extends z.ZodType> = {
    inputSchema: TInput;
    outputSchema: TOutput;
    handler: (params: {
        input: z.infer<TInput>;
    }) => Promise<z.infer<TOutput> | undefined>;
};

export const query = <TInput extends z.ZodType, TOutput extends z.ZodType>({
    handler,
    inputSchema,
    outputSchema
}: QueryConfig<TInput, TOutput>) => {
    return async (
        input: z.infer<TInput>
    ): Promise<z.infer<TOutput> | undefined> => {
        try {
            const validatedInput = inputSchema.safeParse(input);

            if (!validatedInput.success) {
                throw new QueryError(
                    "[DB] Invalid query input",
                    ERROR_CODE.QUERY_INPUT_ERROR,
                    validatedInput.error.errors
                );
            }

            const result = await handler({ input: validatedInput.data });
            const validatedOutput = outputSchema.nullish().safeParse(result);

            if (!validatedOutput.success) {
                throw new QueryError(
                    "[DB] Invalid query output",
                    ERROR_CODE.QUERY_OUTPUT_ERROR,
                    validatedOutput.error.errors
                );
            }

            return validatedOutput.data;
        } catch (error) {
            const customError =
                error instanceof QueryError
                    ? error
                    : new QueryError(
                          "[DB] Unknown query error",
                          ERROR_CODE.QUERY_ERROR,
                          error
                      );

            console.error(customError.toJSON());
            throw customError;
        }
    };
};

export const isWeightUnitEnum = (unit: unknown): unit is WeightUnitEnum => {
    return weightUnitSchema.safeParse(unit).success;
};

export const isHeightUnitEnum = (unit: unknown): unit is HeightUnitEnum => {
    return heightUnitSchema.safeParse(unit).success;
};

export const isGenderEnum = (gender: unknown): gender is GenderEnum => {
    return genderSchema.safeParse(gender).success;
};
