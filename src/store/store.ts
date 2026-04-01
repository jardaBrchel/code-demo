import { PickedFile } from "@capawesome/capacitor-file-picker";
import { Storage } from "@ionic/storage";
import { v4 as uuidv4 } from "uuid";
import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";
import {
    BIOMARKER_USAGE_COUNT_KEY,
    PURCHASE_IDS,
    RECORDS_KEY,
    USER_KEY
} from "../config";
import { StoreProduct } from "../features/memberships/memberships-types";
import { SurveyStatus } from "../features/surveys/surveys-types";

/**
 * @deprecated Use UserFlagModel instead (membership_flag1, membership_flag2, etc.)
 */
export type StoreMembershipFlags = {
    flag1: boolean;
    flag2: boolean;
};

/** @deprecated use UserModel instead */
export type StoreUser = {
    id: string;
    name: string;
    birthDate?: string;
    gender?: "male" | "female" | "other";
    weight?: number;
    weightUnits?: "kg" | "lbs";
    height?: number;
    heightUnits?: string;
    isPremium?: boolean;
    platform?: string;
    language?: string;
    createdAt?: string;
    updatedAt?: string;
    firebaseId?: string;
    registrationType?: string;
    timeZone?: string;
    jwtToken?: string; // Added to store the JWT token
};

/** @deprecated Use BiomarkerRecordModel instead */
export type StoreBiomarkerRecord = {
    id?: string; // UUID
    addedAt: string; // ISO Date
    unit: string;
    biomarkerId: string; // Biomarker ID
    value: number | Array<{ id: string; value: number }>; // Value - can be number or array, like for sys/dia pressures
    valueOperator?: ">" | "<" | "=";
    createdAt?: string; // ISO string Date
};

/** @deprecated use db instead */
type StoreMembershipProducts = {
    [key in (typeof PURCHASE_IDS)[keyof typeof PURCHASE_IDS]]: StoreProduct;
};

/** @deprecated use db instead */
type StoreState = {
    isMigrating: boolean;
    lastMigrationAt: Date | undefined;
    surveys: Record<string, { status: SurveyStatus }>;
    pickedFiles: Record<string, PickedFile>;
    /** @deprecated use db instead */
    records: StoreBiomarkerRecord[];
    /** @deprecated use db instead */
    storage: Storage | undefined;
    /** @deprecated use db instead */
    locale: string;
    /** @deprecated use db instead */
    user: StoreUser | undefined;
    initStorage: () => Promise<void>;
    /** @deprecated use db instead */
    removeUser: () => void;
    /** @deprecated use db instead */
    membershipProducts: StoreMembershipProducts;
    /** @deprecated use db instead */
    membershipFlags: StoreMembershipFlags;
    /** @deprecated use db instead */
    biomarkerParserUsageCount: number;
};

/** @deprecated use db instead */
const useStore = create<StoreState>()(
    devtools(
        persist(
            (set, get) => ({
                isMigrating: false,
                lastMigrationAt: undefined,
                surveys: {},
                pickedFiles: {},
                records: [],
                activeBiomarkers: [],
                locale: "en-US",
                storage: undefined,
                user: undefined,
                config: {
                    apiUrl: ""
                },
                membershipProducts: {} as StoreMembershipProducts,
                membershipFlags: {
                    flag1: false,
                    flag2: false
                } as StoreMembershipFlags,
                biomarkerParserUsageCount: 0,
                /** @deprecated use db instead */
                initStorage: async () => {
                    const newStore = new Storage({
                        name: "aacdb"
                    });
                    const store = await newStore.create();
                    set({ storage: store });

                    const storedRecords: StoreBiomarkerRecord[] =
                        (await store.get(RECORDS_KEY)) || [];
                    set({ records: storedRecords });

                    const storedUser: StoreUser = await store.get(USER_KEY);
                    set({ user: storedUser });

                    const storedCount: number = await store.get(
                        BIOMARKER_USAGE_COUNT_KEY
                    );
                    set({ biomarkerParserUsageCount: storedCount || 0 });
                },
                /** @deprecated use db instead */
                removeUser: () => {
                    set((state) => ({
                        ...state,
                        user: undefined
                    }));

                    get().storage?.set(USER_KEY, undefined);
                }
            }),
            {
                name: "records-storage" // name of the item in storage (localStorage/sessionStorage)
            }
        )
    )
);

/**
 * Retrieves picked file from the store
 * based on the given file id
 */
export const getPickedFile = (fileId: string): PickedFile | null => {
    return useStore.getState().pickedFiles[fileId] || null;
};

/**
 * Puts picked file into the store
 */
export const stashPickedFile = (file: PickedFile) => {
    const fileId = uuidv4();

    useStore.setState((state) => {
        // NOTE: changing the state directly does not trigger a re-render because we do not use immer (https://zustand.docs.pmnd.rs/integrations/immer-middleware)
        // if we need some component to react to this change we need to use immer or return new state object here
        state.pickedFiles[fileId] = file;
        return state;
    });

    return fileId;
};

/**
 * Removes & retrieves picked file from the store
 * based on the given file id
 */
export const popPickedFile = (fileId: string) => {
    const file = getPickedFile(fileId);

    useStore.setState((state) => {
        // NOTE: changing the state directly does not trigger a re-render because we do not use immer (https://zustand.docs.pmnd.rs/integrations/immer-middleware)
        // if we need some component to react to this change we need to use immer or return new state object here
        delete state.pickedFiles[fileId];
        return state;
    });

    return file;
};

export const setSurveyLocalStatus = (
    surveyKey: string,
    status: SurveyStatus
) => {
    useStore.setState((state) => ({
        ...state,
        surveys: {
            ...state.surveys,
            [surveyKey]: { ...state.surveys[surveyKey], status }
        }
    }));
};

export const useSurveyLocalStatus = (surveyKey: string) => {
    return useStore((state) => state.surveys[surveyKey]?.status);
};

export const getIsMigrating = () => {
    const isMigrating = useStore.getState().isMigrating;
    return isMigrating;
};

export const setIsMigrating = (isMigrating: boolean) => {
    // NOTE: changing the state directly does not trigger a re-render because we do not use immer (https://zustand.docs.pmnd.rs/integrations/immer-middleware)
    // if we need some component to react to this change we need to use immer or return new state object here
    // NOTE_2: we have no component that should react to this change right now so we can keep it as is for now
    // anyway we will remove this whole migration thing in the future
    useStore.setState((state) => {
        state.isMigrating = isMigrating;
        return state;
    });
};

export const getLastMigrationAt = () => {
    const lastMigrationAt = useStore.getState().lastMigrationAt;
    return lastMigrationAt;
};

export const setLastMigrationAt = (lastMigrationAt: Date) => {
    useStore.setState((state) => {
        // NOTE: changing the state directly does not trigger a re-render because we do not use immer (https://zustand.docs.pmnd.rs/integrations/immer-middleware)
        // if we need some component to react to this change we need to use immer or return new state object here
        state.lastMigrationAt = lastMigrationAt;
        return state;
    });
};

/** @deprecated use db instead */
export const getStoreUser = () => useStore.getState().user;

/** @deprecated use db instead */
export const useStoreUser = () => {
    const user = useStore((state) => state.user);
    return user;
};

/** @deprecated use db instead */
export const getStoreBiomarkersRecords = () => {
    const records = useStore.getState().records;
    return records;
};

/** @deprecated use db instead */
export const getMembershipFlags = () => {
    const flags = useStore.getState().membershipFlags;
    return flags;
};

/** @deprecated use db instead */
export const getStoreMembershipProducts = () => {
    const products = useStore.getState().membershipProducts;
    return products;
};

/** @deprecated use db instead */
export const getStoreBiomarkerUsageFlag = () => {
    const flags = useStore.getState().biomarkerParserUsageCount;
    return flags;
};

export default useStore;
