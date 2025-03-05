import { useState, useRef, useEffect } from "react";
import { IonButton, IonModal, IonContent, IonPage } from "@ionic/react";
import { FoodDialog } from "../components/FoodDialog";
import { useModel } from "../model";
import { PlusIcon } from "../components/ExtraButton";
import { FoodList } from "../components/FoodList";
import { DatePanel } from "../components/DatePanel";

export const useHomeVM = () => {
    const model = useModel();
    const [panel, setPanel] = useState<"calendar" | "chat" | "none">("none");
    const [modal, setModal] = useState<"none" | "logger" | "settings">("none");

    return { panel, model, setPanel, modal, setModal };
};

export type HomeVM = ReturnType<typeof useHomeVM>;

function Home() {
    const vm = useHomeVM();
    const { model, panel, setPanel, modal, setModal } = vm;
    const swipeProps = useSwipes({
        setDate: (v) => model.changeDate(model.selectedDate, v),
    });
    const page = useRef<HTMLIonBadgeElement>(null);
    const [presentingElement, setPresentingElement] =
        useState<HTMLElement | null>(null);

    useEffect(() => {
        setPresentingElement(page.current);
    }, []);
    const closePanel = () => setPanel("none");
    const closeModal = () => setModal("none");
    const openLogger = () => {
        setPanel("none");
        setModal("logger");
    };

    return (
        <>
            <IonPage ref={page}>
                <IonContent
                    style={{ "--ion-background-color": "#000" }}
                    fullscreen
                    onTouchStart={(e) => {
                        if (modal !== "none") return;
                        return swipeProps.onTouchStart(e);
                    }}
                    onTouchEnd={(e) => {
                        if (modal !== "none") return;
                        return swipeProps.onTouchStart(e);
                    }}
                >
                    <div
                        style={{
                            padding: 16,
                            display: "flex",
                            flexDirection: "column",
                            marginTop: 42,
                            position: "relative",
                        }}
                    >
                        <DatePanel {...vm} />
                        <div
                            style={{
                                marginTop: 20,
                                minHeight: 200,
                            }}
                            onClick={closePanel}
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
                            onDidDismiss={closeModal}
                        >
                            <FoodDialog onDismiss={closeModal} />
                        </IonModal>
                        <div
                            style={{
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
                                onClick={openLogger}
                            >
                                <PlusIcon />
                            </IonButton>
                        </div>
                    </div>
                </IonContent>
            </IonPage>
        </>
    );
}

const useSwipes = (p: { setDate: (v: "prev" | "next") => void }) => {
    const touchStartX = useRef<number | null>(null);
    const touchEndX = useRef<number | null>(null);

    const onTouchStart = (e: React.TouchEvent) =>
        (touchStartX.current = e.touches[0].clientX);

    const onTouchEnd = (e: React.TouchEvent) => {
        touchEndX.current = e.changedTouches[0].clientX;
        if (touchStartX.current === null || touchEndX.current === null) return;

        const diffX = touchEndX.current - touchStartX.current;
        const threshold = 50;

        if (Math.abs(diffX) > threshold) {
            if (diffX > 0) p.setDate("prev");
            else p.setDate("next");
        }

        touchStartX.current = null;
        touchEndX.current = null;
    };
    return { onTouchStart, onTouchEnd };
};
export default Home;
