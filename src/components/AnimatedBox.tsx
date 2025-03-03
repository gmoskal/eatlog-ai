import { PropsWithChildren } from "react";
import { useSpring, animated } from "react-spring";

type AnimatedBoxProps = {
    closeHeightPx: number;
    openHeightPx: number;
    isOpen: boolean;
    animateOpacity?: boolean;
    bg?: string;
};

export const AnimatedBox = (p: PropsWithChildren<AnimatedBoxProps>) => {
    const springStyles = useSpring({
        height: p.isOpen ? p.openHeightPx : p.closeHeightPx,
        background: p.bg,

        opacity: p.animateOpacity ? (p.isOpen ? 1 : 0) : 1,
        config: {
            tension: 200, // "sztywność" sprężyny
            friction: 20, // "tarcie" sprężyny
        },
    });

    return (
        <animated.div
            style={{
                ...springStyles,
                width: "100%",
                margin: "0 auto",
                display: "flex",
                alignItems: "center",
                flexDirection: "column",
                borderRadius: "16px",

                overflow: "hidden",
                left: 0,
            }}
        >
            {p.children}
        </animated.div>
    );
};
