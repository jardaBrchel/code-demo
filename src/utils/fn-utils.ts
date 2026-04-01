import { MutableRefObject } from "react";

// prevents multiple calls at the same time to the same function
export const withSingleProgressGuard =
    (callback: () => Promise<void>, inProgressRef: MutableRefObject<boolean>) =>
    async () => {
        if (!inProgressRef.current) {
            inProgressRef.current = true;
            await callback();
            inProgressRef.current = false;
        }
    };
