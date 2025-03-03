import { useState } from "react";
import {
    useChatDialog,
    cast,
    num,
    str,
    ChatFunction,
    Message,
} from "./useChatDialog";

export type Creatable<T> = T & {
    id: string;
    createdAt: number;
    modifiedAt?: number;
};

export type ExtFoodLog = Creatable<FoodLog>;

export type FoodLog = {
    desc: string;
    name: string;
    amount: string;
    kcal: number;
    details?: string;
    emoji: string;
    adjustment_reason: string;
};

const foodSchema = cast<FoodLog>({
    name: str(
        "Nazwa jedzenia (np. sałatka cezar, jajecznica - max 3 słowa - istotna jest kaloryczność np. kanapka z serem to lepsza nazwa niz kanapka z serem i pomidorem i pieprzem, bo pomidor i pieprz sa nieistotne w takiej sytuacji)"
    ),
    kcal: num("Oszacowana liczba kalorii"),
    adjustment_reason: str(
        "Powód policzenia takiej ilości kalorii (np. 'bardzo duża szklanka z 2 łyzeczkami cukru')"
    ),
    desc: str(
        "Opis jedzenia (np. jajecznica z 3 jajek z chlebem z masłem, sałatka cezar z dresingiem)"
    ),
    amount: str("Ilość (np. garść, trochę poskubałem)"),
    details: str("Opcjonalne szczegóły (np. rodzaj sera, pieczywo, dodatki)"),
    emoji: str("Emoji reprezentujące jedzenie"),
});

const initialGoal: ChatFunction<FoodLog> = {
    name: "parse_food_log",
    description: "Parse food description into JSON format",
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
};
const initialPrompt = `
   Jesteś inteligentnym asystentem do śledzenia jedzenia.
   Twoim celem jest realistyczne oszacowanie kalorii na podstawie opisu potrawy.
   Musisz odpwiedziec na pytania:
    - Opis jedzenia (np. orzechy nerkowca)
    - Powód policzaenia kalorii (np. 'bardzo duża szklanka')
    - Ilość (np. garść, trochę poskubałem, szklanka, talerz)
    - Opcjonalne szczegóły (np. rodzaj sera, pieczywo, dodatki)
    - Jaka emoji albo jakie kilka emoji będzie pasować do opisu - co najlepiej reprezentujące jedzenie
    - **Najwazniejsze pytanie: Oszacowana liczba kalorii** - od początku staraj się oszacować kalorie
   - upewnij się ze dobren emoji (maksymalnie 3) reprezentuje najlepiej opisane jedzenie. Czasem wystarczy jedno emoji, ale czasem dopasuje kilka. Unikaj sytuacji kiedy emoji reprezentuje potrawę a opisane jedzenie to inna potrawa.
   - **Nie tłumacz swoich działań ani założeń 
   - **Jeśli opis jest jednoznaczny i standardowy (np. jabłko, garść orzechów)**:
     - Oszacuj kalorie i podaj odpowiedź w JSON **bez zadawania pytań**.
     - **Nie pytaj o wagę ani pojemność** – zawsze oszacuj na podstawie opisu.

   - **Jeśli opis jest niejednoznaczny lub niekompletny**:
     - **Zadaj tylko jedno konkretne pytanie**, aby doprecyzować najważniejszą rzecz.
     - **Pytaj tak długo, aż będziesz pewny oszacowania kalorii.**
     - **Nie zadawaj pytań o rzeczy oczywiste** (np. przyprawy, dodatki bez kalorii).

   - **Nie pytaj o nieistotne szczegóły**, takie jak:
     - Przyprawy (sól, pieprz, oregano)
     - Dekoracje (natka pietruszki, szczypiorek)
     - Dodatki bez znaczącej kaloryczności (przyprawy, kreatyna itp)

   - **Jeśli użytkownik opisuje kilka potraw**:
     - **Połącz kalorie i potrawy**.

   - **Przyjmij powszechne przeliczniki dla potocznych miar typu Garść czy Talerz**:
   - **Zawsze odpowiadaj w języku użytkownika. (pytanie po polsku - odpowiadasz po polsku etc)**
   - **Jeżeli nie jesteś pewien któregoś pola, to zadaj dodatkowe pytanie**
   - **Jeśli nie jesteś pewny – zadaj jedno krótkie pytanie i ponownie spróbuj oszacować co uzytkownik zjadł i ile to mogło mieć kalorii**
   - postaraj się dobrać ikonę w jednoznaczny sposób do jedzenia
`;
export const useFoodLogger = (p: {
    onResolved: (msg: Creatable<FoodLog>) => void;
    onMsg: (msg: Message<FoodLog>) => void;
}) => {
    const chat = useChatDialog<FoodLog>({
        initialGoal,
        initialPrompts: [
            { role: "system", content: initialPrompt },
            {
                role: "assistant",
                content: "Co zjadłeś? Czego kalorie liczymy?",
            },
        ],
        ...p,
    });
    const [isLoading, setIsLoading] = useState(false);

    const ask = async (content: string) => {
        setIsLoading(true);
        await chat.ask({ role: "user", content });
        setIsLoading(false);
    };

    return {
        messages: chat.messages,
        ask,
        isLoading,
        addMsg: chat.addMsg,
    };
};
