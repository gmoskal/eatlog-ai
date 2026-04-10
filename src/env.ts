const readEnv = (name: string): string | null => {
    const value = import.meta.env[name];
    if (typeof value !== "string") return null;
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
};

const firebaseEnvNames = [
    "VITE_FIREBASE_API_KEY",
    "VITE_FIREBASE_AUTH_DOMAIN",
    "VITE_FIREBASE_PROJECT_ID",
    "VITE_FIREBASE_STORAGE_BUCKET",
    "VITE_FIREBASE_MESSAGING_SENDER_ID",
    "VITE_FIREBASE_APP_ID",
] as const;

export const openAiApiKey = readEnv("VITE_OPENAI_API_KEY");
export const missingOpenAiApiKeyMessage =
    "Missing VITE_OPENAI_API_KEY. Add it to your local .env file.";

export const missingFirebaseEnvNames = firebaseEnvNames.filter(
    (name) => !readEnv(name)
);

export const firebaseEnabled = missingFirebaseEnvNames.length === 0;

export const firebaseSetupMessage = firebaseEnabled
    ? null
    : `Missing Firebase env vars: ${missingFirebaseEnvNames.join(
          ", "
      )}. Add them to your local .env file.`;

export const firebaseConfig = firebaseEnabled
    ? {
          apiKey: readEnv("VITE_FIREBASE_API_KEY")!,
          authDomain: readEnv("VITE_FIREBASE_AUTH_DOMAIN")!,
          projectId: readEnv("VITE_FIREBASE_PROJECT_ID")!,
          storageBucket: readEnv("VITE_FIREBASE_STORAGE_BUCKET")!,
          messagingSenderId: readEnv("VITE_FIREBASE_MESSAGING_SENDER_ID")!,
          appId: readEnv("VITE_FIREBASE_APP_ID")!,
          measurementId: readEnv("VITE_FIREBASE_MEASUREMENT_ID") ?? undefined,
      }
    : null;
