import { db } from "../../db/db";
import { useCachedLiveQuery } from "../../db/db-cache/useCachedLiveQuery";

export const useMembershipProducts = () => {
    const products = useCachedLiveQuery(() => db.membershipProducts.toArray());
    return products;
};
