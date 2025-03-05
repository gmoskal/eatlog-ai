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
import { formatDate, getColor, getDate } from "./utils";
import { ChartData } from "./components/Chart";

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

export const version = "0.0.36 beta";

export type Model = {
    entriesMapLoader: Async<true>;
    entriesMap: Record<string, DayLogs>;
    logs: Array<ExtFoodLog>;
    selectedDate: string;
    totalKCal: number;
    changeDate: (current: string, v: Date | "prev" | "next") => void;
    selectDate: (v: Date) => void;
    goal: number;
    addLog: (v: ExtFoodLog) => void;
    setLogs: (v: Array<ExtFoodLog>) => void;
    user: Async<User>;
    highlightedDates: Array<DateHighlight>;
    removeLog: (id: string) => void;
    setGoal: (v: number) => void;
};

const modelContext = createContext<Model | null>(null);

export const useModel = () => {
    const context = useContext(modelContext);
    if (!context)
        throw new Error("useModel must be used within a ModelProvider");
    return context;
};

const totalKCal = (v?: DayLogs) => {
    if (!v) return 0;
    return (v.logs || []).reduce((s, l) => s + l.kcal, 0);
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

    const getLogs = () =>
        modelData.entriesMap[modelData.selectedDate]?.logs || [];

    const setLogs = (logs: Array<ExtFoodLog>) =>
        setModelData((v) => {
            const es = { ...v.entriesMap, [v.selectedDate]: { logs } };
            const next = {
                ...v,
                ...recalc({
                    entriesMap: es,
                    selectedDate: v.selectedDate,
                    gaol: v.goal,
                }),
            };
            console.log("setting next", next.selectedDate);
            return next;
        });

    const addLog = (fl: ExtFoodLog) =>
        setModelData((v) => {
            const logs = [fl, ...(v.entriesMap[v.selectedDate]?.logs || [])];
            const es = { ...v.entriesMap, [v.selectedDate]: { logs } };
            return {
                ...v,
                ...recalc({
                    entriesMap: es,
                    selectedDate: v.selectedDate,
                    gaol: v.goal,
                }),
            };
        });

    const changeDate = (current: string, date: Date | "prev" | "next") => {
        const sd =
            date === "prev" || date == "next"
                ? getDate(current, date)
                : formatDate(date);

        const today = formatDate(new Date());

        if (typeof window !== "undefined") {
            if (sd === today) {
                window.history.replaceState(null, "", window.location.pathname);
            } else {
                window.location.hash = `#${sd}`;
            }
        }

        setModelData((v) => {
            const es: Model["entriesMap"] = {
                ...v.entriesMap,
                [sd]: v.entriesMap[sd] || [],
            };
            return {
                ...v,
                ...recalc({
                    entriesMap: es,
                    selectedDate: sd,
                    gaol: v.goal,
                }),
            };
        });
    };

    const selectDate = (date: Date) => changeDate("", date);

    const removeLog = (id: string) => {
        setModelData((v) => {
            const logs = (
                v.entriesMap[v.selectedDate] || { logs: [] }
            ).logs.filter((l) => l.id !== id);
            const es: Model["entriesMap"] = {
                ...v.entriesMap,
                [v.selectedDate]: { logs },
            };
            return {
                ...v,
                ...recalc({
                    entriesMap: es,
                    selectedDate: v.selectedDate,
                    gaol: v.goal,
                }),
            };
        });
    };

    const recalc = (p: {
        entriesMap: Model["entriesMap"];
        selectedDate: string;
        gaol: number;
    }): Pick<
        Model,
        "entriesMap" | "highlightedDates" | "totalKCal" | "selectedDate"
    > => {
        const highlightedDates = tohighlightedDates({
            entriesMap: p.entriesMap,
            goal: p.gaol,
        });
        return {
            entriesMap: p.entriesMap,
            selectedDate: p.selectedDate,
            highlightedDates,
            totalKCal: totalKCal(p.entriesMap[p.selectedDate]),
        };
    };

    const setModelData: React.Dispatch<React.SetStateAction<Model>> = (
        update
    ) => {
        _setModelData((prev) => {
            const newState =
                typeof update === "function" ? update(prev) : update;
            setTimeout(async () => {
                if (
                    newState.user.type !== "fetched" ||
                    !newState.entriesMap[newState.selectedDate]
                )
                    return;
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
    const setGoal = (goal: number) => _setModelData((v) => ({ ...v, goal }));

    const [modelData, _setModelData] = useState<Model>({
        entriesMap: {},
        highlightedDates: [],
        entriesMapLoader: { type: "not-fetched" },
        selectedDate: getSelectedDate(),
        selectDate,
        changeDate,
        totalKCal: 0,
        addLog,
        logs: [],
        removeLog,
        setLogs,
        goal: 2000,
        user: { type: "fetching" },
        setGoal,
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
                ...recalc({
                    entriesMap,
                    selectedDate: v.selectedDate,
                    gaol: v.goal,
                }),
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
export const palette = [
    "#304463",
    "#7D8ABC",
    "#640D5F",
    "#EB5B00",
    "#D91656",
    "#FFB200",
];
export const getBgCol = (p: { goal: number; value: number }) => {
    return getColor({
        colors: palette,
        step: 200,
        saturationIncrease: false,
        ...p,
    });
};

const tohighlightedDates = (
    p: Pick<Model, "entriesMap" | "goal">
): Array<DateHighlight> =>
    Object.keys(p.entriesMap).map(
        (date: string): DateHighlight => ({
            date,
            textColor: "rgba(255,255,255,0.8)",
            backgroundColor: getBgCol({
                goal: p.goal,
                value: totalKCal(p.entriesMap[date]),
            }),
        })
    );
export const getDays = (
    d: string,
    weekStarts: "sunday" | "monday" = "sunday"
): string[] => {
    const date = new Date(d);
    // dayOfWeek: 0 = niedziela, 1 = poniedziałek, 2 = wtorek, ..., 6 = sobota
    const dayOfWeek = date.getDay();

    // Obliczamy, ile dni cofnąć do początku tygodnia
    const offset =
        weekStarts === "sunday"
            ? dayOfWeek // niedziela = 0
            : (dayOfWeek + 6) % 7; // poniedziałek ma być 0 (z przesunięciem)

    // Cofamy datę do początku tygodnia
    date.setDate(date.getDate() - offset);

    // Generujemy 7 dni od wyliczonego początku
    return Array.from({ length: 7 }, (_, i) => {
        const current = new Date(date);
        current.setDate(current.getDate() + i);
        return current.toISOString().split("T")[0];
    });
};

export const getDaysData = (p: {
    goal: number;
    entriesMap: Model["entriesMap"];
    selectedDate: string;
    cnt: number;
}) =>
    getDays(p.selectedDate).map((k): ChartData => {
        const value = totalKCal(p.entriesMap[k]);
        return {
            value,
            label: toTitle(k),
            color: getBgCol({ goal: p.goal, value }),
            id: k,
        };
    });
export const toTitle = (date: string) => {
    const todayDate = new Date();
    if (formatDate(todayDate) === date) return "Today";
    todayDate.setDate(todayDate.getDate() - 1);
    if (formatDate(todayDate) === date) return "Yesterday";

    const d = new Date(date);
    return d.toLocaleDateString(undefined, {
        month: "long",
        day: "2-digit",
    });
};

// const lorem =
//     "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum.";
// export function getRandomWords(minWords: number, maxWords: number): string {
//     const words = lorem.split(/\s+/);

//     const numWords =
//         Math.floor(Math.random() * (maxWords - minWords + 1)) + minWords;

//     const selectedWords = words.slice(0, numWords);

//     return selectedWords.join(" ");
// }
