import { DateHighlight } from "./model";

const shiftHue = (hex: string, shift: number) => {
    const hexToHsl = (hex: string) => {
        const [r, g, b] = hex.match(/\w\w/g)!.map((x) => parseInt(x, 16) / 255);
        const max = Math.max(r, g, b),
            min = Math.min(r, g, b);
        let h = 0,
            s;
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
            h *= 60;
        } else {
            s = 0;
        }
        return [h, s, l];
    };

    const hslToHex = (h: number, s: number, l: number) => {
        const hue2rgb = (p: number, q: number, t: number) => {
            if (t < 0) t += 1;
            if (t > 1) t -= 1;
            if (t < 1 / 6) return p + (q - p) * 6 * t;
            if (t < 1 / 2) return q;
            if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
            return p;
        };

        const lNormalized = Math.min(1, Math.max(0, l));
        const sNormalized = Math.min(1, Math.max(0, s));

        h = ((h % 360) + 360) % 360; // Ensure h is positive
        h /= 360;

        let r, g, b;
        if (sNormalized === 0) {
            r = g = b = lNormalized;
        } else {
            const q =
                lNormalized < 0.5
                    ? lNormalized * (1 + sNormalized)
                    : lNormalized + sNormalized - lNormalized * sNormalized;
            const p = 2 * lNormalized - q;
            r = hue2rgb(p, q, h + 1 / 3);
            g = hue2rgb(p, q, h);
            b = hue2rgb(p, q, h - 1 / 3);
        }

        return (
            "#" +
            [r, g, b]
                .map((x) =>
                    Math.round(x * 255)
                        .toString(16)
                        .padStart(2, "0")
                )
                .join("")
                .toUpperCase()
        );
    };

    const [h, s, l] = hexToHsl(hex);
    return hslToHex(h + shift, s, l);
};

const hexToRgb = (hex: string) =>
    hex.match(/\w\w/g)!.map((x) => parseInt(x, 16));

const rgbToHex = (r: number, g: number, b: number) =>
    `#${((1 << 24) | (r << 16) | (g << 8) | b)
        .toString(16)
        .slice(1)
        .toUpperCase()}`;

const interpolateColor = (color1: string, color2: string, t: number) => {
    const [r1, g1, b1] = hexToRgb(color1);
    const [r2, g2, b2] = hexToRgb(color2);

    const r = Math.round(r1 + (r2 - r1) * t);
    const g = Math.round(g1 + (g2 - g1) * t);
    const b = Math.round(b1 + (b2 - b1) * t);

    return rgbToHex(r, g, b);
};

export function getCaloricColor({
    value,
    goal,
    colors,
}: {
    value: number;
    goal: number;
    colors: [string, string];
}): Pick<DateHighlight, "textColor" | "backgroundColor"> {
    const lowerBound = 1 * goal;
    const upperBound = 1.1 * goal;

    let backgroundColor: string;

    if (value < lowerBound) {
        // Zmniejszamy hue im bardziej poniżej 0.8 * goal
        const deviation = (lowerBound - value) / lowerBound; // np. 0.5 = bardzo daleko
        backgroundColor = shiftHue(colors[0], -deviation * 20); // Hue przesuwa się w stronę chłodniejszych barw
    } else if (value > upperBound) {
        // Zwiększamy hue im bardziej powyżej 1.2 * goal
        const deviation = (value - upperBound) / upperBound;
        backgroundColor = shiftHue(colors[1], deviation * 60); // Hue przesuwa się w stronę cieplejszych barw
    } else {
        // Normalna interpolacja koloru
        const t = (value - lowerBound) / (upperBound - lowerBound);
        backgroundColor = interpolateColor(colors[0], colors[1], t);
    }

    const [r, g, b] = hexToRgb(backgroundColor);
    const bg = `rgba(${r},${g},${b},${value < lowerBound ? 0.07 : 0.49})`;

    return {
        textColor: "rgba(255,255,255,0.8)",
        backgroundColor: bg,
    };
}
