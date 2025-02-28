import { useState } from "react";
import { ExtFoodLog } from "../useFoodLogger";
import { FoodLogCard } from "./FoodLogCard";
import { IonReorderGroup, IonReorder, IonItem } from "@ionic/react";

export const FoodList = (p: { data: Array<ExtFoodLog> }) => {
    const [foodData, setFoodData] = useState<Array<ExtFoodLog>>(p.data);
    const total = foodData.reduce((acc, l) => acc + l.kcal, 0);

    const handleReorder = (event: CustomEvent) => {
        const { from, to, complete } = event.detail;
        const updatedData = [...foodData];
        const [movedItem] = updatedData.splice(from, 1);
        updatedData.splice(to, 0, movedItem);
        setFoodData(updatedData);
        complete();
    };

    return (
        <div style={{ width: "100%" }}>
            <IonReorderGroup
                disabled={false}
                onIonItemReorder={handleReorder}
                style={{ display: "grid", gap: "10px", margin: 0, padding: 0 }}
            >
                {foodData.length ? (
                    foodData.map((e) => (
                        <IonItem
                            key={e.id}
                            lines="none"
                            style={{
                                "--padding-start": 0,
                                "--padding-end": 0,
                                "--inner-padding-end": 0,
                                "--inner-padding-start": 0,
                                margin: 0,
                                padding: 0,
                                position: "relative",
                                borderRadius: "20px",
                            }}
                        >
                            <FoodLogCard data={e} />
                            <IonReorder
                                slot="start"
                                style={{
                                    position: "absolute",
                                    top: 0,
                                    left: 0,
                                    width: 60,
                                    height: 60,
                                    opacity: 0,
                                }}
                            />
                        </IonItem>
                    ))
                ) : (
                    <h2 style={{ fontSize: 40, textAlign: "center" }}>😋</h2>
                )}
            </IonReorderGroup>
            {total ? <Sum total={total} /> : null}
        </div>
    );
};
const Sum = (p: { total: number }) => (
    <div
        style={{
            padding: 10,
            paddingLeft: 10,
            display: "flex",
            flexDirection: "column",
            justifySelf: "end",
            alignSelf: "flex-end",
            width: 220,
        }}
    >
        <svg
            width="200"
            height="20"
            xmlns="http://www.w3.org/2000/svg"
            style={{ opacity: 0.2 }}
        >
            <path
                d="M0 10 C 50 12, 100 8, 150 12 S 200 8, 200 10"
                fill="none"
                stroke="#fff"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
        <div
            style={{
                fontSize: 22,
                padding: 0,
                margin: 0,
                fontWeight: 700,
                alignSelf: "end",
            }}
        >
            <span style={{ color: "#eee" }}>{p.total}</span>
            <span style={{ opacity: 0.3, fontSize: "14px" }}>
                {" kcal"}
            </span>{" "}
        </div>
    </div>
);
