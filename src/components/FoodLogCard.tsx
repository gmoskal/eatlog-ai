import { ExtFoodLog } from "../useFoodLogger";
import { useState } from "react";
import { AnimatedBox } from "./AnimatedBox";
import { IonIcon } from "@ionic/react";
import { removeCircle, time } from "ionicons/icons";
const firstWords = (s: string, cnt = 3) =>
    s.split(/\s+/).slice(0, cnt).join(" ");

export const FoodLogCard = ({
    data,
    locked,
    ...p
}: {
    data: ExtFoodLog;
    locked: boolean;
    onRemove: () => void;
}) => {
    const [full, setFull] = useState(false);
    const [removing, setRemoving] = useState(false);
    return (
        <AnimatedBox
            isOpen={full && !locked && !removing}
            openHeightPx={102}
            closeHeightPx={removing ? 0 : 62}
        >
            <div
                style={
                    locked
                        ? {
                              fontSize: 32,
                              height: 60,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              boxSizing: "border-box",
                              opacity: 0.9,
                              borderRadius: "50px",
                              width: 60,
                          }
                        : {
                              border: "none",
                              width: "100%",
                              padding: "10px 14px",
                          }
                }
                onClick={() => (locked ? null : setFull(!full))}
            >
                <div
                    style={{
                        padding: 2,
                        margin: 0,
                        gap: 16,
                        display: "flex",
                        alignItems: "center",
                    }}
                >
                    <div
                        style={{
                            fontSize: 32,
                            height: 40,
                            textAlign: "center",
                        }}
                    >
                        <div>{data.emoji.slice(0, 2)} </div>
                    </div>
                    {locked ? null : (
                        <>
                            <div
                                style={{
                                    flex: 1,
                                    display: "flex",
                                    fontWeight: 500,
                                    color: "white",
                                    lineHeight: "21px",
                                    fontSize: "18px",
                                }}
                            >
                                <div className="title">
                                    {firstWords(data.name, 3)}
                                </div>
                            </div>
                            <Kcal v={data.kcal} />
                        </>
                    )}
                </div>
                {locked ? null : (
                    <div
                        style={{
                            display: "flex",
                            flexDirection: "row",
                            alignItems: "flex-end",
                            gap: 12,
                            marginTop: 16,
                            marginLeft: 44,
                        }}
                    >
                        <TimeDisplay ts={data.modifiedAt || data.createdAt} />
                        <div
                            onClick={(e) => {
                                e.stopPropagation();
                                setRemoving(true);
                                setTimeout(() => p.onRemove(), 200);
                            }}
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "4px",
                                fontSize: "17px",
                                fontWeight: 900,
                                color: "rgba(220,20,50,0.5)",
                            }}
                        >
                            <IonIcon
                                icon={removeCircle}
                                style={{ fontSize: "17px", fontWeight: 900 }}
                            />
                            <span>usuń</span>
                        </div>
                    </div>
                )}
            </div>
        </AnimatedBox>
    );
};

export const TimeDisplay = (p: { ts: number }) => {
    // Pobieramy datę z modifiedAt lub createdAt
    const dateValue = new Date(p.ts);
    // Formatowanie godziny – tylko godziny i minuty, np. "14:30"
    const formattedTime = dateValue.toLocaleTimeString("pl-PL", {
        hour: "2-digit",
        minute: "2-digit",
    });

    return (
        <div
            style={{
                display: "flex",
                alignItems: "center",
                gap: "4px",
                fontSize: "17px",
                opacity: 0.3,
                fontWeight: 900,
            }}
        >
            <IonIcon icon={time} style={{ fontSize: "17px" }} />
            <span>{formattedTime}</span>
        </div>
    );
};

export const Kcal = (p: { v: number }) => (
    <div
        style={{
            justifySelf: "flex-end",
            fontWeight: 800,
            paddingRight: 5,
            fontSize: "18px",
        }}
    >
        <span style={{ color: "#eee" }}>{p.v}</span>
        <span
            style={{
                opacity: 0.4,
                fontSize: "12px",
                fontWeight: 800,
                paddingLeft: "8px",
            }}
        >
            kcal
        </span>
    </div>
);
