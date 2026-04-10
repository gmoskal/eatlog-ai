import {
    createUserWithEmailAndPassword,
    getAuth,
    signInWithEmailAndPassword,
    User,
} from "firebase/auth";
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { firebaseConfig, firebaseSetupMessage } from "./env";

const getFirebaseUnavailableMessage = () =>
    firebaseSetupMessage ?? "Firebase is not configured.";

export const app = firebaseConfig ? initializeApp(firebaseConfig) : null;
export const auth = app ? getAuth(app) : null;
export const firestore = app ? getFirestore(app) : null;

export const registerUser = async (p: {
    email: string;
    password: string;
}): Promise<User | null> => {
    if (!auth) {
        console.error(getFirebaseUnavailableMessage());
        return null;
    }

    try {
        const userCredential = await createUserWithEmailAndPassword(
            auth,
            p.email,
            p.password
        );
        return userCredential.user;
    } catch (error) {
        console.error("Registration error:", error);
        return null;
    }
};

export const loginUser = async (p: {
    email: string;
    password: string;
}): Promise<User | null> => {
    if (!auth) {
        console.error(getFirebaseUnavailableMessage());
        return null;
    }

    try {
        const userCredential = await signInWithEmailAndPassword(
            auth,
            p.email,
            p.password
        );
        return userCredential.user;
    } catch (error) {
        console.error("Login error:", error);
        return null;
    }
};
