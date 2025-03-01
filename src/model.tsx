import {
    createContext,
    useContext,
    ReactNode,
    useState,
    useEffect,
} from "react";
import { ExtFoodLog } from "./useFoodLogger";
import { onAuthStateChanged, User as FBUser } from "firebase/auth";
import { auth, firestore } from "./firebase";
import { collection, doc, onSnapshot, setDoc } from "firebase/firestore";
export type Async<T> =
    | { type: "fetched"; value: T }
    | { type: "not-fetched" | "fetching" }
    | { type: "error"; value: string };
export type User = { email: string; uid: string };

export type DayLogs = { logs: Array<ExtFoodLog> };

export type Model = {
    entriesMapLoader: Async<true>;
    entriesMap: Record<string, DayLogs>;
    logs: Array<ExtFoodLog>;
    selectedDate: string;
    selectDate: (v: Date) => void;
    addLog: (v: ExtFoodLog) => void;
    setLogs: (v: Array<ExtFoodLog>) => void;
    user: Async<User>;
};

const modelContext = createContext<Model | null>(null);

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
        setModelData((v) => ({
            ...v,
            entriesMap: {
                ...v.entriesMap,
                [v.selectedDate]: {
                    logs: [fl, ...(v.entriesMap[v.selectedDate]?.logs || [])],
                },
            },
        }));
    };

    const selectDate = (date: Date) => {
        const selectedDate = formatDate(date);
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
                if (newState.user.type !== "fetched") return;
                const entryDocRef = doc(
                    firestore,
                    "users",
                    newState.user.value.uid,
                    "entries",
                    newState.selectedDate
                );
                await setDoc(
                    entryDocRef,
                    newState.entriesMap[newState.selectedDate],
                    { merge: true }
                );
            }, 0);
            return newState;
        });
    };
    const selectedDate = formatDate(new Date());

    const [modelData, _setModelData] = useState<Model>({
        entriesMap: {},
        entriesMapLoader: { type: "not-fetched" },
        selectedDate,
        selectDate,
        addLog,
        logs: [],
        setLogs,
        user: { type: "fetching" },
    });

    useEffect(() => {
        onAuthStateChanged(auth, (fbUser: FBUser | null) => {
            if (!fbUser && modelData.user.type === "fetched") {
                _setModelData((v) => ({ ...v, user: { type: "not-fetched" } }));
                return;
            }

            if (fbUser && modelData.user.type !== "fetched") {
                _setModelData({
                    ...modelData,
                    user: {
                        type: "fetched",
                        value: {
                            uid: fbUser.uid,
                            email: fbUser.email || "",
                        },
                    },
                });
            }
        });
    }, []);

    useEffect(() => {
        setModelData((m) => ({ ...m, entriesMapLoader: { type: "fetching" } }));
        if (modelData.user.type !== "fetched") return;
        const entriesCollectionRef = collection(
            firestore,
            "users",
            modelData.user.value.uid,
            "entries"
        );

        const unsubscribe = onSnapshot(entriesCollectionRef, (snapshot) => {
            const entriesMap: Model["entriesMap"] = { ...modelData.entriesMap };
            snapshot.forEach((d) => (entriesMap[d.id] = d.data() as DayLogs));
            _setModelData((prev) => ({
                ...prev,
                entriesMap,
                entriesMapLoader: { type: "fetched", value: true },
            }));
        });

        return () => unsubscribe();
    }, [modelData.user.type]);

    return (
        <modelContext.Provider value={{ ...modelData, logs: getLogs() }}>
            {p.children}
        </modelContext.Provider>
    );
};
export const version = "0.0.10 beta";
