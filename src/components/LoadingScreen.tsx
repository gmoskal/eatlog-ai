import { IonSpinner } from "@ionic/react";

export const LoadingScreen = () => (
    <div
        style={{
            display: "flex",
            alignSelf: "center",
            justifySelf: "center",
            marginTop: "40vh",
        }}
    >
        <IonSpinner name="dots" style={{ transform: "scale(3)" }} />
    </div>
);
