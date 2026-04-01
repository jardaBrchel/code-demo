import { z } from "zod";

export const membershipProductPeriodSchema = z.enum(["month", "year"]);

export type MembershipProductPeriodEnum = z.infer<
    typeof membershipProductPeriodSchema
>;

export const membershipProductSchema = z.any();

export type MembershipProductModel = z.infer<typeof membershipProductSchema>;

export const createMembershipProductInputSchema = z.any();

export type CreateMembershipProductInput = z.infer<
    typeof createMembershipProductInputSchema
>;
