import { UserModel } from "../../features/users/users-db-schemas";

export // Mock data for stories
const mockUser: UserModel = {
    id: "mock-user-id",
    name: "John Doe",
    weight: 70,
    weightUnits: "kg",
    height: 175,
    heightUnits: "cm",
    gender: "male",
    birthDate: "1990-01-01",
    firebaseId: null,
    registrationType: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    syncStatus: "pushed",
    isArchived: false,
    weekStart: 1
};
