import { useState, useRef, useEffect } from "react";
import {
    IonButton,
    IonModal,
    IonContent,
    IonPage,
    IonDatetime,
} from "@ionic/react";
import { FoodDialog } from "../components/FoodDialog";
import { useModel } from "../model";
import { AnimatedBox } from "../components/AnimatedBox";
import { ArrowIcon, PlusIcon } from "../components/ExtraButton";
import { Kcal } from "../components/FoodLogCard";
import { FoodList } from "../components/FoodList";

const useHomeVM = () => {
    const model = useModel();
    const [panel, setPanel] = useState<"calendar" | "chat" | "none">("none");
    return { panel, model, setPanel };
};

const toTitle = (date: string) => {
    const d = new Date(date);
    return d.toLocaleDateString(undefined, {
        month: "long",
        day: "2-digit",
    });
};

function Home() {
    const { model, panel, setPanel } = useHomeVM();

    const [showModal, setShowModal] = useState(false);

    const page = useRef<HTMLIonBadgeElement>(null);
    const [presentingElement, setPresentingElement] =
        useState<HTMLElement | null>(null);

    useEffect(() => {
        setPresentingElement(page.current);
    }, []);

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
                            openHeightPx={445}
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
                                        <div style={{ marginTop: 5 }}>
                                            <ArrowIcon
                                                deg={panel === "calendar"}
                                            />
                                        </div>
                                    </div>
                                    <div
                                        style={{
                                            justifySelf: "flex-end",
                                        }}
                                    >
                                        <Kcal v={model.totalKCal} />
                                    </div>
                                </div>
                                <div style={{ marginTop: 20 }}>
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

                        {/* Zamiast trigger="open-modal" – używamy isOpen i sterujemy stanem showModal */}
                        <IonModal
                            isOpen={showModal}
                            canDismiss={true}
                            presentingElement={presentingElement!}
                            onDidDismiss={() => setShowModal(false)}
                        >
                            {/* Wewnątrz dialogu możemy też wywoływać setShowModal(false), jeśli trzeba */}
                            <FoodDialog onDismiss={() => setShowModal(false)} />
                        </IonModal>
                    </div>
                </IonContent>

                <div
                    style={{
                        display: "flex",
                        justifyContent: "flex-end",
                        alignItems: "flex-end",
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
                            setShowModal(true);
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
