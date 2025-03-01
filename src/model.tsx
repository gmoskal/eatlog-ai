/* eslint-disable @typescript-eslint/no-unused-vars */
import {
    createContext,
    useContext,
    ReactNode,
    useState,
    useEffect,
} from "react";
import { ExtFoodLog, FoodLog } from "./useFoodLogger";
import { onAuthStateChanged, User } from "firebase/auth";
import { auth, firestore } from "./firebase";
import { collection, doc, onSnapshot, setDoc } from "firebase/firestore";

export type Model = {
    entriesMap: Record<string, { logs: Array<ExtFoodLog> }>;
    logs: Array<ExtFoodLog>;
    selectedDate: string;
    selectDate: (v: Date) => void;
    addLog: (v: ExtFoodLog) => void;
    setLogs: (v: Array<ExtFoodLog>) => void;
    user: { email: string; uid: string } | null;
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
];

export const useModel = () => {
    const context = useContext(modelContext);
    if (!context)
        throw new Error("useModel must be used within a ModelProvider");
    return context;
};

const formatDate = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
};

export const ModelProvider = (p: { children: ReactNode }) => {
    const getLogs = () =>
        modelData.entriesMap[modelData.selectedDate]?.logs || [];

    const setLogs = (vs: Array<ExtFoodLog>) => {
        setModelData((v) => ({
            ...v,
            entriesMap: {
                ...v.entriesMap,
                [v.selectedDate]: { logs: vs },
            },
        }));
    };
    const addLog = (fl: ExtFoodLog) => {
        console.log("adding:", fl.name, modelData.user);
        setModelData((v) => ({
            ...v,
            entriesMap: {
                ...v.entriesMap,
                [v.selectedDate]: {
                    logs: [...(v.entriesMap[v.selectedDate]?.logs || []), fl],
                },
            },
        }));
    };

    const selectDate = (date: Date) => {
        const selectedDate = formatDate(date);
        console.log("selectDate:", selectedDate);
        setModelData((v) => ({
            ...v,
            entriesMap: {
                ...v.entriesMap,
                [selectedDate]: v.entriesMap[selectedDate] || [],
            },
            selectedDate,
        }));
    };
    const setModelData: React.Dispatch<React.SetStateAction<Model>> = (
        update
    ) => {
        _setModelData((prev) => {
            const newState =
                typeof update === "function" ? update(prev) : update;
            setTimeout(async () => {
                if (!newState?.user?.uid) return;
                const entryDocRef = doc(
                    firestore,
                    "users",
                    newState.user.uid,
                    "entries",
                    newState.selectedDate
                );
                await setDoc(
                    entryDocRef,
                    newState.entriesMap[newState.selectedDate],
                    { merge: true }
                );
                console.log("saving doc done", entryDocRef);
            }, 0);
            return newState;
        });
    };
    const selectedDate = formatDate(new Date());

    const [modelData, _setModelData] = useState<Model>({
        entriesMap: { [selectedDate]: { logs: initialFood } },
        selectedDate,
        selectDate,
        addLog,
        logs: [],
        setLogs,
        user: null,
    });
    useEffect(() => {
        onAuthStateChanged(auth, (user: User | null) => {
            if (!user && modelData.user !== null) {
                console.log("!!!! logout");
                _setModelData((v) => ({ ...v, user: null }));
            }

            if (user && !modelData.user) {
                const u = { uid: user.uid, email: user.email || "" };
                console.log("%%%% login", u);
                _setModelData({
                    ...modelData,
                    user: u,
                });
            }
        });
    }, []);

    useEffect(() => {
        if (!modelData.user?.uid) return;
        const entriesCollectionRef = collection(
            firestore,
            "users",
            modelData.user.uid,
            "entries"
        );

        const unsubscribe = onSnapshot(entriesCollectionRef, (snapshot) => {
            const newEntriesMap: Model["entriesMap"] = {
                ...modelData.entriesMap,
            };
            snapshot.forEach((doc) => {
                newEntriesMap[doc.id] = doc.data() as {
                    logs: Array<ExtFoodLog>;
                };
            });
            console.log("@@@@ newEntriesMap", newEntriesMap);
            _setModelData((prev) => ({
                ...prev,
                entriesMap: newEntriesMap,
            }));
        });

        return () => unsubscribe();
    }, [modelData.user?.uid]); // zależność tylko od uid

    return (
        <modelContext.Provider value={{ ...modelData, logs: getLogs() }}>
            {p.children}
        </modelContext.Provider>
    );
};
