import { Table, UpdateSpec } from "dexie";
import { db } from "../db";
import { getAuthToken } from "../db-queries";
import { syncStatusSchema } from "../db-schemas";

const logFactory =
    (table: string, action: "PUSH" | "PULL") =>
    (message: string, ...args: unknown[]) => {
        console.log(
            `[DB-SYNC][${table.toLocaleUpperCase()}][${action}] ${message}`,
            ...args
        );
    };

export const tableInfoFactory = (tableId: string) => {
    return {
        getLastPullAt: async () => {
            const tableInfo = await db.__tableInfo.get(tableId);
            try {
                return tableInfo?.lastPullAt
                    ? new Date(String(tableInfo.lastPullAt)).toISOString()
                    : undefined;
            } catch (error) {
                return undefined;
            }
        },
        setLastPullAt: async (value: string) => {
            try {
                return db.__tableInfo.put({
                    id: tableId,
                    lastPullAt: new Date(value).toISOString()
                });
            } catch (error) {
                return undefined;
            }
        }
    };
};

type PushResultAcceptedItem<T, K> = {
    id: K;
    updatedAt: string;
    upstream?: UpdateSpec<T>;
};

type PushResultRejectedItem<K> = {
    id: K;
    error: Error;
};

type PushResult<T, K> = {
    accepted: PushResultAcceptedItem<T, K>[];
    rejected: PushResultRejectedItem<K>[];
};

export interface PushInBatchesOptions<T, K> {
    table: Table<T, K>;
    getItemId: (item: T) => K;
    pushBatch: (records: T[]) => Promise<PushResult<T, K>>;
    batchSize?: number;
    maxRetries?: number;
    retryDelay?: number;
}

/**
 * Push data to the server in batches.
 * When a batch is pushed, the items are marked as pushed so they are not pushed again.
 * If the push fails, it will be retried up to maxRetries times with a delay of retryDelay * 2^attempt.
 */
export async function pushInBatches<T, K>({
    table,
    getItemId,
    pushBatch,
    batchSize = 50,
    maxRetries = 3,
    retryDelay = 500
}: PushInBatchesOptions<T, K>) {
    // we cannot push without an auth token
    const authToken = await getAuthToken();

    if (!authToken) {
        console.log("No auth token found, skipping push");
        return;
    }

    const log = logFactory(table.name, "PUSH");

    const delay = (attempt: number) => {
        const delayTime = retryDelay * Math.pow(2, attempt - 1);
        log(`Retrying in ${delayTime}ms...`);
        return new Promise((resolve) => setTimeout(resolve, delayTime));
    };

    const pushedIds = new Set<K>();
    let finished = false;

    while (!finished) {
        const pendingItems = await table
            .where("syncStatus")
            .equals(syncStatusSchema.enum.pending)
            .and((item) => !pushedIds.has(getItemId(item)))
            .limit(batchSize)
            .toArray();

        if (pendingItems.length === 0) {
            log(`No pending items found`);
            finished = true;
            break;
        }

        log(`Pushing ${pendingItems.length} items`, pendingItems);

        // Mark the items as pushed so they are not pushed again in the next batch
        pendingItems.forEach((item) => pushedIds.add(getItemId(item)));

        for (let attempt = 1; attempt <= maxRetries; attempt++) {
            try {
                const { accepted, rejected } = await pushBatch(pendingItems);

                if (accepted.length > 0) {
                    const updates = accepted.map((item) => ({
                        key: item.id,
                        changes: {
                            ...(item.upstream ?? {}),
                            syncStatus: syncStatusSchema.enum.pushed
                        } as unknown as UpdateSpec<T>
                    }));

                    await table.bulkUpdate(updates);
                    log(`${accepted.length} item(s) pushed successfully.`);
                }

                if (rejected.length > 0) {
                    log(
                        `${rejected.length} item(s) failed and will be retried later.`
                    );
                }

                break; // batch done, whether some failed or not
            } catch (err) {
                log(`Attempt ${attempt} failed:`, { error: err });
                if (attempt < maxRetries) {
                    await delay(attempt);
                } else {
                    log(`Giving up after ${maxRetries} retries.`);
                    finished = true;
                    throw err; // Re-throw the error after all retries are exhausted
                }
            }
        }

        log(`Completed pushing ${pendingItems.length} items`);
    }
}

/**
 * The props for the pullBatch function.
 * @param offset - The offset to pull the items from.
 * @param limit - The limit of items to pull.
 * @param since - The since date to pull the items from.
 */
type PullBatchFnProps = {
    offset: number;
    limit: number;
    since?: string;
};

/**
 * Pull data from the server in batches. Last-write-wins strategy is used to update the local table.
 * If the pull fails, it will be retried up to maxRetries times with a delay of retryDelay * 2^attempt.
 * Each successfull pull is tracked with a user flag. The flag is used to pull only the items that have been updated since the last successful pull.
 */
export interface PullInBatchesOptions<T, K> {
    table: Table<T, K>;
    getItemId: (item: T) => K;
    getItemUpdatedAt: (item: T) => string | undefined;
    pullBatch: (
        props: PullBatchFnProps
    ) => Promise<{ items: T[]; hasMore: boolean }>;
    batchSize?: number;
    maxRetries?: number;
    retryDelay?: number;
}

export async function pullInBatches<T, K>({
    table,
    getItemId,
    getItemUpdatedAt,
    pullBatch,
    batchSize = 100,
    maxRetries = 3,
    retryDelay = 500
}: PullInBatchesOptions<T, K>) {
    const now = new Date().toISOString();
    const log = logFactory(table.name, "PULL");
    const tblInfo = tableInfoFactory(table.name);

    const delay = (attempt: number) => {
        const delayTime = retryDelay * Math.pow(2, attempt - 1);
        log(`Retrying in ${delayTime}ms...`);
        return new Promise((resolve) => setTimeout(resolve, delayTime));
    };

    /**
     * Update the local table with the remote items. Uses last-write-wins strategy.
     * @param remoteItems - The remote items to update the local table with
     */
    const updateLocalTable = async (remoteItems: T[]) => {
        const remoteItemsIds = remoteItems.map(getItemId).filter(Boolean);

        const localItems = (await table
            .bulkGet(remoteItemsIds)
            .then((localItem) => localItem.filter(Boolean))) as T[];

        const localItemsMap = new Map(
            localItems.map((item) => [getItemId(item), item])
        );

        const itemsToPut = remoteItems.map((remoteItem) => {
            const localItem = localItemsMap.get(getItemId(remoteItem));

            // If the item doesn't exist in the local table, we use the remote item
            if (!localItem) {
                return {
                    ...remoteItem,
                    syncStatus: syncStatusSchema.enum.pulled
                };
            }

            const localUpdatedAt = new Date(getItemUpdatedAt(localItem) ?? 0);
            const remoteUpdatedAt = new Date(getItemUpdatedAt(remoteItem) ?? 0);

            // If the local item is newer than the remote item, we use the local item and mark it as pending
            if (localUpdatedAt > remoteUpdatedAt) {
                return {
                    ...localItem,
                    syncStatus: syncStatusSchema.enum.pending
                };
            }

            // If the local item is older than the remote item, we override the local item with the remote item and mark it as pulled
            return {
                ...localItem, // IMPORTANT: we need to use local item as a base to prevent losing params that are not synced
                ...remoteItem,
                syncStatus: syncStatusSchema.enum.pulled
            };
        });

        await table.bulkPut(itemsToPut);
    };

    // Get the last pull flag
    const lastPullAt = await tblInfo.getLastPullAt();

    let offset = 0;
    let hasMore = true;

    while (hasMore) {
        let success = false;
        let attempt = 1;

        while (!success && attempt <= maxRetries) {
            try {
                const { items: remoteItems, hasMore: hasMoreOnServer } =
                    await pullBatch({
                        offset,
                        limit: batchSize,
                        since: lastPullAt
                    });

                if (remoteItems.length > 0) {
                    await updateLocalTable(remoteItems);
                }

                hasMore = hasMoreOnServer;
                offset += remoteItems.length;
                success = true;
            } catch (error) {
                log(`Attempt ${attempt} failed:`, { error });

                if (attempt < maxRetries) {
                    await delay(attempt);
                    attempt++;
                } else {
                    log(`Giving up after ${maxRetries} retries.`);
                    throw error; // Re-throw the error after all retries are exhausted
                }
            }
        }
    }

    if (!lastPullAt || offset > 0) {
        // we need to set the last pull at only if we pulled at least one item
        // to prevent race condition when pulling and pushing at the same time
        await tblInfo.setLastPullAt(now);
    }

    log(`Completed pulling ${offset} items`);
}

let isSynchronizing = false;

interface SynchronizeProps {
    tasks: Array<() => Promise<void>>;
}

export async function synchronize({ tasks }: SynchronizeProps) {
    if (isSynchronizing) {
        return;
    }

    isSynchronizing = true;

    const promises: Promise<void>[] = [];

    for (const task of tasks) {
        promises.push(task());
    }

    await Promise.all(promises);

    isSynchronizing = false;
}
