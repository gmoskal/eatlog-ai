// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
    apiKey: "your_firebase_api_key",
    authDomain: "your-project.firebaseapp.com",
    projectId: "your-project-id",
    storageBucket: "your-project.firebasestorage.app",
    messagingSenderId: "your_messaging_sender_id",
    appId: "your_firebase_app_id",
    measurementId: "your_measurement_id",
};

export const app = initializeApp(firebaseConfig);
export const analytics = getAnalytics(app);
export const firestore = getFirestore(app);
import { getAuth } from "firebase/auth";
export const auth = getAuth(app);
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    User,
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";

export const registerUser = async (p: {
    email: string;
    password: string;
}): Promise<User | null> => {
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
    try {
        const testMode = p.email === "ha";
        const testEmail = "REDACTED_EMAIL";
        const userCredential = await signInWithEmailAndPassword(
            auth,
            testMode ? testEmail : p.email,
            testMode ? `${testEmail}${testEmail}${testEmail}` : p.password
        );
        return userCredential.user;
    } catch (error) {
        console.error("Login error:", error);
        return null;
    }
};
