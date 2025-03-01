import { useEffect, useState } from "react";
import { ExtFoodLog } from "../useFoodLogger";
import { FoodLogCard } from "./FoodLogCard";
import { IonReorderGroup, IonReorder, IonItem } from "@ionic/react";

export const FoodList = (p: {
    data: Array<ExtFoodLog>;
    setData: (v: Array<ExtFoodLog>) => void;
    collapsedPx?: string;
}) => {
    const d = p.data || [];
    const [foodData, setFoodData] = useState<Array<ExtFoodLog>>(d);
    const total =
        foodData.length > 1 ? foodData.reduce((acc, l) => acc + l.kcal, 0) : 0;
    useEffect(() => {
        setFoodData(d);
        console.log("food has changed", d);
    }, [d.map((v) => v.name).join("")]);

    const handleReorder = (event: CustomEvent) => {
        const { from, to, complete } = event.detail;
        const next = [...foodData];
        const [movedItem] = next.splice(from, 1);
        next.splice(to, 0, movedItem);
        setFoodData(next);
        p.setData(next);
        complete();
    };

    return (
        <div
            style={{
                width: "100%",
                maxHeight: p.collapsedPx || "700px",
                transition: "all 0.3s ease-in-out",
                overflow: "scroll",
                padding: "20px 10px",
            }}
        >
            <IonReorderGroup
                disabled={false}
                onIonItemReorder={handleReorder}
                style={{
                    display: "grid",
                    margin: 0,
                    padding: 0,
                }}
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
                                // borderTopLeftRadius: i === 0 ? "30px" : 0,
                                // borderTopRightRadius: i === 0 ? "30px" : 0,
                                // borderBottomLeftRadius:
                                //     i === foodData.length - 1 ? "30px" : 0,
                                // borderBottomRightRadius:
                                //     i === foodData.length - 1 ? "30px" : 0,
                                transition: "all 0.2s linear",
                                background: "#333",
                                boxShadow: "none",
                                border: "none",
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
                                    height: 45,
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
            marginTop: -10,
            paddingRight: 10,
        }}
    >
        <svg
            width="200"
            height="20"
            xmlns="http://www.w3.org/2000/svg"
            style={{ opacity: 0.1 }}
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
                fontSize: 16,
                padding: 0,
                margin: 0,
                fontWeight: 900,
                alignSelf: "end",
                marginTop: 8,
            }}
        >
            <span style={{ color: "#eee" }}>{p.total}</span>
            <span style={{ opacity: 0.4, fontSize: "12px" }}>
                {" kcal"}
            </span>{" "}
        </div>
    </div>
);
