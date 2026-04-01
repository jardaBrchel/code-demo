import { initializeApp, getApps, getApp } from "firebase/app";
import {
    getStorage,
    ref,
    uploadBytes,
    getDownloadURL,
    deleteObject,
    StorageReference
} from "firebase/storage";

type UploadGroupCoverParams = {
    groupId: string;
    file: Blob & { name?: string };
};

const getRequiredEnv = (name: string): string => {
    const value = process.env[name];
    if (!value) {
        throw new Error(
            `Missing required environment variable "${name}" for Firebase configuration.`
        );
    }
    return value;
};

const firebaseConfig = {
    apiKey: getRequiredEnv("REACT_APP_FIREBASE_API_KEY"),
    authDomain: getRequiredEnv("REACT_APP_FIREBASE_AUTH_DOMAIN"),
    projectId: getRequiredEnv("REACT_APP_FIREBASE_PROJECT_ID"),
    storageBucket: getRequiredEnv("REACT_APP_FIREBASE_STORAGE_BUCKET"),
    messagingSenderId: getRequiredEnv("REACT_APP_FIREBASE_MESSAGING_SENDER_ID"),
    appId: getRequiredEnv("REACT_APP_FIREBASE_APP_ID")
};

if (process.env.NODE_ENV === "development") {
    console.log("firebaseConfig", firebaseConfig);
}

const getFirebaseApp = () => {
    if (!getApps().length) {
        return initializeApp(firebaseConfig);
    }
    return getApp();
};

const getFirebaseStorage = () => {
    const app = getFirebaseApp();
    return getStorage(app);
};

const buildGroupCoverRef = (
    groupId: string,
    file: Blob & { name?: string }
): StorageReference => {
    const safeName =
        (file.name || "cover").replace(/[^a-zA-Z0-9._-]/g, "_") || "cover";
    const fileName = `${Date.now()}_${safeName}`;
    return ref(getFirebaseStorage(), `group-covers/${groupId}/${fileName}`);
};

export const uploadGroupCover = async ({
    groupId,
    file
}: UploadGroupCoverParams): Promise<string> => {
    const storageRef = buildGroupCoverRef(groupId, file);

    await uploadBytes(storageRef, file);
    const downloadUrl = await getDownloadURL(storageRef);

    return downloadUrl;
};

/**
 * Extracts the storage path from a Firebase Storage download URL.
 */
const getPathFromDownloadUrl = (url: string): string => {
    const match = url.match(/\/o\/(.+?)(?:\?|$)/);
    if (!match) {
        throw new Error("Invalid Firebase Storage download URL");
    }
    return decodeURIComponent(match[1]);
};

export const deleteGroupCover = async (downloadUrl: string): Promise<void> => {
    const path = getPathFromDownloadUrl(downloadUrl);
    const storageRef = ref(getFirebaseStorage(), path);
    await deleteObject(storageRef);
};

type UploadUserAvatarParams = {
    userId: string;
    file: Blob & { name?: string };
};

const buildUserAvatarRef = (
    userId: string,
    file: Blob & { name?: string }
): StorageReference => {
    const safeName =
        (file.name || "avatar").replace(/[^a-zA-Z0-9._-]/g, "_") || "avatar";
    const fileName = `${Date.now()}_${safeName}`;
    return ref(getFirebaseStorage(), `user-avatars/${userId}/${fileName}`);
};

export const uploadUserAvatar = async ({
    userId,
    file
}: UploadUserAvatarParams): Promise<string> => {
    const storageRef = buildUserAvatarRef(userId, file);

    await uploadBytes(storageRef, file);
    const downloadUrl = await getDownloadURL(storageRef);

    return downloadUrl;
};

export const deleteUserAvatar = async (downloadUrl: string): Promise<void> => {
    const path = getPathFromDownloadUrl(downloadUrl);
    const storageRef = ref(getFirebaseStorage(), path);
    await deleteObject(storageRef);
};
