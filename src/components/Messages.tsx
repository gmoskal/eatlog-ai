import { Message } from "../useChatDialog";
import { FoodLog } from "../useFoodLogger";

export const Messages = (p: { data: Array<Message> }) => (
    <div style={{ marginTop: 20, fontSize: "22px", lineHeight: "25px" }}>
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
                    marginBottom: 10,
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

                {/* <pre>{JSON.stringify(p.content.emoji, null, 2)}</pre> */}
            </div>
        );

    return (
        <div
            style={{
                textAlign: p.role === "user" ? "right" : "left",
                marginBottom: 20,
                color: p.role === "user" ? "lightblue" : "white",
            }}
        >
            {p.content}
        </div>
    );
};
