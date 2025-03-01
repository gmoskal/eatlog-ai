/* eslint-disable @typescript-eslint/no-unused-vars */
import { IonButton, IonSpinner, IonToast } from "@ionic/react";
import { ExtFoodLog, FoodLog, useFoodLogger } from "../useFoodLogger";
import { useRecorderDesktop } from "../useRecorder";
import { Messages } from "../components/Messages";
import { Drawer, UseDrawerCmds } from "./Drawer";
import { useModel } from "../model";
import { useState } from "react";
import { Message } from "../useChatDialog";

export const FoodDialog = (_: { onClose: () => void }) => {
    const model = useModel();
    const rec = useRecorderDesktop();
    const [foodToast, setFoodToast] = useState<string>("");

    const onMsg = (msg: Message<FoodLog>) => {
        if (msg.role === "assistant") rec.textToSpeech(msg.content);
    };

    const onResolved = (v: ExtFoodLog) => {
        model.addLog(v);
        setFoodToast("Dodano " + v.emoji + " " + v.kcal + "kcal");
    };

    const logger = useFoodLogger({ onMsg, onResolved });

    return (
        <div
            style={{
                height: window.innerHeight,
                overflow: "scroll",
                padding: "40px",
                paddingTop: "50px",
                background: "#212121",
            }}
        >
            <div>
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

            <IonToast
                position="top"
                positionAnchor="header"
                isOpen={foodToast !== ""}
                onDidDismiss={() => setFoodToast("")}
                message={foodToast}
                duration={3000}
            />
        </div>
    );
};
export const FoodDialogDrawer = (p: UseDrawerCmds) => {
    return (
        <Drawer
            delegateCommands={p.setCmds}
            closeHeight={1}
            openHeightPercent={0.75}
        >
            <FoodDialog onClose={p.cmds.close} />
        </Drawer>
    );
};
