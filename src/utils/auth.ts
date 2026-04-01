export const LsKeyUser = "user";
import CryptoES from "crypto-es";

export const generateNonce = (length: number): string => {
    let nonce = "";
    const possibleCharacters =
        "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

    for (let i = 0; i < length; i++) {
        nonce += possibleCharacters.charAt(
            Math.floor(Math.random() * possibleCharacters.length)
        );
    }

    return nonce;
};

export const getHashedNonceHex = (nonce: string): string => {
    return CryptoES.SHA256(nonce).toString();
};
