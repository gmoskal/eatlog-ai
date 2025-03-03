import React from "react";
import { Message } from "../useChatDialog";
import { FoodLog } from "../useFoodLogger";
import { useTransition, animated } from "@react-spring/web";

export const Messages = (p: { data: Array<Message<FoodLog>> }) => {
    const messagesWithKeys = p.data.map((msg, index) => ({
        ...msg,
        _key: index,
    }));

    const transitions = useTransition(messagesWithKeys, {
        keys: (item) => item._key,
        from: {
            opacity: 0,
            transform: "translateY(15px) scale(0.8)",
        },
        enter: {
            opacity: 1,
            transform: "translateY(0px) scale(1)",
        },
        leave: {
            opacity: 0,
            transform: "translateY(-15px) scale(0.8)",
        },
        // Niższe tension i wyższe friction -> dłuższe, łagodniejsze wchodzenie.
        // mass "dociąża" i dodatkowo spowalnia ruch.
        config: {
            mass: 1,
            tension: 120,
            friction: 16,
        },
        // Odstęp czasowy między kolejnymi elementami
        trail: 50,
    });

    return (
        <div
            style={{
                fontSize: "17px",
                lineHeight: "22px",
                display: "flex",
                flexDirection: "column",
                gap: 16,
                flex: 1,
            }}
        >
            {transitions((styles, item) => (
                <animated.div style={styles} className={item.role}>
                    <Msg {...item} />
                </animated.div>
            ))}
        </div>
    );
};

const Msg = (p: Message<FoodLog>) => {
    if (p.role === "goal" || p.role === "system") return null;

    if (p.role === "resolved") {
        const { emoji, kcal } = p.content;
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
                <h2 style={{ fontSize: 80 }}>{emoji}</h2>
                <h2 style={{ fontSize: 40, fontWeight: "bold" }}>
                    {kcal} kcal
                </h2>
            </div>
        );
    }

    return <div>{p.content}</div>;
};
