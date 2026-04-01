import Dexie, { Table } from "dexie";
import { AiSummaryModel } from "../features/ai-summaries/ai-summaries-db-schemas";
import {
    BiomarkerModel,
    BiomarkerRecordModel
} from "../features/biomarkers/biomarkers-db-schemas";
import {
    DisclaimerAcceptanceModel,
    DisclaimerModel
} from "../features/disclaimers/disclaimers-db-schemas";
import {
    InterventionActivityModel,
    InterventionModel,
    InterventionNotificationModel,
    InterventionPlanModel
} from "../features/interventions/interventions-db-schemas";
import { MembershipProductModel } from "../features/memberships/memberships-db-schemas";
import { UserFlagModel } from "../features/users-flags/users-flags-db-schemas";
import { UserModel } from "../features/users/users-db-schemas";
import { XpSummaryDbModel } from "../features/xp/xp-db-schemas";

export type DbContext = {
    id: string;
    value: unknown;
};

export type TableInfo = {
    id: string;
    lastPullAt: string;
};

class AppDatabase extends Dexie {
    __ctx!: Table<DbContext>;
    __tableInfo!: Table<TableInfo>;
    aiSummaries!: Table<AiSummaryModel>;
    biomarkerRecords!: Table<BiomarkerRecordModel>;
    biomarkers!: Table<BiomarkerModel>;
    disclaimers!: Table<DisclaimerModel>;
    disclaimerAcceptances!: Table<DisclaimerAcceptanceModel>;
    interventions!: Table<InterventionModel>;
    interventionPlans!: Table<InterventionPlanModel>;
    interventionActivities!: Table<InterventionActivityModel>;
    interventionNotifications!: Table<InterventionNotificationModel>;
    membershipProducts!: Table<MembershipProductModel>;
    users!: Table<UserModel>;
    usersFlags!: Table<UserFlagModel>;
    xpSummaries!: Table<XpSummaryDbModel>;

    constructor() {
        super("aac-db-dexie");

        this.version(1).stores({
            // specify only indexes = fields that are used in queries (where, orderBy, etc)
            __ctx: "id",
            __tableInfo: "id",
            biomarkerRecords:
                "id, biomarkerId, userId, isArchived, updatedAt, syncStatus",
            biomarkers: "id, updatedAt, syncStatus",
            membershipProducts: "id, period, updatedAt, syncStatus",
            users: "id, updatedAt, syncStatus",
            usersFlags: "id, type, updatedAt, syncStatus"
        });

        // update db schema by versioning
        // @see https://dexie.org/docs/Tutorial/Design#database-versioning
        this.version(2).stores({
            __ctx: "id",
            __tableInfo: "id",
            biomarkerRecords:
                "id, biomarkerId, userId, isArchived, updatedAt, syncStatus",
            biomarkers: "id, updatedAt, syncStatus",
            membershipProducts: "id, period, updatedAt, syncStatus",
            users: "id, updatedAt, syncStatus",
            usersFlags: "id, type, updatedAt, syncStatus",
            // new tables
            interventions: "id, category, isActive, updatedAt, syncStatus",
            interventionPlans:
                "id, interventionId, userId, status, createdAt, updatedAt, syncStatus",
            interventionActivities:
                "id, interventionsPlanId, createdAt, updatedAt, syncStatus",
            interventionNotifications:
                "id, interventionsPlanId, time, date, dayOfWeek, createdAt, updatedAt, syncStatus"
        });

        this.version(3).stores({
            __ctx: "id",
            __tableInfo: "id",
            biomarkerRecords:
                "id, biomarkerId, userId, isArchived, updatedAt, syncStatus",
            biomarkers: "id, updatedAt, syncStatus",
            membershipProducts: "id, period, updatedAt, syncStatus",
            users: "id, updatedAt, syncStatus",
            usersFlags: "id, type, updatedAt, syncStatus",
            interventions: "id, category, isActive, updatedAt, syncStatus",
            interventionPlans:
                "id, interventionId, userId, status, createdAt, updatedAt, syncStatus",
            interventionActivities:
                "id, interventionsPlanId, createdAt, updatedAt, syncStatus",
            interventionNotifications:
                "id, interventionsPlanId, time, date, dayOfWeek, createdAt, updatedAt, syncStatus",
            // new disclaimers tables
            disclaimers: "id, type, updatedAt, syncStatus",
            disclaimerAcceptances:
                "id, disclaimerId, userId, acceptedAt, updatedAt, syncStatus"
        });

        this.version(4).stores({
            __ctx: "id",
            __tableInfo: "id",
            biomarkerRecords:
                "id, biomarkerId, userId, isArchived, updatedAt, syncStatus",
            biomarkers: "id, updatedAt, syncStatus",
            membershipProducts: "id, period, updatedAt, syncStatus",
            users: "id, updatedAt, syncStatus",
            usersFlags: "id, type, updatedAt, syncStatus",
            interventions: "id, category, isActive, updatedAt, syncStatus",
            interventionPlans:
                "id, interventionId, userId, status, createdAt, updatedAt, syncStatus",
            interventionActivities:
                "id, interventionsPlanId, createdAt, updatedAt, syncStatus",
            interventionNotifications:
                "id, interventionsPlanId, time, date, dayOfWeek, createdAt, updatedAt, syncStatus",
            disclaimers: "id, type, updatedAt, syncStatus",
            disclaimerAcceptances:
                "id, disclaimerId, userId, acceptedAt, updatedAt, syncStatus",
            // new ai summaries table
            aiSummaries: "id, userId, type, updatedAt, syncStatus"
        });

        this.version(5).stores({
            __ctx: "id",
            __tableInfo: "id",
            biomarkerRecords:
                "id, biomarkerId, userId, isArchived, updatedAt, healthSourceId, sourcePlatform, syncStatus",
            biomarkers: "id, updatedAt, syncStatus",
            membershipProducts: "id, period, updatedAt, syncStatus",
            users: "id, updatedAt, syncStatus",
            usersFlags: "id, type, updatedAt, syncStatus",
            interventions: "id, category, isActive, updatedAt, syncStatus",
            interventionPlans:
                "id, interventionId, userId, status, createdAt, updatedAt, syncStatus",
            interventionActivities:
                "id, interventionsPlanId, createdAt, updatedAt, syncStatus",
            interventionNotifications:
                "id, interventionsPlanId, time, date, dayOfWeek, createdAt, updatedAt, syncStatus",
            disclaimers: "id, type, updatedAt, syncStatus",
            disclaimerAcceptances:
                "id, disclaimerId, userId, acceptedAt, updatedAt, syncStatus",
            // new ai summaries table
            aiSummaries: "id, userId, type, updatedAt, syncStatus"
        });

        this.version(6).stores({
            __ctx: "id",
            __tableInfo: "id",
            biomarkerRecords:
                "id, biomarkerId, userId, isArchived, updatedAt, healthSourceId, sourcePlatform, syncStatus",
            biomarkers: "id, updatedAt, syncStatus",
            membershipProducts: "id, period, updatedAt, syncStatus",
            users: "id, updatedAt, syncStatus",
            usersFlags: "id, type, updatedAt, syncStatus",
            interventions: "id, category, isActive, updatedAt, syncStatus",
            interventionPlans:
                "id, interventionId, userId, status, createdAt, updatedAt, syncStatus",
            interventionActivities:
                "id, interventionsPlanId, createdAt, updatedAt, syncStatus",
            interventionNotifications:
                "id, interventionsPlanId, time, date, dayOfWeek, createdAt, updatedAt, syncStatus",
            disclaimers: "id, type, updatedAt, syncStatus",
            disclaimerAcceptances:
                "id, disclaimerId, userId, acceptedAt, updatedAt, syncStatus",
            aiSummaries: "id, userId, type, updatedAt, syncStatus",
            xpSummaries: "id, updatedAt"
        });
    }
}

export const db = new AppDatabase();
