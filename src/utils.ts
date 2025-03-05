// Pomocnicze funkcje do konwersji kolorów

/**
 * Zamienia kolor w formacie hex (np. "#fcaab1") na obiekt RGB.
 */
function hexToRgb(hex: string): { r: number; g: number; b: number } {
    hex = hex.replace("#", "");
    if (hex.length === 3) {
        // Rozszerzamy skrócony zapis, np. "abc" -> "aabbcc"
        hex = hex
            .split("")
            .map((c) => c + c)
            .join("");
    }
    const num = parseInt(hex, 16);
    return {
        r: (num >> 16) & 255,
        g: (num >> 8) & 255,
        b: num & 255,
    };
}

/**
 * Zamienia RGB na HSL.
 */
function rgbToHsl(
    r: number,
    g: number,
    b: number
): { h: number; s: number; l: number } {
    r /= 255;
    g /= 255;
    b /= 255;
    const max = Math.max(r, g, b),
        min = Math.min(r, g, b);
    let h = 0,
        s = 0;
    const l = (max + min) / 2;

    if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
            case r:
                h = (g - b) / d + (g < b ? 6 : 0);
                break;
            case g:
                h = (b - r) / d + 2;
                break;
            case b:
                h = (r - g) / d + 4;
                break;
        }
        h /= 6;
    }
    return { h: h * 360, s: s * 100, l: l * 100 };
}

/**
 * Zamienia HSL na RGB.
 */
function hslToRgb(
    h: number,
    s: number,
    l: number
): { r: number; g: number; b: number } {
    h /= 360;
    s /= 100;
    l /= 100;
    let r: number, g: number, b: number;

    if (s === 0) {
        r = g = b = l; // brak nasycenia, kolor szary
    } else {
        const hue2rgb = (p: number, q: number, t: number): number => {
            if (t < 0) t += 1;
            if (t > 1) t -= 1;
            if (t < 1 / 6) return p + (q - p) * 6 * t;
            if (t < 1 / 2) return q;
            if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
            return p;
        };
        const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
        const p = 2 * l - q;
        r = hue2rgb(p, q, h + 1 / 3);
        g = hue2rgb(p, q, h);
        b = hue2rgb(p, q, h - 1 / 3);
    }
    return {
        r: Math.round(r * 255),
        g: Math.round(g * 255),
        b: Math.round(b * 255),
    };
}

/**
 * Interpolacja między dwoma kolorami w przestrzeni HSL.
 * Uwaga: dla interpolacji hue stosujemy najkrótszą drogę (uwzględniając obrót koła).
 */
function interpolateHsl(
    hsl1: { h: number; s: number; l: number },
    hsl2: { h: number; s: number; l: number },
    t: number
): { h: number; s: number; l: number } {
    // Uśredniamy kąt, uwzględniając obrót
    let hDiff = hsl2.h - hsl1.h;
    if (Math.abs(hDiff) > 180) {
        hDiff = hDiff > 0 ? hDiff - 360 : hDiff + 360;
    }
    const h = (hsl1.h + hDiff * t + 360) % 360;
    const s = hsl1.s + (hsl2.s - hsl1.s) * t;
    const l = hsl1.l + (hsl2.l - hsl1.l) * t;
    return { h, s, l };
}

/**
 * Zwraca kolor dla wartości <= goal.
 * Kolor bazowy to colors[0]. Wartość value interpoluje nasycenie (od 0 do oryginalnego)
 * oraz opacity (od 0 do 0.45).
 */
function getPreGoalColor(
    value: number,
    goal: number,
    baseColor: string
): string {
    const { r, g, b } = hexToRgb(baseColor);
    const hsl = rgbToHsl(r, g, b);
    // t = 0 dla value <= 0, t = 1 dla value >= goal
    const t = Math.max(0, Math.min(value, goal)) / goal;
    const newS = hsl.s * t;
    const opacity = t * 0.65;
    const rgb = hslToRgb(hsl.h, newS, hsl.l);
    return `rgba(${r},${g},${b},${opacity.toFixed(2)})`;
}

/**
 * Dla wartości value z zakresu [goal, goal + (colors.length - 1)*step]
 * interpolujemy kolor między odpowiednimi elementami tablicy colors.
 * Wynikowy opacity ustawiamy na 0.45.
 */
function getInterpolatedColor(
    value: number,
    goal: number,
    step: number,
    colors: string[]
): string {
    const segments = colors.length - 1;
    // Wyznaczamy indeks segmentu (gwarantujemy, że segmentIndex <= segments - 1)
    const segmentIndex = Math.min(
        Math.floor((value - goal) / step),
        segments - 1
    );
    const localT = (value - goal - segmentIndex * step) / step;
    const color1 = colors[segmentIndex];
    const color2 = colors[segmentIndex + 1];
    const { r: r1, g: g1, b: b1 } = hexToRgb(color1);
    const { r: r2, g: g2, b: b2 } = hexToRgb(color2);
    const hsl1 = rgbToHsl(r1, g1, b1);
    const hsl2 = rgbToHsl(r2, g2, b2);
    const interpolatedHsl = interpolateHsl(hsl1, hsl2, localT);
    const rgb = hslToRgb(
        interpolatedHsl.h,
        interpolatedHsl.s,
        interpolatedHsl.l
    );
    return `rgba(${rgb.r},${rgb.g},${rgb.b},0.95)`;
}

/**
 * Dla wartości value > goal + (colors.length - 1)*step.
 * Jeśli saturationIncrease jest true, zwiększamy nasycenie ostatniego koloru (colors[colors.length-1])
 * aż do maksimum (100) w przestrzeni HSL, w przeciwnym przypadku zwracamy ostatni kolor.
 */
function getSaturationIncreasedColor(
    value: number,
    goal: number,
    step: number,
    colors: string[],
    saturationIncrease: boolean
): string {
    const lastColor = colors[colors.length - 1];
    const { r, g, b } = hexToRgb(lastColor);
    const hsl = rgbToHsl(r, g, b);
    if (!saturationIncrease) {
        const rgbFixed = hslToRgb(hsl.h, hsl.s, hsl.l);
        return `rgba(${rgbFixed.r},${rgbFixed.g},${rgbFixed.b},0.45)`;
    }
    const extra = value - (goal + (colors.length - 1) * step);
    // Załóżmy, że przy dodatkowej wartości równiej "step" osiągamy maksymalne nasycenie (100%)
    const factor = Math.min(extra / step, 1);
    const newS = hsl.s + (100 - hsl.s) * factor;
    const rgbNew = hslToRgb(hsl.h, newS, hsl.l);
    return `rgba(${rgbNew.r},${rgbNew.g},${rgbNew.b},0.45)`;
}

/**
 * Główna funkcja getColor.
 * Zależnie od przekazanej wartości 'value' wykonuje:
 *  - Dla value <= goal: progresywnie zwiększa nasycenie bazowego koloru colors[0]
 *    oraz opacity (0 dla value<=0, 0.45 dla value == goal).
 *  - Dla value > goal: interpoluje między kolejnymi kolorami z tablicy colors,
 *    a powyżej ostatniego segmentu (opcjonalnie) zwiększa nasycenie ostatniego koloru.
 */
export function getColor({
    value,
    goal,
    step,
    colors,
    saturationIncrease = true,
}: {
    value: number;
    goal: number;
    step: number;
    colors: string[];
    saturationIncrease?: boolean;
}): string {
    if (colors.length < 2) {
        throw new Error(
            "Tablica colors musi zawierać przynajmniej dwa elementy."
        );
    }
    if (value <= goal) {
        return getPreGoalColor(value, goal, colors[0]);
    } else {
        const maxInterpolated = goal + (colors.length - 1) * step;
        if (value <= maxInterpolated) {
            return getInterpolatedColor(value, goal, step, colors);
        } else {
            return getSaturationIncreasedColor(
                value,
                goal,
                step,
                colors,
                saturationIncrease
            );
        }
    }
}
export function changeOpacity(color: string, newOpacity: number): string {
    // Wyrażenie regularne dopasowujące format rgba
    const regex = /rgba\(\s*(\d+),\s*(\d+),\s*(\d+),\s*([\d.]+)\s*\)/i;
    const match = color.match(regex);

    if (!match) {
        throw new Error("Niepoprawny format koloru rgba.");
    }

    const r = match[1];
    const g = match[2];
    const b = match[3];

    return `rgba(${r},${g},${b},${newOpacity})`;
}
export function getDate(current: string, v: "next" | "prev"): string {
    // Parsujemy datę z podanego stringa
    const date = new Date(current);

    // Sprawdzamy, czy data jest poprawna
    if (isNaN(date.getTime())) {
        throw new Error("Niepoprawny format daty. Użyj YYYY-MM-DD.");
    }

    // W zależności od wartości v, dodajemy lub odejmujemy jeden dzień
    if (v === "next") {
        date.setDate(date.getDate() + 1);
    } else if (v === "prev") {
        date.setDate(date.getDate() - 1);
    }

    // Przygotowujemy format YYYY-MM-DD
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0"); // miesiące w JS zaczynają się od 0
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

export const formatDate = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
};
