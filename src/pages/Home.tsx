// import { useState } from "react";
// import { IonDatetime } from "@ionic/react";
// import { FoodDialog } from "../components/FoodDialog";
// import { useModel, version } from "../model";
// import { FoodList } from "../components/FoodList";
// import { ExtraButton, PlusIcon } from "../components/ExtraButton";
// import { Auth } from "./Auth";
// import { AnimatedBox } from "../components/AnimatedBox";
// import { LoadingScreen } from "../components/LoadingScreen";

// const toTitle = (date: string) => {
//     const d = new Date(date);
//     return d.toLocaleDateString(undefined, {
//         month: "long",
//         day: "2-digit",
//     });
// };

// // const getNextDate = (current: string): Date => {
// //     const [year, month, day] = current.split("-").map(Number);
// //     const date = new Date(year, month - 1, day);
// //     date.setDate(date.getDate() + 1);
// //     return date;
// // };

// // const getPreviousDate = (current: string): Date => {
// //     const [year, month, day] = current.split("-").map(Number);
// //     const date = new Date(year, month - 1, day);
// //     date.setDate(date.getDate() - 1);
// //     return date;
// // };

// const useHomeVM = () => {
//     const model = useModel();

//     const [panel, setPanel] = useState<"calendar" | "chat" | "none">("none");
//     return { panel, model, setPanel };
// };

// export const Home: React.FC = () => {
//     const { model, panel, setPanel } = useHomeVM();

//     // useEffect(() => {
//     //     const container = document.getElementById("container");
//     //     if (!container) return;

//     //     const gesture = createGesture({
//     //         el: container,
//     //         gestureName: "swipe",
//     //         threshold: 15,
//     //         onEnd: (ev) => {
//     //             if (ev.deltaX > 30) {
//     //                 const newDate = getPreviousDate(model.selectedDate);
//     //                 model.selectDate(newDate);
//     //             } else if (ev.deltaX < -30) {
//     //                 const newDate = getNextDate(model.selectedDate);
//     //                 model.selectDate(newDate);
//     //             }
//     //         },
//     //     });
//     //     gesture.enable();

//     //     return () => gesture.destroy();
//     // }, []);

//     if (model.user.type === "fetching") return <LoadingScreen />;
//     if (model.user.type !== "fetched")
//         return (
//             <div id="container">
//                 <Auth />
//             </div>
//         );
//     if (model.entriesMapLoader.type !== "fetched") return <LoadingScreen />;

//     return (
//         <>
//             <div style={{ display: "flex", gap: 10 }}>
//                 <ExtraButton
//                     onClick={() => setPanel(panel === "chat" ? "none" : "chat")}
//                     selected={panel === "chat"}
//                     selectedColors={["#9c2a0d", "#690b02"]}
//                 >
//                     <div
//                         style={{
//                             display: "flex",
//                             flexDirection: "row",
//                             alignItems: "center",
//                             justifyContent: "center",
//                             width: 100,
//                         }}
//                     >
//                         <PlusIcon deg={panel === "chat"} />
//                         <div
//                             style={{
//                                 marginTop: -3,
//                             }}
//                         >
//                             {panel === "chat" ? "Anuluj" : "Dodaj"}
//                         </div>
//                     </div>
//                 </ExtraButton>
//                 <ExtraButton
//                     selected={panel === "calendar"}
//                     onClick={() =>
//                         setPanel(panel === "calendar" ? "none" : "calendar")
//                     }
//                 >
//                     <div
//                         style={{
//                             marginTop: -3,
//                             width: 150,
//                             textAlign: "center",
//                         }}
//                     >
//                         {toTitle(model.selectedDate)}
//                     </div>
//                 </ExtraButton>
//             </div>
//             <div style={{ position: "relative", zIndex: 100, width: "100%" }}>
//                 <AnimatedBox
//                     openHeightPx={572}
//                     closeHeightPx={18}
//                     animateOpacity
//                     isOpen={panel === "chat"}
//                 >
//                     <div
//                         style={{
//                             marginTop: "38px",
//                             borderRadius: "22px",
//                             // background:
//                             //     "linear-gradient(135deg, #333, #222)",
//                             padding: 12,
//                             backgroundColor: "rgba(25,25, 25, 0.8)",

//                             backdropFilter: "blur(10px)", // Efekt rozmycia szkła
//                             boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)", // Delikatny cień
//                             width: "100%",
//                         }}
//                     >
//                         <FoodDialog onClose={() => setPanel("none")} />
//                     </div>
//                 </AnimatedBox>
//                 <AnimatedBox
//                     openHeightPx={425}
//                     closeHeightPx={18}
//                     animateOpacity
//                     isOpen={panel === "calendar"}
//                 >
//                     <div
//                         style={{
//                             marginTop: "18px",
//                             borderRadius: "22px",
//                             width: "100%",
//                             padding: 12,
//                             backgroundColor: "rgba(25,25, 25, 0.8)",

//                             backdropFilter: "blur(10px)", // Efekt rozmycia szkła
//                             boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)", // Delikatny cień
//                             display: "flex",
//                             alignItems: "center",
//                             justifyContent: "center",
//                         }}
//                     >
//                         <div style={{ marginTop: 20 }}>
//                             <IonDatetime
//                                 color="rose"
//                                 presentation="date"
//                                 value={new Date(
//                                     model.selectedDate
//                                 ).toISOString()}
//                                 onIonChange={(e) => {
//                                     const selectedDate = e.detail.value;
//                                     if (typeof selectedDate === "string") {
//                                         model.selectDate(
//                                             new Date(selectedDate)
//                                         );
//                                     }
//                                 }}
//                             />
//                         </div>
//                     </div>
//                 </AnimatedBox>
//             </div>
//             <div style={{ width: "100%" }}>
//                 <FoodList
//                     data={model.logs}
//                     setData={model.setLogs}
//                     collapsed={panel !== "none"}
//                 />
//             </div>
//             <div
//                 style={{
//                     opacity: 0.1,
//                     fontSize: "12px",
//                     marginTop: "30px",
//                     fontWeight: 900,
//                     justifySelf: "center",
//                 }}
//             >
//                 Powered by AI, version {version}
//             </div>
//         </>
//     );
// };
