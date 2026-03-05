import { IonSpinner } from "@ionic/react"
export const LoadingScreen = (p: { text?: string }) => (
    <div id="container">
        <div
            style={{
                display: "flex",
                alignSelf: "center",
                justifySelf: "center",
                marginTop: "40vh",
            }}
        >
            <IonSpinner name="dots" style={{ transform: "scale(3)" }} />
            <p>{p.text}</p>
        </div>
    </div>
)