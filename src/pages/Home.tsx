import { FoodDialogDrawer } from "../components/FoodDialog";
import { useDrawerCmds } from "../components/Drawer";
import { useModel } from "../model";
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

export const Home: React.FC = () => {
    const dialogCmds = useDrawerCmds();
    const calendarCmds = useDrawerCmds();
    const model = useModel();

    if (!model.user) return <Auth />;
    return (
        <div id="container">
            <h1
                style={{
                    paddingLeft: 10,
                    flex: 1,
                    width: "100%",
                    fontSize: "16px",
                    marginBottom: 26,
                }}
                onClick={calendarCmds.cmds.toggle}
            >
                {toTitle(model.selectedDate)}
            </h1>

            <FoodList data={model.logs} setData={model.setLogs} />
            <ExtraButton
                icon={<PlusIcon />}
                content="Dodaj"
                onClick={dialogCmds.cmds.open}
            />
            <p>
                {model.user.email} ({model.user.uid})
            </p>
            <FoodDialogDrawer {...dialogCmds} />
            <CalendarDrawer {...calendarCmds} />
        </div>
    );
};
