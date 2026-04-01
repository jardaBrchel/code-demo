import type { ReactNode } from "react";
import { SWRConfig, SWRConfiguration } from "swr";

const swrConfig: SWRConfiguration = {
    dedupingInterval: 2000
};

export const SWRProvider = ({ children }: { children: ReactNode }) => {
    return <SWRConfig value={swrConfig}>{children}</SWRConfig>;
};
