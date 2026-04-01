import {
    UserFlagPayloadTypeEnum,
    userFlagPayloadTypeEnum
} from "./users-flags-db-schemas";

export const isFlagPayloadTypeEnum = (
    payloadType: unknown
): payloadType is UserFlagPayloadTypeEnum => {
    return userFlagPayloadTypeEnum.safeParse(payloadType).success;
};
