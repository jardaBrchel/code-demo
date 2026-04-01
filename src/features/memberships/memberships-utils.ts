import { upsertUserFlag } from "../users-flags/users-flags-db-queries";
import {
    userFlagIdEnum,
    userFlagPayloadTypeEnum
} from "../users-flags/users-flags-db-schemas";

export const getMembershipOffer = (productId: string) => {
    return CdvPurchase.store.get(productId)?.getOffer();
};

export const setMembershipsFlags = (type: number) => {
    upsertUserFlag({
        id: userFlagIdEnum.Enum.membership_flag1,
        payload: {
            type: userFlagPayloadTypeEnum.Enum.boolean,
            value: true
        }
    });

    if (type > 1) {
        upsertUserFlag({
            id: userFlagIdEnum.Enum.membership_flag2,
            payload: {
                type: userFlagPayloadTypeEnum.Enum.boolean,
                value: true
            }
        });
    }
};

export const resetMembershipsFlags = () => {
    upsertUserFlag({
        id: userFlagIdEnum.Enum.membership_flag1,
        payload: {
            type: userFlagPayloadTypeEnum.Enum.boolean,
            value: false
        }
    });

    upsertUserFlag({
        id: userFlagIdEnum.Enum.membership_flag2,
        payload: {
            type: userFlagPayloadTypeEnum.Enum.boolean,
            value: false
        }
    });
};
