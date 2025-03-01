import { Message } from "../useChatDialog";
import { FoodLog } from "../useFoodLogger";

export const Messages = (p: { data: Array<Message> }) => (
    <div
        style={{
            fontSize: "17x",
            lineHeight: "22px",
            display: "flex",
            flexDirection: "column",
            gap: 16,
            flex: 1,
        }}
    >
        {p.data.map((msg, index) => (
            <Msg {...msg} key={index} />
        ))}
    </div>
);

const Msg = (p: Message<FoodLog>) => {
    if (p.role === "goal" || p.role === "system") return null;

    if (p.role === "resolved")
        return (
            <div
                style={{
                    textAlign: "left",
                    color: "white",
                    display: "flex",
                    alignItems: "center",
                    gap: "22px",
                    justifyContent: "center",
                }}
            >
                <h2 style={{ fontSize: 80 }}>{p.content.emoji}</h2>
                <h2 style={{ fontSize: 40, fontWeight: "bold" }}>
                    {p.content.kcal} kcal
                </h2>
            </div>
        );

    return <div className={p.role}>{p.content}</div>;
};
