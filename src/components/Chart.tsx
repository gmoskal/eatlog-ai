import { useRef, useState, useEffect } from "react";
import { useSprings, animated } from "@react-spring/web";
import { changeOpacity } from "../utils";

export type ChartData = {
    value: number;
    label: string;
    color: string;
    id: string;
};

type Props = {
    data: ChartData[];
    height: number;
    expectedValue?: number;
    showExpectedLine?: boolean;
    gap?: number; // konfigurowalne odstępy między słupkami (domyślnie 2)
    selectedId?: string;
    maxData?: number;
    onSelect?: (id: string) => void;
};

export function VerticalBarChart({
    data,
    expectedValue,
    height,
    gap = 2,
    selectedId,
    onSelect,
    ...p
}: Props) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [width, setWidth] = useState<number>(200);

    useEffect(() => {
        if (!containerRef.current) return;
        const ro = new ResizeObserver(([entry]) => {
            setWidth(entry.contentRect.width);
        });
        ro.observe(containerRef.current);
        return () => ro.disconnect();
    }, []);

    const chartHeight = height || 100;
    const n = data.length;
    // Obliczamy szerokość słupka tak, by (n słupków + n-1 odstępów) = szerokość kontenera
    const barWidth = n > 0 ? (width - gap * (n - 1)) / n : 0;

    const maxData =
        p.maxData || data.reduce((max, d) => Math.max(max, d.value), 0);
    const rawMaxValue =
        expectedValue != null ? Math.max(maxData, expectedValue) : maxData;
    const maxValue = rawMaxValue === 0 ? 1 : rawMaxValue; // zabezpieczenie przed dzieleniem przez 0

    const springs = useSprings(
        n,
        data.map((d) => ({
            from: { animatedValue: 0 },
            to: { animatedValue: (d.value / maxValue) * chartHeight },
            config: { duration: 500 },
        }))
    );
    const y1 = chartHeight - ((expectedValue || 0) / maxValue) * chartHeight;
    return (
        <div
            ref={containerRef}
            style={{
                width: "100%",
                height: "100%",
                boxSizing: "border-box",
            }}
        >
            <svg
                style={{ width: "100%", height: "100%" }}
                viewBox={`0 0 ${width} ${chartHeight}`}
                preserveAspectRatio="none"
            >
                {springs.map((spring, i) => {
                    const x = i * (barWidth + gap);
                    return (
                        <animated.rect
                            key={i}
                            x={x}
                            y={spring.animatedValue.to((v) => chartHeight - v)}
                            width={barWidth}
                            height={spring.animatedValue}
                            onClick={() => onSelect?.(data[i].id)}
                            fill={
                                data[i].id === selectedId || data.length === 1
                                    ? changeOpacity(data[i].color, 1)
                                    : data[i].color
                            }
                        />
                    );
                })}
                {p.showExpectedLine && (
                    <>
                        <line
                            x1={0}
                            x2={width}
                            y1={y1}
                            y2={y1}
                            stroke="#183575"
                            strokeOpacity={0.9}
                            strokeWidth={2}
                            strokeDashoffset={12}
                            strokeDasharray={5}
                        />
                    </>
                )}
            </svg>
        </div>
    );
}
