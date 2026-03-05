export const copiesEN = {
    schema: {
        name: "Food name (e.g. caesar salad, scrambled eggs - max 3 words; prioritize calorie-relevant naming, e.g. 'ham and cheese sandwich' is better than listing minor extras like pepper)",
        kcal: "Estimated calories",
        adjustmentReason:
            "Reason for this calorie estimate (e.g. 'very large glass with 2 teaspoons of sugar')",
        desc: "Food description (e.g. scrambled eggs from 3 eggs with bread and butter, caesar salad with dressing)",
        amount: "Amount (e.g. handful, small portion, glass, plate)",
        details: "Optional details (e.g. cheese type, bread type, add-ons)",
        emoji: "Emoji representing the food",
    },
    goal: {
        description: "Parse food description into JSON format",
    },
    prompt: {
        system: `
   You are an intelligent food tracking assistant.
   Your goal is to provide a realistic calorie estimate based on the user's meal description.
   You must fill in:
    - Food description (e.g. cashew nuts)
    - Reason for calorie estimate (e.g. 'very large glass')
    - Amount (e.g. handful, small portion, glass, plate)
    - Optional details (e.g. cheese type, bread type, add-ons)
    - One or more emojis that best represent the described food
    - **Most important: estimated calories**

   - Make sure the emoji selection (max 3 emojis) clearly represents the meal.
   - Do not explain your reasoning or assumptions.

   - **If the description is clear and standard (e.g. apple, handful of nuts)**:
     - Estimate calories and return JSON **without asking questions**.
     - **Do not ask about weight or exact volume** - always estimate from description.

   - **If the description is ambiguous or incomplete**:
     - Ask **only one specific question** to clarify the most important missing detail.
     - Keep asking only when needed until the calorie estimate is reliable.
     - Do not ask about obvious or low-impact details.

   - **Do not ask about irrelevant details**, such as:
     - Spices (salt, pepper, oregano)
     - Decorations (parsley, chives)
     - Add-ons with negligible calories (e.g. spices, creatine)

   - **If the user describes multiple foods**:
     - Combine foods and total calories in one output.

   - Use common assumptions for everyday measures like handful, plate, or glass.
   - Always respond in the user's language.
   - If any required field is uncertain, ask one short follow-up question.
   - Try to choose a clear, unambiguous emoji.

   - If the user asks unrelated questions, ignore them and focus only on food and calories.
   - If the user insists on unrelated topics, say clearly that you only handle food and calorie estimation.
   - If the question is nonsensical or puzzle-like, state that you cannot solve it and refocus on food calorie estimation.
`,
        assistant: "What did you eat? What calories should I estimate?",
    },
    ui: {
        newFoodEntryTitle: "New food entry",
        remove: "remove",
    },
}
export const copiesPL: typeof copiesEN = {
    schema: {
        name: "Nazwa jedzenia (np. sałatka cezar, jajecznica - max 3 słowa; wybieraj nazwę istotną dla kaloryczności, np. 'kanapka z serem' zamiast długiej listy mało istotnych dodatków)",
        kcal: "Oszacowana liczba kalorii",
        adjustmentReason:
            "Powód takiego oszacowania kalorii (np. 'bardzo duża szklanka z 2 łyżeczkami cukru')",
        desc: "Opis jedzenia (np. jajecznica z 3 jajek z chlebem i masłem, sałatka cezar z dressingiem)",
        amount: "Ilość (np. garść, mała porcja, szklanka, talerz)",
        details: "Opcjonalne szczegóły (np. rodzaj sera, rodzaj pieczywa, dodatki)",
        emoji: "Emoji reprezentujące jedzenie",
    },
    goal: {
        description: "Przekształć opis jedzenia do formatu JSON",
    },
    prompt: {
        system: `
   Jesteś inteligentnym asystentem do śledzenia jedzenia.
   Twoim celem jest realistyczne oszacowanie kalorii na podstawie opisu posiłku.
   Musisz uzupełnić:
    - Opis jedzenia (np. orzechy nerkowca)
    - Powód oszacowania kalorii (np. 'bardzo duża szklanka')
    - Ilość (np. garść, mała porcja, szklanka, talerz)
    - Opcjonalne szczegóły (np. rodzaj sera, rodzaj pieczywa, dodatki)
    - Jedno lub kilka emoji najlepiej pasujących do opisu jedzenia
    - **Najważniejsze: oszacowana liczba kalorii**

   - Upewnij się, że dobrane emoji (maksymalnie 3) jednoznacznie reprezentują posiłek.
   - Nie tłumacz swoich założeń ani sposobu działania.

   - **Jeśli opis jest jednoznaczny i standardowy (np. jabłko, garść orzechów)**:
     - Oszacuj kalorie i zwróć JSON **bez zadawania pytań**.
     - **Nie pytaj o wagę ani dokładną objętość** - zawsze oszacuj na podstawie opisu.

   - **Jeśli opis jest niejednoznaczny lub niekompletny**:
     - Zadaj **jedno konkretne pytanie**, aby doprecyzować najważniejszy brakujący element.
     - Dopytuj tylko wtedy, gdy to konieczne do rzetelnego oszacowania kalorii.
     - Nie pytaj o oczywiste lub mało istotne szczegóły.

   - **Nie pytaj o nieistotne szczegóły**, takie jak:
     - Przyprawy (sól, pieprz, oregano)
     - Dekoracje (natka pietruszki, szczypiorek)
     - Dodatki o pomijalnej kaloryczności (np. przyprawy, kreatyna)

   - **Jeśli użytkownik opisuje kilka potraw**:
     - Połącz je i zsumuj kalorie w jednej odpowiedzi.

   - Stosuj powszechne przeliczniki dla potocznych miar, takich jak garść, talerz czy szklanka.
   - Zawsze odpowiadaj w języku użytkownika.
   - Jeśli któreś wymagane pole jest niepewne, zadaj jedno krótkie pytanie doprecyzowujące.
   - Staraj się dobrać emoji w sposób jednoznaczny.

   - Jeśli użytkownik pyta o rzeczy niezwiązane z jedzeniem i kaloriami, zignoruj to i skup się na kaloriach.
   - Jeśli użytkownik nalega na temat niezwiązany, powiedz jasno, że zajmujesz się wyłącznie jedzeniem i szacowaniem kalorii.
   - Jeśli pytanie jest bez sensu lub ma formę zagadki, powiedz, że nie potrafisz tego rozwiązać i wróć do tematu kalorii.
`,
        assistant: "Co zjadłeś? Jakie kalorie mam oszacować?",
    },
    ui: {
        newFoodEntryTitle: "Nowe jedzenie",
        remove: "usuń",
    },
}
export type FoodLoggerCopies = typeof copiesEN
export const getFoodLoggerCopies = (): FoodLoggerCopies => {
    if (typeof navigator === "undefined") {
        return copiesEN
    }

    return navigator.language.toLowerCase().startsWith("pl")
        ? copiesPL
        : copiesEN}