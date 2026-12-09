"use client";

import { cx } from "@period/components/utils/cx";
import type { ReactNode } from "react";
import { Checkbox as AriaCheckbox } from "react-aria-components";

type CheckboxProps = {
    isSelected: boolean;
    onChange: (selected: boolean) => void;
    /** The label, which is also the checkbox's name for a screen reader. */
    children: ReactNode;
    isDisabled?: boolean;
    className?: string;
};

/**
 * A tick box with a label beside it. It is built on React Aria's Checkbox, so a tap on the label ticks it
 * and the space key works. The tick is drawn as well as coloured, so the state never depends on colour,
 * and the whole row is at least 44 pixels tall.
 */
export function Checkbox({ isSelected, onChange, children, isDisabled, className }: CheckboxProps) {
    return (
        <AriaCheckbox
            isSelected={isSelected}
            onChange={onChange}
            isDisabled={isDisabled}
            className={cx("flex min-h-11 cursor-pointer items-center gap-3 text-md text-primary", isDisabled && "cursor-not-allowed opacity-50", className)}
        >
            {({ isSelected: selected, isFocusVisible }) => (
                <>
                    <span
                        aria-hidden="true"
                        className={cx(
                            "grid size-6 shrink-0 place-items-center rounded-md ring-1 ring-inset",
                            selected ? "bg-brand-solid text-white ring-transparent" : "bg-primary ring-primary",
                            isFocusVisible && "outline-2 outline-offset-2 outline-brand",
                        )}
                    >
                        {selected && (
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" className="size-4">
                                <path d="M5 12.5l4.5 4.5L19 7" />
                            </svg>
                        )}
                    </span>
                    {children}
                </>
            )}
        </AriaCheckbox>
    );
}
