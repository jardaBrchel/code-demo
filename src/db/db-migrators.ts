import { v4 as uuidv4 } from "uuid";
import { createBiomarkerRecord } from "../features/biomarkers/biomarkers-db-queries";
import { CreateBiomarkerRecordInput } from "../features/biomarkers/biomarkers-db-schemas";
import { BiomarkerId } from "../features/biomarkers/biomarkers-types";
import { encodeBloodPressureValue } from "../features/biomarkers/biomarkers-utils";
import { ERROR_CODE } from "../features/events/events-types";
import { trackError } from "../features/events/events-utils";
import { createMembershipProduct } from "../features/memberships/memberships-db-queries";
import { membershipProductPeriodSchema } from "../features/memberships/memberships-db-schemas";
import {
    getUserFlagById,
    upsertUserFlag
} from "../features/users-flags/users-flags-db-queries";
import { userFlagPayloadTypeEnum } from "../features/users-flags/users-flags-db-schemas";
import { upsertUser } from "../features/users/users-db-queries";
import { UserModel } from "../features/users/users-db-schemas";
import {
    getIsMigrating,
    getLastMigrationAt,
    getMembershipFlags,
    getStoreBiomarkersRecords,
    getStoreBiomarkerUsageFlag,
    getStoreMembershipProducts,
    getStoreUser,
    setIsMigrating,
    setLastMigrationAt,
    StoreBiomarkerRecord,
    StoreUser
} from "../store/store";
import { setAuthId } from "./db-queries";
import {
    genderSchema,
    heightUnitSchema,
    syncStatusSchema,
    weightUnitSchema
} from "./db-schemas";
import { isGenderEnum, isHeightUnitEnum, isWeightUnitEnum } from "./db-utils";

const toBiomarkerRecordInput = (
    source: StoreBiomarkerRecord
): CreateBiomarkerRecordInput => {
    const now = new Date();

    return {
        id: source.id ?? uuidv4(),
        biomarkerId: source.biomarkerId,
        unitId: source.unit,
        value: Array.isArray(source.value)
            ? source.value[0].value
            : source.value,
        createdAt: source.addedAt ?? now.toISOString(),
        updatedAt: source.addedAt ?? now.toISOString(),
        isArchived: false,
        syncStatus: syncStatusSchema.enum.pending
    };
};

export const migrateBiomarkerRecords = async () => {
    const biomarkersRecords = getStoreBiomarkersRecords();

    const getDedupedRecordId = (record: StoreBiomarkerRecord): string => {
        return `${record.biomarkerId}_${record.addedAt}`;
    };

    const getDedupedRecord = (
        newRecord: StoreBiomarkerRecord,
        existingRecord?: StoreBiomarkerRecord
    ) => {
        // if no existing record, return new record
        if (!existingRecord) {
            return newRecord;
        }

        // if existing record has the same value, return existing record
        if (existingRecord && existingRecord.value === newRecord.value) {
            return existingRecord;
        }

        const newRecordCreatedAt = new Date(
            newRecord.createdAt || newRecord.addedAt
        );
        const existingRecordCreatedAt = new Date(
            existingRecord.createdAt || existingRecord.addedAt
        );

        // if new record has a later createdAt, return new record
        if (newRecordCreatedAt > existingRecordCreatedAt) {
            return newRecord;
        }

        // if new record has an earlier createdAt, return existing record
        return existingRecord;
    };

    const dedupedRecords = biomarkersRecords
        .flatMap((record) => {
            if (
                Array.isArray(record.value) &&
                record.biomarkerId === BiomarkerId.BloodPressure
            ) {
                return {
                    ...record,
                    value: encodeBloodPressureValue(
                        record.value[0].value,
                        record.value[1].value
                    )
                };
            }

            // ignore others array values as it is invalid data anyway
            return Array.isArray(record.value) ? [] : [record];
        })
        .reduce(
            (acc, next) => {
                const dedupeId = getDedupedRecordId(next);
                acc[dedupeId] = getDedupedRecord(next, acc[dedupeId]);
                return acc;
            },
            {} as Record<string, StoreBiomarkerRecord>
        );

    const inputs = Object.values(dedupedRecords).map(toBiomarkerRecordInput);

    for (const input of inputs) {
        await createBiomarkerRecord(input);
    }
};

export const migrateUser = async (user: StoreUser) => {
    const userModel: UserModel = {
        id: user.id,
        name: user.name,
        gender: isGenderEnum(user.gender)
            ? user.gender
            : genderSchema.Enum.other,
        weight: user.weight ?? 0,
        weightUnits: isWeightUnitEnum(user.weightUnits)
            ? user.weightUnits
            : weightUnitSchema.Enum.kg,
        height: user.height ?? 0,
        heightUnits: isHeightUnitEnum(user.heightUnits)
            ? user.heightUnits
            : heightUnitSchema.Enum.cm,
        birthDate: user.birthDate ?? "",
        createdAt: user.createdAt ?? new Date().toISOString(),
        updatedAt: user.updatedAt ?? new Date().toISOString(),
        isArchived: false,
        syncStatus: "pending",
        weekStart: 1
    };

    const userId = await upsertUser(userModel);
    setAuthId(userId ?? "");
};

export const migrateUserFlags = async () => {
    const userId = getStoreUser()?.id;

    if (!userId) {
        return;
    }

    const membershipFlags = getMembershipFlags();

    for (const [key, value] of Object.entries(membershipFlags)) {
        await upsertUserFlag({
            id: `membership_${key}`,
            payload: {
                type: userFlagPayloadTypeEnum.Enum.boolean,
                value: value
            },
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            isArchived: false,
            syncStatus: "pending"
        });
    }

    const biomarkerUsageFlag = getStoreBiomarkerUsageFlag();

    await upsertUserFlag({
        id: "biomarker_parser_usage_count",
        payload: {
            type: userFlagPayloadTypeEnum.Enum.number,
            value: biomarkerUsageFlag
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isArchived: false,
        syncStatus: "pending"
    });
};

export const migrateMembershipProducts = async () => {
    const membershipProducts = getStoreMembershipProducts();

    for (const [key, value] of Object.entries(membershipProducts)) {
        await createMembershipProduct({
            ...value,
            period:
                key === "aac_premium_month"
                    ? membershipProductPeriodSchema.Enum.month
                    : membershipProductPeriodSchema.Enum.year,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        });
    }
};

const debug = (message: string, type: string, ...args: unknown[]) => {
    console.log(
        `[MIGRATIONS][${type}][${new Date().toISOString()}] ${message}`,
        ...args
    );
};

const isMigrationPrevented = (isMigrating: boolean, lastMigrationAt?: Date) => {
    // If migration is not running, it is not prevented
    if (!isMigrating) {
        return false;
    }

    if (!lastMigrationAt) {
        return false;
    }

    const lastMigrationDelta =
        new Date().getTime() - new Date(lastMigrationAt).getTime();

    return lastMigrationDelta < 10_000;
};

export enum MigrationFlagType {
    USER = "migration_user",
    BIOMARKER_RECORDS = "migration_biomarker_records",
    USER_FLAGS = "migration_user_flags",
    MEMBERSHIP_PRODUCTS = "migration_membership_products"
}

export enum MigrationStatus {
    STARTED = "started",
    COMPLETED = "completed",
    FAILED = "failed"
}

type RunAllMigrationsProps = {
    storeUser: StoreUser;
    onStatusChange: (status: MigrationStatus) => void;
};

export const runAllMigrations = async ({
    storeUser,
    onStatusChange
}: RunAllMigrationsProps) => {
    const isMigrating = getIsMigrating();
    const lastMigrationAt = getLastMigrationAt();

    if (isMigrationPrevented(isMigrating, lastMigrationAt)) {
        debug("SKIPPING, already IN_PROGRESS", "ALL");
        return;
    }

    setIsMigrating(true);
    setLastMigrationAt(new Date());

    debug("STARTED", "ALL");
    onStatusChange(MigrationStatus.STARTED);

    const trackMigration = async (
        type: MigrationFlagType,
        value: MigrationStatus
    ) =>
        upsertUserFlag({
            id: type,
            payload: {
                type: userFlagPayloadTypeEnum.Enum.string,
                value: value
            },
            isArchived: false,
            syncStatus: "pending",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        });

    const runMigration = async (
        type: MigrationFlagType,
        fn: () => Promise<void>
    ) => {
        // Check and run user migration
        const migrationFlag = await getUserFlagById(type);

        if (
            migrationFlag?.payload.value === MigrationStatus.STARTED ||
            migrationFlag?.payload.value === MigrationStatus.COMPLETED
        ) {
            debug(
                `SKIPPING -> already ${String(migrationFlag?.payload.value).toLocaleUpperCase()}`,
                type
            );
            return;
        }

        try {
            await trackMigration(type, MigrationStatus.STARTED);
            await fn();
            await trackMigration(type, MigrationStatus.COMPLETED);
            debug("COMPLETED", type);
        } catch (error) {
            debug("FAILED", type, error);

            await trackMigration(type, MigrationStatus.FAILED);
            throw error;
        }
    };

    try {
        const promises = [
            runMigration(MigrationFlagType.USER, async () => {
                await migrateUser(storeUser);
            }),
            runMigration(MigrationFlagType.BIOMARKER_RECORDS, async () => {
                await migrateBiomarkerRecords();
            }),
            runMigration(MigrationFlagType.USER_FLAGS, async () => {
                await migrateUserFlags();
            }),
            runMigration(MigrationFlagType.MEMBERSHIP_PRODUCTS, async () => {
                await migrateMembershipProducts();
            })
        ];

        await Promise.all(promises);

        onStatusChange(MigrationStatus.COMPLETED);
    } catch (error) {
        trackError({
            code: ERROR_CODE.MIGRATION_FAILED,
            payload: error
        });
    } finally {
        setIsMigrating(false);
    }
};
