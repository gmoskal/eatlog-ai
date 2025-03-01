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
    openHeightPercent?: number;
    openHeightPx?: number;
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
    const openBP = p.openHeightPx
        ? Math.min(1, p.openHeightPx / window.innerHeight)
        : Math.min(1, p.openHeightPercent || 0.9);
    const breakpoints = [closeBP, openBP];
    const [isOpen, setIsOpen] = useState(false);
    const [isDismissed, setIsDissmised] = useState(true);
    const open = () => {
        setIsOpen(true);
        setIsDissmised(false);
        modal.current?.setCurrentBreakpoint(openBP);
    };
    const close = () => {
        modal.current?.setCurrentBreakpoint(closeBP);
    };
    useEffect(() => {
        p.delegateCommands({
            open,
            close,
            toggle: () => {
                if (!isOpen) {
                    open();
                    return;
                }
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
            id="drawer"
            onDidDismiss={() => {
                setIsOpen(false);
                setIsDissmised(true);
            }}
            canDismiss={true}
        >
            {p.children}
        </IonModal>
    );
};
