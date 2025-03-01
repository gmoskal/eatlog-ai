import { useEffect, useState } from "react";
import { createGesture, IonDatetime, IonSpinner } from "@ionic/react";
import { FoodDialog } from "../components/FoodDialog";
import { useModel, version } from "../model";
import { FoodList } from "../components/FoodList";
import { PlusIcon } from "../components/ExtraButton";
import "./Home.css";
import { Auth } from "./Auth";
import { AnimatedBox } from "../components/AnimatedBox";

const toTitle = (date: string) => {
    const d = new Date(date);
    return d.toLocaleDateString(undefined, {
        month: "long",
        day: "2-digit",
    });
};

const getNextDate = (current: string): Date => {
    const [year, month, day] = current.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    date.setDate(date.getDate() + 1);
    return date;
};

const getPreviousDate = (current: string): Date => {
    const [year, month, day] = current.split("-").map(Number);
    const date = new Date(year, month - 1, day);
    date.setDate(date.getDate() - 1);
    return date;
};

export const Home: React.FC = () => {
    const model = useModel();

    const [panel, setPanel] = useState<"calendar" | "chat" | "none">("none");

    useEffect(() => {
        const container = document.getElementById("container");
        if (!container) return;

        const gesture = createGesture({
            el: container,
            gestureName: "swipe",
            threshold: 15,
            onEnd: (ev) => {
                if (ev.deltaX > 30) {
                    console.log("Swipe left - previous day");
                    const newDate = getPreviousDate(model.selectedDate);
                    model.selectDate(newDate);
                } else if (ev.deltaX < -30) {
                    console.log("Swipe right - next day");
                    const newDate = getNextDate(model.selectedDate);
                    model.selectDate(newDate);
                }
            },
        });
        gesture.enable();

        return () => gesture.destroy();
    }, [model.selectedDate, model]);

    if (model.user.type === "fetching")
        return (
            <div id="container">
                <IonSpinner name="dots" />
            </div>
        );

    if (model.user.type !== "fetched") return <Auth />;
    return (
        <div id="container">
            {model.entriesMapLoader.type !== "fetched" ? (
                <IonSpinner name="dots" />
            ) : (
                <>
                    <div style={{ display: "flex" }}>
                        <div
                            style={{
                                background:
                                    panel !== "chat"
                                        ? "transparent"
                                        : "linear-gradient(135deg, #333, #222)",
                                borderRadius: "22px",
                                padding: 10,
                                fontWeight: 900,
                                fontSize: 32,
                                width: 50,
                                height: 50,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                transition: "all 0.5s linear",
                            }}
                            onClick={() => {
                                setPanel(panel === "chat" ? "none" : "chat");
                            }}
                        >
                            <PlusIcon />
                        </div>
                        <div
                            style={{
                                paddingLeft: 10,
                                flex: 1,
                                fontWeight: 500,
                                minWidth: 140,
                                fontSize: "16px",
                                cursor: "pointer",
                                flexDirection: "row",
                                display: "flex",
                                alignItems: "center",
                            }}
                            onClick={() =>
                                setPanel(
                                    panel === "calendar" ? "none" : "calendar"
                                )
                            }
                        >
                            <div
                                style={{
                                    background:
                                        panel !== "calendar"
                                            ? "transparent"
                                            : "linear-gradient(135deg, #333, #222)",
                                    padding: "10px 25px",
                                    borderRadius: "22px",
                                    height: 52,
                                    display: "flex",
                                    justifyContent: "center",
                                    alignItems: "center",
                                }}
                            >
                                <div>{toTitle(model.selectedDate)}</div>
                            </div>

                            <div style={{ flex: 1 }} />
                        </div>
                    </div>
                    <div style={{ position: "relative", zIndex: 100 }}>
                        <AnimatedBox
                            openHeightPx={572}
                            closeHeightPx={18}
                            isOpen={panel === "chat"}
                        >
                            <div
                                style={{
                                    marginTop: "38px",
                                    borderRadius: "22px",
                                    // background:
                                    //     "linear-gradient(135deg, #333, #222)",
                                    padding: 12,
                                    backgroundColor: "rgba(25,25, 25, 0.8)",

                                    backdropFilter: "blur(10px)", // Efekt rozmycia szkła
                                    boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)", // Delikatny cień
                                }}
                            >
                                <FoodDialog onClose={() => setPanel("none")} />
                            </div>
                        </AnimatedBox>
                        <AnimatedBox
                            openHeightPx={405}
                            closeHeightPx={18}
                            isOpen={panel === "calendar"}
                        >
                            <div
                                style={{
                                    marginTop: "18px",
                                    borderRadius: "22px",
                                    width: "100%",
                                    padding: 12,
                                    backgroundColor: "rgba(25,25, 25, 0.8)",

                                    backdropFilter: "blur(10px)", // Efekt rozmycia szkła
                                    boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)", // Delikatny cień
                                }}
                            >
                                <IonDatetime
                                    color="rose"
                                    presentation="date"
                                    max={new Date().toISOString()}
                                    onIonChange={(e) => {
                                        const selectedDate = e.detail.value;
                                        if (typeof selectedDate === "string") {
                                            model.selectDate(
                                                new Date(selectedDate)
                                            );
                                        }
                                    }}
                                />
                            </div>
                        </AnimatedBox>
                    </div>

                    <FoodList
                        data={model.logs}
                        setData={model.setLogs}
                        collapsedPx={
                            panel === "none"
                                ? undefined
                                : panel === "calendar"
                                ? "300px"
                                : "200px"
                        }
                    />
                    <div
                        style={{
                            opacity: 0.1,
                            fontSize: "12px",
                            marginTop: "30px",
                            fontWeight: 900,
                            justifySelf: "center",
                        }}
                    >
                        version {version}
                    </div>
                </>
            )}
            {/* <FoodDialogDrawer {...dialogCmds} /> */}
        </div>
    );
};
