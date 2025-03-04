/* eslint-disable @typescript-eslint/no-unused-vars */
import {
    IonButton,
    IonButtons,
    IonContent,
    IonFooter,
    IonHeader,
    IonModal,
    IonPage,
    IonSpinner,
    IonTitle,
    IonToast,
    IonToolbar,
} from "@ionic/react";
import { ExtFoodLog, FoodLog, useFoodLogger } from "../useFoodLogger";
import { useRecorderDesktop } from "../useRecorder";
import { Messages } from "../components/Messages";
import { useModel } from "../model";
import { useEffect, useRef, useState } from "react";
import { Message } from "../useChatDialog";
import { micOutline, trashOutline } from "ionicons/icons";
import { IonIcon } from "@ionic/react";
import { FoodList } from "./FoodList";
import { PlusIcon } from "./ExtraButton";
const lorem =
    "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum.";
export function getRandomWords(minWords: number, maxWords: number): string {
    const words = lorem.split(/\s+/);

    const numWords =
        Math.floor(Math.random() * (maxWords - minWords + 1)) + minWords;

    const selectedWords = words.slice(0, numWords);

    return selectedWords.join(" ");
}
export const FoodDialog = (p: { onDismiss: () => void }) => {
    const containerRef = useRef<HTMLIonContentElement>(null);
    const model = useModel();
    const [last, setLast] = useState<ExtFoodLog | null>(null);
    const onResolved = (v: ExtFoodLog) => {
        model.addLog(v);
        setFoodToast(`${v.name} ${v.emoji} ${v.kcal} kcal`);
        setLast(v);
    };
    const onMsg = (msg: Message<FoodLog>) => {
        // if (msg.role === "assistant") rec.textToSpeech(msg.content);
    };
    const logger = useFoodLogger({ onMsg, onResolved });

    const rec = useRecorderDesktop({ onText: logger.ask });
    const [recording, setRecording] = useState(false);
    const [foodToast, setFoodToast] = useState<string>("");
    useEffect(() => {
        containerRef.current?.scrollToBottom(500);
    }, [logger.messages.length]);

    return (
        <>
            <IonHeader
                translucent
                style={{
                    "--background": "rgba(15, 15, 15, 0.9)",
                    borderBottom: "1px solid rgba(45, 45, 45, 0.6)",
                }}
                className="ion-no-border"
            >
                <div
                    style={{
                        height: 58,
                        padding: 12,
                        display: "flex",
                        flexDirection: "row",
                        alignItems: "center",
                    }}
                >
                    {/* <IonButtons slot="start">
                        <IonButton
                            style={{ "--color": "#eee", opacity: 0.9 }}
                            onClick={p.onDismiss}
                        >
                            Cancel
                        </IonButton>
                    </IonButtons> */}
                    <IonTitle style={{ fontWeight: "900" }}>
                        Nowe jedzenie
                    </IonTitle>
                </div>
            </IonHeader>
            <IonContent
                className="ion-padding no-bounce"
                ref={containerRef}
                fullscreen
                style={{
                    "--background": "#0f0f0f",
                }}
            >
                <div
                    style={{
                        width: "100%",
                        padding: 16,
                        paddingTop: 16,
                        marginTop: -52,
                        paddingBottom: 106,
                        position: "relative",
                        background: "#0f0f0f",
                        //"linear-gradient(135deg, #6928BB 0%, #ee2c39 25%, #dc217f 100%)",
                    }}
                >
                    <div
                        style={{
                            width: "100%",
                            display: "flex",
                            flexDirection: "column",
                        }}
                    >
                        {model.logs.length && (
                            <div
                                style={{
                                    width: "100%",
                                    paddingTop: 30,
                                    height: 80,
                                    overflow: "hidden",
                                }}
                            >
                                <FoodList
                                    data={model.logs}
                                    setData={model.setLogs}
                                    collapsed
                                    onRemove={() => null}
                                />
                            </div>
                        )}
                        <div style={{}}>
                            <Messages data={logger.messages} />
                        </div>
                        {/* <IonToast
                            position="top"
                            positionAnchor="header"
                            className="my-toast"
                            isOpen={foodToast !== ""}
                            onDidDismiss={() => setFoodToast("")}
                            message={foodToast}
                            swipeGesture="vertical"
                            duration={3000}
                            buttons={[
                                {
                                    handler: () => {
                                        if (!last) return;
                                        model.removeLog(last.id);
                                        setLast(null);
                                    },
                                    icon: trashOutline,
                                },
                            ]}
                        /> */}
                    </div>
                    <div
                        style={{
                            position: "fixed",
                            bottom: 14,
                            right: 10,
                            zIndex: 100,
                            width: "100%",
                            display: "flex",
                            justifyContent: "flex-end",
                            alignItems: "center",
                        }}
                    >
                        {logger.isLoading ? (
                            <IonSpinner name="dots" />
                        ) : (
                            <div
                                className={"mic-container"}
                                onClick={() => {
                                    if (logger.isLoading) return;
                                    if (rec.isRecording || recording) {
                                        rec.stopRecording();
                                        setRecording(false);
                                    } else {
                                        setRecording(true);
                                        rec.startRecording();
                                    }
                                }}
                                style={{ marginBottom: 10 }}
                                onContextMenu={(e) => e.preventDefault()}
                            >
                                <div
                                    className={`circle  ${
                                        recording ? "active" : ""
                                    }`}
                                >
                                    <IonIcon
                                        icon={micOutline}
                                        style={{ fontSize: "40px" }}
                                    />
                                </div>
                            </div>
                        )}
                        <IonButton
                            style={{
                                width: 80,
                                margin: 10,
                                height: 80,
                                marginTop: 0,
                                "--background": "#222",
                            }}
                            id="open-modal"
                            expand="block"
                            onClick={p.onDismiss}
                        >
                            <PlusIcon deg />
                        </IonButton>
                    </div>
                </div>
            </IonContent>
        </>
    );
};
