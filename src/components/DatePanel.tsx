import {} from "react";
import { IonDatetime } from "@ionic/react";
import { getDaysData, toTitle, version } from "../model";
import { AnimatedBox } from "./AnimatedBox";
import { Kcal } from "./FoodLogCard";
import { VerticalBarChart } from "./Chart";
import { GoalSettings } from "./Settings";
import { HomeVM } from "../pages/Home";

export const DatePanel = (p: HomeVM) => {
    const { model, panel, setPanel, modal, setModal } = p;

    const data = getDaysData({ ...model, cnt: 7 });
    const selectedDayColor = data.find(
        (d) => d.id === model.selectedDate
    )?.color;

    return (
        <AnimatedBox
            openHeightPx={460 + (modal === "settings" ? 40 : 0)}
            closeHeightPx={58}
            isOpen={panel === "calendar"}
            bg={"linear-gradient(135deg, #141414 0%, #141414 100%)"}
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
                        setPanel(panel === "calendar" ? "none" : "calendar")
                    }
                >
                    <div
                        style={{
                            textAlign: "center",
                            minWidth: 120,
                            display: "flex",
                            flexDirection: "row",
                            alignItems: "center",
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
                                background: "rgba(120,120,120,0.1)",
                            }}
                            onClick={(e) => {
                                e.stopPropagation();
                                setPanel("calendar");
                                setModal(
                                    modal === "none" || panel !== "calendar"
                                        ? "settings"
                                        : "none"
                                );
                            }}
                        >
                            <VerticalBarChart
                                data={data.filter(
                                    (d) => d.id === model.selectedDate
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
                                    modal === "none" || panel !== "calendar"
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
                            borderBottom: "1px solid rgba(155,155,155,0.15)",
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
                            onSelect={(v) => model.selectDate(new Date(v))}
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
                        highlightedDates={model.highlightedDates}
                        value={new Date(model.selectedDate).toISOString()}
                        onIonChange={(e) => {
                            const selectedDate = e.detail.value;
                            if (typeof selectedDate === "string") {
                                model.selectDate(new Date(selectedDate));
                            }
                        }}
                    />
                    <div
                        style={{
                            justifySelf: "flex-end",
                            fontSize: "11px",
                            width: "100%",
                            textAlign: "right",
                            fontWeight: 500,
                            paddingRight: 26,
                            paddingBottom: 8,
                            opacity: 0.07,
                        }}
                    >
                        version {version}
                    </div>
                </div>
            </div>
        </AnimatedBox>
    );
};
