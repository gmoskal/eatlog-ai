import { FoodLog } from "../useFoodLogger";
import { useState } from "react";

export const FoodLogCard = ({ data }: { data: FoodLog }) => {
    const [full, setFull] = useState(false);
    return (
        <div
            style={{
                borderRadius: 22,
                border: "none",
                padding: 10,
                width: "100%",
                // boxShadow: "0 4px 15px rgba(0, 0, 0, 0.3)",
            }}
            onClick={() => setFull(!full)}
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
                        background: "rgba(60,60,60,0.3)",
                        borderRadius: 22,
                        padding: 10,
                        fontSize: 32,
                        width: 60,
                        height: 60,

                        textAlign: "center",
                    }}
                >
                    {data.emoji.slice(0, 2)}{" "}
                </div>
                <div
                    style={{
                        flex: 1,
                        display: "flex",
                        flexDirection: "column",
                        fontWeight: 500,
                        lineHeight: "21px",
                        fontSize: "12px",
                        opacity: 0.8,
                    }}
                >
                    <div>{data.name}</div>
                    <div
                        style={{
                            opacity: 0.7,
                        }}
                    >
                        {full ? data.details : null}
                    </div>
                </div>

                <div
                    style={{
                        justifySelf: "flex-end",
                        fontWeight: 800,
                        paddingRight: 5,
                    }}
                >
                    <span style={{ color: "#eee" }}>{data.kcal}</span>
                    <span
                        style={{
                            opacity: 0.6,
                            fontSize: "12px",
                            fontWeight: 400,
                        }}
                    >
                        {" kcal"}
                    </span>{" "}
                </div>
            </div>
        </div>
    );
};
