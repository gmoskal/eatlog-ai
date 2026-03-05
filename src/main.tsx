import React from "react"
import { createRoot } from "react-dom/client"
import { IonApp, setupIonicReact } from "@ionic/react"
import Home from "./pages/Home"
import { ModelProvider, useModel } from "./model"
import "@ionic/react/css/core.css"
import "@ionic/react/css/normalize.css"
import "@ionic/react/css/structure.css"
import "@ionic/react/css/typography.css"
import "@ionic/react/css/padding.css"
import "@ionic/react/css/float-elements.css"
import "@ionic/react/css/text-alignment.css"
import "@ionic/react/css/text-transformation.css"
import "@ionic/react/css/flex-utils.css"
import "@ionic/react/css/display.css"
import "@ionic/react/css/palettes/dark.system.css"
import "./theme/variables.css"
import { LoadingScreen } from "./components/LoadingScreen"
import { Auth } from "./pages/Auth"
setupIonicReact()
const HomeW = () => {
    const model = useModel()
    if (model.user.type === "fetching")
        return <LoadingScreen text={"no user"} />
    if (model.user.type !== "fetched") return <Auth />
    if (model.entriesMapLoader.type !== "fetched")
        return <LoadingScreen text="no entries" />
    return <Home />}
const container = document.getElementById("root")
const root = createRoot(container!)
root.render(
    <React.StrictMode>
        <ModelProvider>
            <IonApp>
                <HomeW />
            </IonApp>
        </ModelProvider>
    </React.StrictMode>
)