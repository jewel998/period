"use client";

import { cx } from "@period/components/utils/cx";
import { usePortalContainer } from "@period/components/utils/portal-container";
import type { Key } from "react-aria-components";
import {
    Select as AriaSelect,
    Button,
    Label,
    ListBox,
    ListBoxItem,
    Popover,
    SelectValue,
} from "react-aria-components";

export type SelectOption<T extends string> = { id: T; label: string };

type SelectProps<T extends string> = {
    /** Always shown above the field, and the control's name for a screen reader. */
    label: string;
    /** Shown until something is chosen. */
    placeholder: string;
    options: readonly SelectOption<T>[];
    /** `null` when nothing is chosen yet. */
    value: T | null;
    onChange: (value: T) => void;
    isRequired?: boolean;
    isDisabled?: boolean;
    className?: string;
};

function Chevron({ className }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
            className={cx("size-5 shrink-0", className)}
        >
            <path d="M6 9l6 6 6-6" />
        </svg>
    );
}

function Tick() {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            focusable="false"
            className="size-4.5 shrink-0 text-brand-secondary"
        >
            <path d="M5 12.5l4.5 4.5L19 7" />
        </svg>
    );
}

/**
 * A single choice from a list. The field is a button that opens a list under it, the list scrolls, and
 * the chosen row has a tick. It is built on React Aria's Select, so a screen reader hears "Month,
 * collapsed, pop-up button", the arrow keys, type-ahead and Escape all work, and a form still gets
 * the value. Flat, with no shadow: the list is separated from the page by a ring, not a drop shadow.
 */
export function Select<T extends string>({
    label,
    placeholder,
    options,
    value,
    onChange,
    isRequired,
    isDisabled,
    className,
}: SelectProps<T>) {
    const container = usePortalContainer();
    return (
        <AriaSelect
            selectedKey={value}
            onSelectionChange={(key: Key | null) => key !== null && onChange(String(key) as T)}
            placeholder={placeholder}
            isRequired={isRequired}
            isDisabled={isDisabled}
            className={cx("group flex flex-col gap-1.5", className)}
        >
            <Label className="text-sm font-medium text-secondary">{label}</Label>
            <Button
                className={({ isFocusVisible, isDisabled: disabled }) =>
                    cx(
                        "flex min-h-11 w-full cursor-pointer items-center justify-between gap-1 rounded-lg bg-primary pr-3 pl-3.5 text-left text-md text-primary ring-1 ring-primary transition duration-100 ease-linear ring-inset",
                        "group-data-[open]:ring-2 group-data-[open]:ring-brand",
                        isFocusVisible && "outline-2 outline-offset-2 outline-brand",
                        disabled && "cursor-not-allowed opacity-50",
                    )
                }
            >
                <SelectValue className="truncate data-[placeholder]:text-tertiary" />
                <Chevron className="text-tertiary transition duration-100 ease-linear group-data-[open]:rotate-180" />
            </Button>
            <Popover
                offset={6}
                UNSTABLE_portalContainer={container ?? undefined}
                className="z-50 max-h-72 w-(--trigger-width) overflow-auto rounded-xl bg-primary p-1 ring-1 ring-secondary ring-inset"
            >
                <ListBox className="flex flex-col gap-0.5 outline-none">
                    {options.map((option) => (
                        <ListBoxItem
                            key={option.id}
                            id={option.id}
                            textValue={option.label}
                            className={({ isFocused, isSelected }) =>
                                cx(
                                    "flex min-h-11 cursor-pointer items-center justify-between gap-2 rounded-lg px-3 text-md text-primary outline-none",
                                    isFocused && "bg-secondary",
                                    isSelected && "font-semibold",
                                )
                            }
                        >
                            {({ isSelected }) => (
                                <>
                                    <span className="truncate">{option.label}</span>
                                    {isSelected && <Tick />}
                                </>
                            )}
                        </ListBoxItem>
                    ))}
                </ListBox>
            </Popover>
        </AriaSelect>
    );
}
