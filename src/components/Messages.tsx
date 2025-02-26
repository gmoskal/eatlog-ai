import { Message } from "../useChatDialog";

export const Messages = (p: { data: Array<Message> }) => (
    <div style={{ marginTop: 20, fontSize: "22px", lineHeight: "25px" }}>
        {p.data.map((msg, index) => (
            <Msg {...msg} key={index} />
        ))}
    </div>
);
const Msg = (p: Message) => {
    if (p.role === "goal" || p.role === "system") return null;
    // if (p.role === "system")
    //     return (
    //         <div
    //             style={{
    //                 textAlign: "left",
    //                 marginBottom: 10,
    //                 color: "grey",
    //             }}
    //         >
    //             <strong>{p.role}:</strong>
    //             <pre
    //                 style={{
    //                     color: p.role === "goal" ? "lightblue" : "lightcyan",
    //                 }}
    //             >
    //                 {typeof p.content === "string"
    //                     ? p.content
    //                     : JSON.stringify(p.content, null, 2)}
    //             </pre>
    //         </div>
    //     );
    if (p.role === "resolved")
        return (
            <div
                style={{
                    textAlign: "left",
                    marginBottom: 10,
                    color: "yellow",
                }}
            >
                <strong>{p.role}:</strong>
                <pre>{JSON.stringify(p.content, null, 2)}</pre>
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
