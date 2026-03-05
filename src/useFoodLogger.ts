import { useState } from "react"
import {
    useChatDialog,
    cast,
    num,
    str,
    ChatFunction,
    Message,
} from "./useChatDialog"
import { getFoodLoggerCopies } from "./foodLogger.copies"
export type Creatable<T> = T & {
    id: string
    createdAt: number
    modifiedAt?: number}
export type ExtFoodLog = Creatable<FoodLog>
export type FoodLog = {
    desc: string
    name: string
    amount: string
    kcal: number
    details?: string
    emoji: string
    adjustment_reason: string}
const copies = getFoodLoggerCopies()
const foodSchema = cast<FoodLog>({
    name: str(copies.schema.name),
    kcal: num(copies.schema.kcal),
    adjustment_reason: str(copies.schema.adjustmentReason),
    desc: str(copies.schema.desc),
    amount: str(copies.schema.amount),
    details: str(copies.schema.details),
    emoji: str(copies.schema.emoji),
})
const initialGoal: ChatFunction<FoodLog> = {
    name: "parse_food_log",
    description: copies.goal.description,
    parameters: {
        type: "object",
        properties: foodSchema,
        required: [
            "name",
            "kcal",
            "adjustment_reason",
            "amount",
            "desc",
            "details",
            "emoji",
        ],
    },
}
const initialPrompt = copies.prompt.system
export const useFoodLogger = (p: {
    onResolved: (msg: Creatable<FoodLog>) => void
    onMsg: (msg: Message<FoodLog>) => void}) => {
    const chat = useChatDialog<FoodLog>({
        initialGoal,
        initialPrompts: [
            { role: "system", content: initialPrompt },
            {
                role: "assistant",
                content: copies.prompt.assistant,
            },
        ],
        ...p,
    })
    const [isLoading, setIsLoading] = useState(false)
    const ask = async (content: string) => {
        setIsLoading(true)
        await chat.ask({ role: "user", content })
        setIsLoading(false)
    }
    return {
        messages: chat.messages,
        ask,
        isLoading,
        addMsg: chat.addMsg,
    }}