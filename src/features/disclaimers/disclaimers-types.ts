import {
    DisclaimerAcceptanceModel,
    DisclaimerModel
} from "./disclaimers-db-schemas";

export type DisclaimerWithAcceptances = DisclaimerModel & {
    acceptances: DisclaimerAcceptanceModel[];
};
