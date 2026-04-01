import { MAX_WEIGHT } from "../config";

export const sanitizeWeightValue = (value: string) => {
    let weight = Number(value.replace(",", ".").replace(/[^0-9.]/g, ""));

    if (weight > MAX_WEIGHT) {
        weight = MAX_WEIGHT;
    }
    const parts = String(weight).split(".");
    if (parts[1] && parts[1].length > 1) {
        weight = Math.round(weight * 10) / 10;
    }
    return weight;
};

export const addLeadingZero = (num: number, digits = 2): string => {
    const numAsString = num.toString();
    return numAsString.padStart(digits, "0");
};
