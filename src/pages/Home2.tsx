import { useState, useRef, useEffect } from "react";
import {
    IonButton,
    IonModal,
    IonContent,
    IonPage,
    IonDatetime,
} from "@ionic/react";
import { FoodDialog } from "../components/FoodDialog";
import { FoodList } from "../components/FoodList";
import { useModel } from "../model";
import { AnimatedBox } from "../components/AnimatedBox";
import { PlusIcon } from "../components/ExtraButton";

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

    // Dodajemy stan do kontrolowania otwarcia/zamknięcia modala
    const [showModal, setShowModal] = useState(false);

    const page = useRef<HTMLIonBadgeElement>(null);
    const [presentingElement, setPresentingElement] =
        useState<HTMLElement | null>(null);

    useEffect(() => {
        setPresentingElement(page.current);
    }, []);

    return (
        <IonPage ref={page}>
            <IonContent fullscreen>
                <div style={{ padding: 16 }}>
                    <AnimatedBox
                        openHeightPx={445}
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
                                    justifyContent: "center",
                                    fontWeight: 700,
                                    gap: 10,
                                }}
                                onClick={() =>
                                    setPanel(
                                        panel === "calendar"
                                            ? "none"
                                            : "calendar"
                                    )
                                }
                            >
                                <div>{toTitle(model.selectedDate)}</div>
                            </div>
                            <div style={{ marginTop: 20 }}>
                                <IonDatetime
                                    color="rose"
                                    presentation="date"
                                    highlightedDates={model.highlightedDates}
                                    value={new Date(
                                        model.selectedDate
                                    ).toISOString()}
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
                        </div>
                    </AnimatedBox>

                    <div
                        style={{ marginTop: 20 }}
                        onClick={() => {
                            if (panel === "calendar") setPanel("none");
                        }}
                    >
                        <FoodList
                            data={model.logs}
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
                        marginBottom: 16,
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
    );
}
export default Home;
