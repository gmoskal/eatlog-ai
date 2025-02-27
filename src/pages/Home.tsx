import { IonButton, IonSpinner } from "@ionic/react";
import { useFoodLogger } from "../useFoodLogger";
import { useRecorder } from "../useRecorder";
import { Messages } from "../components/Messages";
import "./Home.css";

export const Home: React.FC = () => {
    const rec = useRecorder();
    const logger = useFoodLogger((msg) =>
        msg.role === "assistant" ? rec.textToSpeech(msg.content) : null
    );

    return (
        <div id="container">
            <h1>AI-Powered Food Logger</h1>
            <Messages data={logger.messages} />
            {logger.isLoading ? (
                <IonSpinner name="dots" />
            ) : (
                <IonButton
                    onClick={() => {
                        if (logger.isLoading) return;
                        if (rec.isRecording) return rec.stopRecording();
                        rec.speechToText(logger.ask);
                    }}
                >
                    {rec.isRecording && <IonSpinner name="bubbles" />}
                    {rec.isRecording ? "Stop" : "Odpowiedz"}
                </IonButton>
            )}
        </div>
    );
};
