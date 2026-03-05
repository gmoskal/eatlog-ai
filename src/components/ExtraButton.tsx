import { CSSProperties, PropsWithChildren } from "react"
import { useSpring, animated } from "react-spring"
import { IonIcon } from "@ionic/react"
import { addOutline, chevronDownOutline } from "ionicons/icons"
export const PlusIcon = (p: { deg?: boolean; style?: CSSProperties }) => {
    const springStyles = useSpring({
        transform: `rotate(${p.deg ? 45 : 0}deg)`,
        config: { tension: 200, friction: 15 },
    })
    return (
        <animated.div
            style={{ display: "inline-block", ...springStyles, ...p.style }}
        >
                <IonIcon
                    icon={addOutline}
                    style={{
                        fontSize: "32px",
                        color: "var(--ion-color-primary-contrast)",
                    }}
                />
        </animated.div>
    )}
export const ArrowIcon = (p: {
    deg?: boolean
    style?: React.CSSProperties}) => {
    const springStyles = useSpring({
        transform: `rotate(${p.deg ? 180 : 0}deg)`,
        config: { tension: 200, friction: 15 },
    })
    return (
        <animated.div
            style={{
                display: "inline-block",
                width: 24,
                height: 24,
                transformOrigin: "50% 50%",
                ...springStyles,
                ...p.style,
            }}
        >
                <IonIcon
                    icon={chevronDownOutline}
                    style={{
                        fontSize: "23px",
                        color: "var(--ion-color-primary-contrast)",
                    }}
                />
        </animated.div>
    )}
import { to } from "react-spring"
type ExtraButtonProps = {
    onClick: () => void
    selected: boolean
    style?: CSSProperties
    selectedColors?: [string, string]
    colors?: [string, string]
    open?: boolean}
export const ExtraButton = ({
    onClick,
    selected,
    style,
    children,
    ...p
}: PropsWithChildren<ExtraButtonProps>) => {
    const { color1, color2 } = useSpring({
        color1: selected
            ? p.selectedColors?.[0] || "#333"
            : p.colors?.[0] || "#111",
        color2: selected
            ? p.selectedColors?.[1] || "#222"
            : p.colors?.[1] || "#050505",
        config: { tension: 200, friction: 20 },
    })
    return (
        <animated.div
            onClick={onClick}
            style={{
                ...style,
                cursor: "pointer",
                zIndex: 1000,

                padding: "10px 20px",
                transition: "all 0.2 linear",
                fontWeight: 500,
                fontSize: 18,
                minWidth: 50,
                height: 50,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: to(
                    [color1, color2],
                    (c1, c2) => `linear-gradient(155deg, ${c1}, ${c2})`
                ),
            }}
        >
            {children}
        </animated.div>
    )}
