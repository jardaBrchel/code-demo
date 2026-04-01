import { db } from "../../db/db";
import { SyncTaskFn } from "../../db/db-sync/db-sync-types";
import { pullInBatches, pushInBatches } from "../../db/db-sync/db-sync-utils";
import {
    fetchApiGet,
    fetchApiPost,
    getPaginatedResponse
} from "../../server/api";
import { parseItemFactory } from "../common/utils/parseItemFactory";
import {
    BiomarkerModel,
    BiomarkerRecordModel,
    biomarkerRecordSchema
} from "./biomarkers-db-schemas";
import { parseBiomarker } from "./biomarkers-utils";

/**
 * Pull biomarkers from the server
 */
export const pullBiomarkers: SyncTaskFn = async ({ force = false }) =>
    pullInBatches({
        table: db.biomarkers,
        getItemId: (item) => item.id,
        getItemUpdatedAt: (item) => item.updatedAt,
        pullBatch: async ({ offset, limit, since }) => {
            const response = await fetchApiGet("/biomarkers/pull", {
                queryParams: {
                    since: force ? undefined : since,
                    offset,
                    limit
                }
            });

            const { items, hasMore } = getPaginatedResponse(response);

            return {
                items: items
                    .map(parseBiomarker)
                    .filter(Boolean) as BiomarkerModel[],
                hasMore
            };
        }
    });

/**
 * Push biomarker records to the server
 */
export const pushBiomarkerRecords: SyncTaskFn = async () =>
    pushInBatches({
        table: db.biomarkerRecords,
        getItemId: (item) => item.id,
        pushBatch: async (batch) => {
            const response = await fetchApiPost("/biomarkers-records/push", {
                body: JSON.stringify({ items: batch })
            });
            return {
                accepted: response.accepted || [],
                rejected: response.rejected || []
            };
        }
    });

/**
 * Pull biomarker records from the server
 */
export const pullBiomarkerRecords: SyncTaskFn = async ({ force = false }) =>
    pullInBatches({
        table: db.biomarkerRecords,
        getItemId: (item) => item.id,
        getItemUpdatedAt: (item) => item.updatedAt,
        pullBatch: async ({ offset, limit, since }) => {
            const response = await fetchApiGet("/biomarkers-records/pull", {
                queryParams: {
                    since: force ? undefined : since,
                    offset,
                    limit
                }
            });

            const { items, hasMore } = getPaginatedResponse(response);

            return {
                items: items
                    .map(parseItemFactory(biomarkerRecordSchema))
                    .filter(Boolean) as BiomarkerRecordModel[],
                hasMore
            };
        }
    });
