import { AnyZodObject } from "zod";

export const parseItemFactory = (schema: AnyZodObject) => {
    return (item: unknown) => {
        const result = schema
            .omit({
                syncStatus: true
            })
            .safeParse(item);

        if (!result.success) {
            console.warn(
                `[parseItemFactory] Failed to parse item: ${JSON.stringify(result.error.issues)}`
            );
            return undefined;
        }

        return result.data;
    };
};
