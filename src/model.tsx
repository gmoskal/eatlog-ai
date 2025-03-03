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
import { getCaloricColor } from "./utils";

export type Async<T> =
    | { type: "fetched"; value: T }
    | { type: "not-fetched" | "fetching" }
    | { type: "error"; value: string };

export type User = { email: string; uid: string };

export type DayLogs = { logs: Array<ExtFoodLog> };

export type DateHighlight = {
    date: string;
    textColor: string;
    backgroundColor: string;
};

export type Model = {
    entriesMapLoader: Async<true>;
    entriesMap: Record<string, DayLogs>;
    logs: Array<ExtFoodLog>;
    selectedDate: string;
    totalKCal: number;
    selectDate: (v: Date) => void;
    addLog: (v: ExtFoodLog) => void;
    setLogs: (v: Array<ExtFoodLog>) => void;
    user: Async<User>;
    highlightedDates: Array<DateHighlight>;
    removeLog: (id: string) => void;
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
    const getSelectedDate = (): string => {
        const hashDate = window.location.hash.replace("#", "").trim();

        const isValidPastDate = (dateStr: string): boolean => {
            if (!dateStr) return false;
            const parsedDate = new Date(dateStr);
            if (isNaN(parsedDate.getTime())) return false;

            const today = new Date();
            today.setHours(0, 0, 0, 0);
            parsedDate.setHours(0, 0, 0, 0);

            return parsedDate <= today;
        };

        return isValidPastDate(hashDate) ? hashDate : formatDate(new Date());
    };

    let selectedDate = getSelectedDate();
    const getLogs = () =>
        modelData.entriesMap[modelData.selectedDate]?.logs || [];

    const setLogs = (logs: Array<ExtFoodLog>) =>
        setModelData((v) => {
            const es = { ...v.entriesMap, [v.selectedDate]: { logs } };
            const next = { ...v, ...recalc(es, v.selectedDate) };
            console.log("setting next", next.selectedDate);
            return next;
        });

    const addLog = (fl: ExtFoodLog) =>
        setModelData((v) => {
            const logs = [fl, ...(v.entriesMap[v.selectedDate]?.logs || [])];
            const es = { ...v.entriesMap, [v.selectedDate]: { logs } };
            return { ...v, ...recalc(es, v.selectedDate) };
        });

    const selectDate = (date: Date) => {
        selectedDate = formatDate(date);

        const today = formatDate(new Date());

        if (typeof window !== "undefined") {
            if (selectedDate === today) {
                window.history.replaceState(null, "", window.location.pathname);
            } else {
                window.location.hash = `#${selectedDate}`;
            }
        }

        setModelData((v) => {
            const es: Model["entriesMap"] = {
                ...v.entriesMap,
                [selectedDate]: v.entriesMap[selectedDate] || [],
            };
            return { ...v, ...recalc(es, selectedDate) };
        });
    };
    const removeLog = (id: string) => {
        setModelData((v) => {
            const logs = (
                v.entriesMap[v.selectedDate] || { logs: [] }
            ).logs.filter((l) => l.id !== id);
            const es: Model["entriesMap"] = {
                ...v.entriesMap,
                [selectedDate]: { logs },
            };
            return { ...v, ...recalc(es, selectedDate) };
        });
    };

    const recalc = (
        entriesMap: Model["entriesMap"],
        selectedDate: string
    ): Pick<
        Model,
        "entriesMap" | "highlightedDates" | "totalKCal" | "selectedDate"
    > => {
        const totalKCal = ((entriesMap[selectedDate] || {}).logs || []).reduce(
            (s, l) => s + l.kcal,
            0
        );
        const highlightedDates = tohighlightedDates(entriesMap);
        return { entriesMap, selectedDate, highlightedDates, totalKCal };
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

    const [modelData, _setModelData] = useState<Model>({
        entriesMap: {},
        highlightedDates: [],
        entriesMapLoader: { type: "not-fetched" },
        selectedDate,
        selectDate,
        totalKCal: 0,
        addLog,
        logs: [],
        removeLog,
        setLogs,
        user: { type: "fetching" },
    });

    useEffect(() => {
        onAuthStateChanged(auth, (fbUser: FBUser | null) => {
            _setModelData((v) => ({ ...v, user: { type: "not-fetched" } }));

            if (fbUser && modelData.user.type !== "fetched") {
                const user: Model["user"] = {
                    type: "fetched",
                    value: { uid: fbUser.uid, email: fbUser.email || "" },
                };
                _setModelData((v) => ({ ...v, user }));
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
            _setModelData((v) => ({
                ...v,
                entriesMapLoader: { type: "fetched", value: true },
                ...recalc(entriesMap, v.selectedDate),
            }));
        });

        return () => unsubscribe();
    }, [modelData.user.type]);

    useEffect(() => {
        const hash = window.location.hash.replace("#", "");
        if (formatDate(new Date()) === hash) window.location.hash = "";
    }, []);

    return (
        <modelContext.Provider value={{ ...modelData, logs: getLogs() }}>
            {p.children}
        </modelContext.Provider>
    );
};
export const version = "0.0.21 beta";

const tohighlightedDates = (v: Model["entriesMap"]): Array<DateHighlight> =>
    Object.keys(v).map(
        (date: string): DateHighlight => ({
            date,
            ...getCaloricColor({
                colors: ["#555555", "#846800", "#ff2200"],
                goal: 2000,
                value: v[date]?.logs?.reduce((acc, v) => acc + v.kcal, 0) || 0,
            }),
        })
    );
