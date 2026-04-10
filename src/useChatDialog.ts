/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import { Creatable } from "./useFoodLogger";
import { v4 } from "uuid";
import {
    consumeDemoApiQuotaRequest,
    getDemoQuotaReachedMessage,
} from "./demoApiQuota";
import { missingOpenAiApiKeyMessage, openAiApiKey } from "./env";

export type FieldSchema = { type: "string" | "number"; description: string };
type Casted<T, T2> = { [K in keyof T]: T2 };
export const cast = <T>(v: Casted<T, FieldSchema>) => v;
export const str = (description: string): FieldSchema => ({
    type: "string",
    description,
});
export const num = (description: string): FieldSchema => ({
    type: "number",
    description,
});
export type ChatFunction<T = any> = {
    name: string;
    description: string;
    parameters: {
        type: "object";
        properties: Casted<T, FieldSchema>;
        required: Array<keyof T>;
    };
};

type Goal<T = any> = { role: "goal"; content: ChatFunction<T> };

export type Message<T = any> =
    | { role: "user" | "assistant" | "system"; content: string }
    | Goal<T>
    | { role: "resolved"; content: T };

const fetchCompletions = async (body: string) => {
    if (!openAiApiKey) {
        return { errorMessage: missingOpenAiApiKeyMessage };
    }

    try {
        const response = await fetch(
            "https://api.openai.com/v1/chat/completions",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${openAiApiKey}`,
                },
                body,
            }
        );
        const data = await response.json();
        if (!response.ok) {
            return {
                errorMessage:
                    data?.error?.message ??
                    `OpenAI request failed with status ${response.status}.`,
            };
        }
        return { data, errorMessage: null };
    } catch (error) {
        console.error("Error sending to OpenAI API:", error);
        return { errorMessage: "OpenAI request failed. Check your API key." };
    }
};

export const useChatDialog = <T>(p: {
    initialGoal: ChatFunction<T>;
    initialPrompts: Array<Message<T>>;
    onResolved: (msg: Creatable<T>) => void;
    onMsg: (msg: Message<T>) => void;
}) => {
    const initialMessages: Array<Message<T>> = [
        { role: "goal", content: p.initialGoal },
        ...p.initialPrompts,
    ];
    const [messages, setMessages] = useState<Message<T>[]>(initialMessages);

    const addMsg = (msg: Message<T>) => {
        p.onMsg(msg);
        setMessages((ms) => [...ms, msg]);
    };

    const setGoal = <T>(content: ChatFunction<T>) => {
        const msg: Goal<T> = { role: "goal", content };
        addMsg(msg as any);
    };

    const getGoal = (): Goal<T>["content"] => {
        const g = messages.reduce(
            (acc, m) => (m?.role === "goal" ? m : acc),
            null as Goal | null
        );
        if (!g) throw new Error("No goal set");
        return g.content;
    };

    const ask = async (m: Message<T>) => {
        addMsg(m);
        const goal = getGoal();
        const ms = messages.filter(
            (m) => m.role !== "goal" && m.role !== "resolved"
        );
        const body = JSON.stringify({
            model: "gpt-4o",
            messages: [...ms, m],
            functions: [goal],
            function_call: "auto",
        });

        if (!openAiApiKey) {
            addMsg({
                role: "assistant",
                content: missingOpenAiApiKeyMessage,
            });
            return;
        }

        const quotaDecision = consumeDemoApiQuotaRequest();
        if (!quotaDecision.canRequest) {
            addMsg({
                role: "assistant",
                content: getDemoQuotaReachedMessage(quotaDecision.quota.limit),
            });
            return;
        }

        const data = await fetchCompletions(body);
        if (data.errorMessage) {
            addMsg({ role: "assistant", content: data.errorMessage });
            return;
        }
        console.log("OpenAI response:", data.data);
        const message = data.data?.choices?.[0]?.message;

        if (message?.function_call?.name === goal.name) {
            try {
                const content = JSON.parse(message.function_call.arguments);
                if (content.kca) content.emoji = content.emoji[0];
                addMsg({ role: "resolved", content });
                p.onResolved({
                    ...content,
                    id: v4(),
                    createdAt: Date.now(),
                });
                console.log("Resolved:", content);
            } catch (error) {
                console.error("JSON parsing error:", error);
            }
        } else {
            addMsg({ role: "assistant", content: message.content });
        }
    };
    const reset = () => setMessages(initialMessages);

    return { messages, ask, setGoal, addMsg, reset };
};
