/* eslint-disable @typescript-eslint/no-unused-vars */
import { createContext, useContext, ReactNode, useState } from "react";
import { ExtFoodLog, FoodLog } from "./useFoodLogger";

export type Model = {
    entriesMap: Record<string, Array<ExtFoodLog>>;
    getLog: () => Array<ExtFoodLog>;
    selectedDate: string;
    addLog: (v: ExtFoodLog) => void;
};

const modelContext = createContext<Model | null>(null);

const initialFood: Array<ExtFoodLog> = [
    {
        desc: "jajecznica z czterech jajek i kromka chleba z masłem",
        name: "jajecznica z chlebem",
        adjustment_reason: "standardowy posiłek",
        amount: "porcja",
        details: "4 jajka, kromka chleba, masło",
        emoji: "🍳🍞",
        kcal: 500,
        id: "1",
        createdAt: new Date("2025-02-28").getTime(),
    },
    {
        desc: "jogurt z koktajlem białkowym",
        name: "Jogurt białkowy",
        adjustment_reason: "cały jogurt miał 256 kilokalorii",
        amount: "porcja",
        details: "zawiera 26 gramów białka",
        emoji: "🥤",
        kcal: 256,
        id: "2",
        createdAt: new Date("2025-02-28").getTime(),
    },
    {
        desc: "sajgonki z warzywami",
        name: "sajgonik z warzywami",
        adjustment_reason: "pięć małych sztuk",
        amount: "pięć małych sztuk",
        emoji: "🥟🥕",
        kcal: 350,
        id: "3",
        createdAt: new Date("2025-02-28").getTime(),
    },

    {
        name: "pstrąg",
        desc: "pstrąg pieczony w piekarniku",
        adjustment_reason: "cała ryba około 30-35 cm",
        amount: "cała ryba",
        details: "trochę oliwy, nie zjedzono ości i skóry",
        emoji: "🐟",
        kcal: 400,
        id: "4",
        createdAt: new Date("2025-02-28").getTime(),
    },
    {
        name: "kanapka z serem",
        desc: "kanapka z serem i z pomidorem",
        adjustment_reason: "kanapka",
        amount: "1 sztuka",
        details: "",
        emoji: "🥪🧀",
        kcal: 250,
        id: "5",
        createdAt: new Date("2025-02-28").getTime(),
    },
    {
        name: "schabowy z surówką",
        kcal: 500,
        adjustment_reason:
            "normalnych rozmiarów schabowy z surówką bez tłuszczu",
        desc: "schabowy wielkości dłoni faceta z surówką z pomidorami i sałatą",
        amount: "jeden",
        details: "normalna wielkość, surówka bez tłuszczu",
        emoji: "🍖🥗",
        id: "6",
        createdAt: new Date("2025-02-28").getTime(),
    },
];
export const useModel = () => {
    const context = useContext(modelContext);
    if (!context)
        throw new Error("useModel must be used within a ModelProvider");
    return context;
};

export const ModelProvider = (p: { children: ReactNode }) => {
    const [modelData, setModelData] = useState<Model>({
        entriesMap: { "2025-02-28": initialFood },
        selectedDate: "2025-02-28",
        addLog: (_: ExtFoodLog) => null,
        getLog: () => [],
    });

    const addLog = (fl: ExtFoodLog) => {
        setModelData((v) => ({
            ...v,
            entriesMap: {
                ...v.entriesMap,
                [v.selectedDate]: [...(v.entriesMap[v.selectedDate] || []), fl],
            },
        }));
    };

    return (
        <modelContext.Provider
            value={{
                ...modelData,
                addLog,
                getLog: () => modelData.entriesMap[modelData.selectedDate],
            }}
        >
            {p.children}
        </modelContext.Provider>
    );
};
