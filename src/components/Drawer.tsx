import { IonModal } from "@ionic/react";
import { PropsWithChildren, useRef, useEffect, useState } from "react";

type F0 = () => void;

export type GestureDrawerCmds = {
    open: F0;
    toggle: F0;
    close: F0;
};

export type DrawerProps = {
    delegateCommands: (cmds: GestureDrawerCmds) => void;
    closeHeight: number;
    openHeightPercent: number;
};

export const emptyCommands: GestureDrawerCmds = {
    open: () => null,
    toggle: () => null,
    close: () => null,
};

export type UseDrawerCmds = {
    cmds: GestureDrawerCmds;
    setCmds: DrawerProps["delegateCommands"];
};

export const useDrawerCmds = (): UseDrawerCmds => {
    const [cmds, setCmds] = useState(emptyCommands);
    return { cmds, setCmds };
};

export const Drawer = (p: PropsWithChildren<DrawerProps>) => {
    const modal = useRef<HTMLIonModalElement>(null);
    const closeBP = Math.min(1, p.closeHeight / window.innerHeight);
    const openBP = Math.min(1, p.openHeightPercent);
    const breakpoints = [closeBP, openBP];
    const [isOpen, setIsOpen] = useState(false);
    const [isDismissed, setIsDissmised] = useState(true);

    useEffect(() => {
        p.delegateCommands({
            open: () => {
                setIsOpen(true);
                setIsDissmised(false);
                modal.current?.setCurrentBreakpoint(openBP);
            },
            close: () => {
                modal.current?.setCurrentBreakpoint(closeBP);
            },
            toggle: () => {
                modal.current?.getCurrentBreakpoint().then((current) => {
                    const next = current === closeBP ? openBP : closeBP;
                    modal.current?.setCurrentBreakpoint(next);
                });
            },
        });
    }, [p.delegateCommands, closeBP, openBP]);

    if (isDismissed) return null;
    return (
        <IonModal
            key={"123"}
            breakpoints={breakpoints}
            ref={modal}
            isOpen
            initialBreakpoint={isOpen ? openBP : closeBP}
            backdropDismiss={true}
            backdropBreakpoint={0.5}
            onDidDismiss={() => {
                setIsOpen(false);
                setIsDissmised(true);
            }}
            id="drawer"
            canDismiss={true}
        >
            {p.children}
        </IonModal>
    );
};
