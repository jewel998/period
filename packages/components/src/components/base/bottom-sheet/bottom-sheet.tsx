"use client";

import { PortalContainerContext } from "@period/components/utils/portal-container";
import type { ReactNode } from "react";
import { useRef, useState } from "react";
import { Drawer } from "vaul";

type BottomSheetProps = {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    /** The sheet's name, shown at the top and read out when it opens. */
    title: string;
    /** The name of the close button. */
    closeLabel: string;
    children: ReactNode;
};

/**
 * A sheet that rises from the bottom of the screen, built on Vaul. It can be dragged down to close, and a
 * quick flick closes it too. It is also a modal dialog: a labelled title, a visible close button, focus kept
 * inside while it is open, Escape or a tap outside to close, and focus returned to what opened it. Lists
 * inside it, such as a `Select`, open within the sheet, so choosing from one does not count as leaving it.
 * Flat, with no shadow: a dim layer behind it separates it from the page.
 */
export function BottomSheet({ isOpen, onOpenChange, title, closeLabel, children }: BottomSheetProps) {
    const [container, setContainer] = useState<HTMLElement | null>(null);
    // What had focus when the sheet opened, so focus can go back to it when the sheet closes.
    const opener = useRef<HTMLElement | null>(null);
    return (
        <Drawer.Root open={isOpen} onOpenChange={onOpenChange}>
            <Drawer.Portal>
                <Drawer.Overlay className="fixed inset-0 z-50 bg-black/40" />
                <Drawer.Content
                    ref={setContainer}
                    aria-describedby={undefined}
                    onOpenAutoFocus={() => {
                        opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
                    }}
                    onCloseAutoFocus={(event) => {
                        event.preventDefault();
                        opener.current?.focus();
                    }}
                    className="fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[85dvh] w-full max-w-md flex-col rounded-t-2xl bg-primary outline-none"
                >
                    <PortalContainerContext.Provider value={container}>
                        <div aria-hidden="true" className="mx-auto mt-2 h-1.5 w-10 shrink-0 rounded-full bg-tertiary" />
                        <div className="flex flex-col gap-4 overflow-auto p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                            <div className="flex items-start justify-between gap-3">
                                <Drawer.Title className="font-display text-display-xs text-primary">{title}</Drawer.Title>
                                <Drawer.Close
                                    aria-label={closeLabel}
                                    className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-secondary outline-brand hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2"
                                >
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden="true" focusable="false" className="size-5">
                                        <path d="M6 6l12 12M18 6L6 18" />
                                    </svg>
                                </Drawer.Close>
                            </div>
                            {children}
                        </div>
                    </PortalContainerContext.Provider>
                </Drawer.Content>
            </Drawer.Portal>
        </Drawer.Root>
    );
}
