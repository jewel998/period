"use client";

import { cx } from "@period/components/utils/cx";
import { Button, Group, Input, Label, NumberField } from "react-aria-components";

type NumberStepperProps = {
    label: string;
    value: number;
    onChange: (value: number) => void;
    min: number;
    max: number;
    /** The unit shown after the number and read out, such as "day". Any unit `Intl.NumberFormat` knows. */
    unit?: string;
    className?: string;
};

const sign = "grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-primary text-secondary ring-1 ring-primary transition duration-100 ease-linear ring-inset disabled:cursor-not-allowed disabled:opacity-40 hover:bg-primary_hover";

function Minus() {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden="true" focusable="false" className="size-5">
            <path d="M5 12h14" />
        </svg>
    );
}

function Plus() {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden="true" focusable="false" className="size-5">
            <path d="M12 5v14M5 12h14" />
        </svg>
    );
}

/**
 * A number with a minus and a plus button. It is built on React Aria's NumberField, so the arrow keys,
 * Home, End and page keys work, the value and its unit are read out in the person's language, and the
 * buttons disable at the limits. The buttons are named by React Aria, in the person's language ("Increase
 * Usual"), and are 44 pixels. The number can also be typed.
 */
export function NumberStepper({
    label,
    value,
    onChange,
    min,
    max,
    unit,
    className,
}: NumberStepperProps) {
    return (
        <NumberField
            value={value}
            onChange={onChange}
            minValue={min}
            maxValue={max}
            step={1}
            formatOptions={unit ? { style: "unit", unit, unitDisplay: "long" } : undefined}
            className={cx("group flex items-center justify-between gap-3", className)}
        >
            <Label className="text-md text-secondary">{label}</Label>
            <Group className="flex items-center gap-2">
                <Button slot="decrement" className={({ isFocusVisible }) => cx(sign, "outline-brand", isFocusVisible && "outline-2 outline-offset-2")}>
                    <Minus />
                </Button>
                <Input
                    className={({ isFocusVisible }) =>
                        cx(
                            "min-h-11 w-24 rounded-lg bg-primary px-2 text-center text-md text-primary ring-1 ring-primary ring-inset outline-none",
                            isFocusVisible && "ring-2 ring-brand",
                        )
                    }
                />
                <Button slot="increment" className={({ isFocusVisible }) => cx(sign, "outline-brand", isFocusVisible && "outline-2 outline-offset-2")}>
                    <Plus />
                </Button>
            </Group>
        </NumberField>
    );
}
