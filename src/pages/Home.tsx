import { useEffect } from "react";
import { createGesture, IonSpinner } from "@ionic/react";
import { FoodDialogDrawer } from "../components/FoodDialog";
import { useDrawerCmds } from "../components/Drawer";
import { useModel, version } from "../model";
import { FoodList } from "../components/FoodList";
import { CalendarDrawer } from "../components/Calendar";
import { ExtraButton, PlusIcon } from "../components/ExtraButton";
import "./Home.css";
import { Auth } from "./Auth";

const toTitle = (date: string) => {
    const d = new Date(date);
    return d.toLocaleDateString(undefined, {
        year: "numeric",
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
    const dialogCmds = useDrawerCmds();
    const calendarCmds = useDrawerCmds();
    const model = useModel();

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
                    <h1
                        style={{
                            paddingLeft: 10,
                            flex: 1,
                            width: "100%",
                            fontSize: "16px",
                            marginBottom: 26,
                            flexDirection: "row",
                            display: "flex",
                        }}
                        onClick={calendarCmds.cmds.toggle}
                    >
                        <div style={{ flex: 1 }}>
                            {toTitle(model.selectedDate)}
                        </div>
                        <div
                            style={{
                                opacity: 0.3,
                                fontSize: "12px",
                                fontWeight: 900,
                            }}
                        >
                            {version}
                        </div>
                    </h1>
                    <FoodList data={model.logs} setData={model.setLogs} />
                    <ExtraButton
                        icon={<PlusIcon />}
                        content="Dodaj"
                        onClick={dialogCmds.cmds.open}
                    />
                    <p>
                        {model.user.value.email} ({model.user.value.uid})
                    </p>
                </>
            )}
            <FoodDialogDrawer {...dialogCmds} />
            <CalendarDrawer {...calendarCmds} />
        </div>
    );
};
