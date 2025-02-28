import "./Home.css";
import { FoodDialogDrawer } from "../components/FoodDialog";
import { useDrawerCmds } from "../components/Drawer";
import { useModel } from "../model";
import { FoodList } from "../components/FoodList";
import { IonIcon } from "@ionic/react";
import { addOutline } from "ionicons/icons";

export const Home: React.FC = () => {
    const dialogCmds = useDrawerCmds();
    const model = useModel();
    const d = new Date(model.selectedDate);
    const title = d.toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "2-digit",
    });
    return (
        <div id="container">
            <h1 style={{ paddingLeft: 10, flex: 1, width: "100%" }}>
                {title + " 🍴🤖"}
            </h1>
            <div
                style={{
                    borderRadius: 22,
                    border: "none",
                    width: "100%",
                    padding: 10,
                    marginBottom: 22,
                    cursor: "pointer",
                    marginTop: 10,
                    background: "var(--ion-color-primary)",
                    color: "var(--ion-color-primary-contrast)",
                }}
                onClick={dialogCmds.cmds.open}
            >
                <div
                    style={{
                        padding: 0,
                        margin: 0,
                        gap: 10,
                        display: "flex",
                        alignItems: "center",
                    }}
                >
                    <div
                        style={{
                            background: "rgba(160,160,160,0.1)",
                            borderRadius: 22,
                            padding: 10,
                            fontSize: 32,
                            width: 60,
                            height: 60,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                        }}
                    >
                        <IonIcon
                            icon={addOutline}
                            style={{
                                fontSize: "32px",
                                color: "var(--ion-color-primary-contrast)",
                            }}
                        />{" "}
                    </div>
                    <div
                        style={{
                            flex: 1,
                            fontWeight: 600,
                            display: "flex",
                            flexDirection: "column",
                        }}
                    >
                        <div>Dodaj</div>
                    </div>
                </div>
            </div>
            <FoodList data={model.getLog()} />
            <FoodDialogDrawer {...dialogCmds} />
        </div>
    );
};
