import { useState, useRef, useEffect } from "react";
import {
    IonButton,
    IonModal,
    IonContent,
    IonPage,
    IonDatetime,
} from "@ionic/react";
import { FoodDialog } from "../components/FoodDialog";
import { getDaysData, toTitle, useModel } from "../model";
import { AnimatedBox } from "../components/AnimatedBox";
import { PlusIcon } from "../components/ExtraButton";
import { Kcal } from "../components/FoodLogCard";
import { FoodList } from "../components/FoodList";
import { VerticalBarChart } from "../components/Chart";
import { GoalSettings } from "../components/Settings";

const useHomeVM = () => {
    const model = useModel();
    const [panel, setPanel] = useState<"calendar" | "chat" | "none">("none");
    const [modal, setModal] = useState<"none" | "logger" | "settings">("none");

    return { panel, model, setPanel, modal, setModal };
};

function Home() {
    const { model, panel, setPanel, modal, setModal } = useHomeVM();

    const page = useRef<HTMLIonBadgeElement>(null);
    const [presentingElement, setPresentingElement] =
        useState<HTMLElement | null>(null);

    useEffect(() => {
        setPresentingElement(page.current);
    }, []);
    const data = getDaysData({ ...model, cnt: 7 });
    const selectedDayColor = data.find(
        (d) => d.id === model.selectedDate
    )?.color;
    return (
        <>
            <IonPage ref={page}>
                <IonContent
                    style={{ "--ion-background-color": "#000" }}
                    fullscreen
                >
                    <div
                        style={{
                            padding: 16,
                            display: "flex",
                            flexDirection: "column",
                            marginTop: 42,
                        }}
                    >
                        <AnimatedBox
                            openHeightPx={460 + (modal === "settings" ? 40 : 0)}
                            closeHeightPx={58}
                            isOpen={panel === "calendar"}
                            bg={
                                "linear-gradient(135deg, #141414 0%, #141414 100%)"
                            }
                        >
                            <div
                                style={{
                                    width: "100%",
                                    padding: 4,
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "flex-start",
                                    flexDirection: "column",
                                }}
                            >
                                <div
                                    style={{
                                        height: 46,
                                        fontSize: "20px",
                                        width: "100%",
                                        textAlign: "center",
                                        display: "flex",
                                        flexDirection: "row",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                        fontWeight: 700,
                                        padding: 12,
                                        gap: 10,
                                        transition: "all 0.26s linear",
                                        transform: `scale(${
                                            panel === "calendar" ? 0.95 : 1
                                        }) translate(0, ${
                                            panel === "calendar" ? "3px" : "0px"
                                        })`,

                                        opacity: panel === "calendar" ? 0.7 : 1,
                                    }}
                                    onClick={() =>
                                        setPanel(
                                            panel === "calendar"
                                                ? "none"
                                                : "calendar"
                                        )
                                    }
                                >
                                    <div
                                        style={{
                                            textAlign: "center",
                                            minWidth: 120,
                                            display: "flex",
                                            flexDirection: "row",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            gap: 10,
                                            padding: 10,
                                            paddingLeft: 6,

                                            borderRadius: 12,
                                        }}
                                    >
                                        <div
                                            style={{
                                                transition: "all 0.2s linear",
                                            }}
                                        >
                                            {toTitle(model.selectedDate)}
                                        </div>
                                    </div>
                                    {/* <div style={{ marginTop: 5 }}>
                                        <ArrowIcon deg={panel === "calendar"} />
                                    </div> */}
                                    <div
                                        style={{
                                            justifySelf: "flex-end",
                                            display: "flex",
                                            flexDirection: "row",
                                            gap: 12,
                                            alignItems: "center",
                                        }}
                                    >
                                        <div
                                            style={{
                                                width: 10,
                                                height: 30,
                                                background:
                                                    "rgba(120,120,120,0.1)",
                                            }}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setPanel("calendar");
                                                setModal(
                                                    modal === "none" ||
                                                        panel !== "calendar"
                                                        ? "settings"
                                                        : "none"
                                                );
                                            }}
                                        >
                                            <VerticalBarChart
                                                data={data.filter(
                                                    (d) =>
                                                        d.id ===
                                                        model.selectedDate
                                                )}
                                                gap={0}
                                                expectedValue={model.goal}
                                                maxData={model.goal * 1.5}
                                                height={30}
                                            />
                                        </div>
                                        <div
                                            style={{
                                                width: 90,
                                                display: "flex",
                                                alignItems: "flex-start",
                                            }}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setPanel("calendar");
                                                setModal(
                                                    modal === "none" ||
                                                        panel !== "calendar"
                                                        ? "settings"
                                                        : "none"
                                                );
                                            }}
                                        >
                                            <Kcal v={model.totalKCal} />
                                        </div>
                                    </div>
                                </div>
                                <AnimatedBox
                                    closeHeightPx={20}
                                    openHeightPx={60}
                                    isOpen={modal === "settings"}
                                >
                                    <div style={{ zIndex: 20, width: "80%" }}>
                                        <GoalSettings />
                                    </div>
                                </AnimatedBox>
                                <div
                                    style={{
                                        marginTop: 20,
                                        position: "relative",
                                    }}
                                >
                                    <div
                                        style={{
                                            width: 330,
                                            marginLeft: 12,
                                            height: 40,

                                            marginBottom: 10,
                                            borderBottom:
                                                "1px solid rgba(155,155,155,0.15)",
                                            background: "#141414",
                                            zIndex: 11,
                                            position: "absolute",
                                        }}
                                    >
                                        <VerticalBarChart
                                            data={data}
                                            gap={7}
                                            showExpectedLine
                                            height={40}
                                            expectedValue={model.goal}
                                            selectedId={model.selectedDate}
                                            onSelect={(v) =>
                                                model.selectDate(new Date(v))
                                            }
                                        />
                                    </div>
                                    {selectedDayColor && (
                                        <style>
                                            {`ion-datetime::part(calendar-day active) { background: ${selectedDayColor} !important }`}
                                        </style>
                                    )}
                                    <IonDatetime
                                        color="rose"
                                        presentation="date"
                                        highlightedDates={
                                            model.highlightedDates
                                        }
                                        value={new Date(
                                            model.selectedDate
                                        ).toISOString()}
                                        onIonChange={(e) => {
                                            const selectedDate = e.detail.value;
                                            if (
                                                typeof selectedDate === "string"
                                            ) {
                                                model.selectDate(
                                                    new Date(selectedDate)
                                                );
                                            }
                                        }}
                                    />
                                </div>
                            </div>
                        </AnimatedBox>

                        <div
                            style={{
                                marginTop: 20,
                                minHeight: 200,
                            }}
                            onClick={() => {
                                if (panel === "calendar") setPanel("none");
                            }}
                        >
                            <FoodList
                                data={model.logs}
                                onRemove={model.removeLog}
                                setData={model.setLogs}
                                collapsed={panel === "calendar"}
                            />
                        </div>

                        <IonModal
                            isOpen={modal === "logger"}
                            canDismiss={true}
                            presentingElement={presentingElement!}
                            onDidDismiss={() => setModal("none")}
                        >
                            <FoodDialog onDismiss={() => setModal("none")} />
                        </IonModal>
                    </div>
                </IonContent>

                <div
                    style={{
                        display: "flex",
                        justifyContent: "flex-end",
                        alignItems: "flex-end",
                        position: "fixed",
                        bottom: 0,
                        right: 0,
                    }}
                >
                    <IonButton
                        style={{
                            width: 80,
                            margin: 10,
                            height: 80,
                            marginTop: 0,
                            marginBottom: 24,
                            marginRight: 20,
                        }}
                        expand="block"
                        onClick={() => {
                            setPanel("none");
                            setModal("logger");
                        }}
                    >
                        <PlusIcon />
                    </IonButton>
                </div>
            </IonPage>
        </>
    );
}
export default Home;
