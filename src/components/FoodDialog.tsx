/* eslint-disable @typescript-eslint/no-unused-vars */
import { IonButton, IonSpinner, IonToast } from "@ionic/react";
import { ExtFoodLog, FoodLog, useFoodLogger } from "../useFoodLogger";
import { useRecorderDesktop } from "../useRecorder";
import { Messages } from "../components/Messages";
import { Drawer, UseDrawerCmds } from "./Drawer";
import { useModel } from "../model";
import { useState } from "react";
import { Message } from "../useChatDialog";
import { micOutline } from "ionicons/icons";
import { IonIcon } from "@ionic/react";

export const FoodDialog = (_: { onClose: () => void }) => {
    const model = useModel();
    const rec = useRecorderDesktop();
    const [foodToast, setFoodToast] = useState<string>("");

    const onMsg = (msg: Message<FoodLog>) => {
        if (msg.role === "assistant") rec.textToSpeech(msg.content);
    };

    const onResolved = (v: ExtFoodLog) => {
        model.addLog(v);
        setFoodToast(`Dodano ${v.name} ${v.emoji} - ${v.kcal} kcal`);
    };

    const logger = useFoodLogger({ onMsg, onResolved });

    return (
        <div
            style={{
                height: window.innerHeight,
                overflow: "scroll",
                width: "100%",
                display: "flex",
                flexDirection: "column",
                padding: 10,
                maxHeight: 510,
            }}
        >
            <Messages data={logger.messages} />
            <div>
                {logger.isLoading ? (
                    <IonSpinner name="dots" />
                ) : (
                    <>
                        <div
                            className={"mic-container"}
                            onClick={() => {
                                // setIsRec(!isRec);
                                if (logger.isLoading) return;
                                if (rec.isRecording) return rec.stopRecording();
                                rec.speechToText(logger.ask);
                            }}
                            style={{ marginBottom: 10 }}
                        >
                            <div
                                className={`circle  ${
                                    rec.isRecording ? "active" : ""
                                }`}
                            >
                                <IonIcon
                                    icon={micOutline}
                                    style={{ fontSize: "40px" }}
                                />
                            </div>
                        </div>
                    </>
                )}
            </div>
            <IonToast
                position="top"
                positionAnchor="header"
                className="my-toast"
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
