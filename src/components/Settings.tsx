/* eslint-disable @typescript-eslint/no-unused-vars */
import {
    IonButton,
    IonContent,
    IonHeader,
    IonRange,
    IonTitle,
} from "@ionic/react";
import { ExtFoodLog, FoodLog, useFoodLogger } from "../useFoodLogger";
import { useRecorderDesktop } from "../useRecorder";
import { getBgCol, palette, useModel } from "../model";
import { useEffect, useRef, useState } from "react";
import { Message } from "../useChatDialog";
import { PlusIcon } from "./ExtraButton";
import { getColor } from "../utils";
import { Kcal } from "./FoodLogCard";

export const Settings = (p: { onDismiss: () => void }) => {
    const containerRef = useRef<HTMLIonContentElement>(null);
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
                        Ustawienia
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
                            alignItems: "center",
                            paddingTop: 100,
                        }}
                    >
                        <GoalSettings />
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

export const GoalSettings = () => {
    const model = useModel();

    return (
        <div>
            {/* <Kcal v={model.goal} />{" "} */}
            <IonRange
                aria-label="Range with pin"
                pin={true}
                min={500}
                max={4000}
                pinFormatter={(value: number) => `${value} kcal`}
                value={model.goal}
                onIonChange={(e) =>
                    model.setGoal(
                        typeof e.detail.value === "number"
                            ? e.detail.value
                            : model.goal
                    )
                }
                // style={{
                //     "--bar-background-active": getColor({
                //         value: model.goal,
                //         goal: 2000,
                //         step: 500,
                //         saturationIncrease: false,
                //         colors: palette,
                //     }),
                // }}
            />
        </div>
    );
};
