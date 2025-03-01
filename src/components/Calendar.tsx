/* eslint-disable @typescript-eslint/no-unused-vars */
import { Drawer, UseDrawerCmds } from "./Drawer";
import { useModel } from "../model";
import { IonDatetime } from "@ionic/react";

export const Calendar = (_: { onClose: () => void }) => {
    const model = useModel();

    return (
        <div
            style={{
                height: window.innerHeight,
                overflow: "scroll",
                padding: "40px",
                paddingTop: "50px",
                background: "#212121",
                borderRadius: "30px",
            }}
        >
            <IonDatetime
                color="rose"
                presentation="date"
                max={new Date().toISOString()}
                onIonChange={(e) => {
                    const selectedDate = e.detail.value;
                    if (typeof selectedDate === "string") {
                        model.selectDate(new Date(selectedDate));
                    }
                }}
            />
        </div>
    );
};
export const CalendarDrawer = (p: UseDrawerCmds) => {
    return (
        <Drawer delegateCommands={p.setCmds} closeHeight={1} openHeightPx={400}>
            <Calendar onClose={p.cmds.close} />
        </Drawer>
    );
};
