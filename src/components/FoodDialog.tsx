/* eslint-disable @typescript-eslint/no-unused-vars */
import {
    IonButton,
    IonContent,
    IonHeader,
    IonSpinner,
    IonTitle,
} from "@ionic/react"
import { ExtFoodLog, FoodLog, useFoodLogger } from "../useFoodLogger"
import { useRecorderDesktop } from "../useRecorder"
import { Messages } from "../components/Messages"
import { toTitle, useModel } from "../model"
import { useEffect, useRef, useState } from "react"
import { Message } from "../useChatDialog"
import { micOutline } from "ionicons/icons"
import { IonIcon } from "@ionic/react"
import { FoodList } from "./FoodList"
import { PlusIcon } from "./ExtraButton"
import { getFoodLoggerCopies } from "../foodLogger.copies"
export const FoodDialog = (p: { onDismiss: () => void }) => {
    const containerRef = useRef<HTMLIonContentElement>(null)
    const model = useModel()
    const copies = getFoodLoggerCopies()
    const [last, setLast] = useState<ExtFoodLog | null>(null)
    const onResolved = (v: ExtFoodLog) => {
        model.addLog(v)
        setFoodToast(`${v.name} ${v.emoji} ${v.kcal} kcal`)
        setLast(v)
    }
    const onMsg = (msg: Message<FoodLog>) => {
        // if (msg.role === "assistant") rec.textToSpeech(msg.content)
    }
    const logger = useFoodLogger({ onMsg, onResolved })
    const rec = useRecorderDesktop({ onText: logger.ask })
    const [recording, setRecording] = useState(false)
    const [foodToast, setFoodToast] = useState<string>("")
    useEffect(() => {
        containerRef.current?.scrollToBottom(500)
    }, [logger.messages.length])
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
                    <IonTitle style={{ fontWeight: "900" }}>
                        {copies.ui.newFoodEntryTitle}
                    </IonTitle>
                </div>
            </IonHeader>
            <IonContent
                className="ion-padding no-bounce"
                ref={containerRef}
                fullscreen
                style={{ "--background": "rgba(15, 15, 15, 0.9)" }} // ← Dodaj to
            >
                <div
                    style={{
                        width: "100%",
                        padding: 16,
                        paddingTop: 16,
                        marginTop: -52,
                        paddingBottom: 106,
                        position: "relative",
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
                                    paddingTop: 50,
                                    height: 120,
                                    overflow: "hidden",
                                }}
                            >
                                <div
                                    style={{
                                        fontWeight: 500,
                                        opacity: 0.8,
                                        paddingLeft: 16,
                                    }}
                                >
                                    {toTitle(model.selectedDate)}
                                </div>

                                <FoodList
                                    data={model.logs}
                                    setData={model.setLogs}
                                    collapsed
                                    onRemove={() => null}
                                />
                            </div>
                        )}
                        <Messages data={logger.messages} />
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
                                    if (logger.isLoading) return
                                    if (rec.isRecording || recording) {
                                        rec.stopRecording()
                                        setRecording(false)
                                    } else {
                                        setRecording(true)
                                        rec.startRecording()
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
    )}