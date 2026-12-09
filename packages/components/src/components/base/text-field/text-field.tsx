"use client";

import { cx } from "@period/components/utils/cx";
import { FieldError, Input, Label, Text, TextField as AriaTextField } from "react-aria-components";

type TextFieldProps = {
    /** Always shown above the field, and its name for a screen reader. */
    label: string;
    value: string;
    onChange: (value: string) => void;
    /** A line under the field that helps, such as a limit. Read with the field. */
    hint?: string;
    /** When set, the field is marked invalid and this is shown and read out. */
    error?: string;
    /** The most characters the field takes. */
    maxLength?: number;
    /**
     * `email` gives the keyboard an @ and a dot, stops the first letter becoming a capital and the text being
     * corrected, and lets the browser know it is an address. Text by default.
     */
    type?: "text" | "email";
    autoComplete?: string;
    isRequired?: boolean;
    isDisabled?: boolean;
    className?: string;
};

/**
 * A single line of text. It is built on React Aria's TextField, so the label, the hint and the error
 * are tied to the input and read out with it, and the invalid state is announced. Flat, with a ring
 * that turns heavier on focus and red when invalid.
 */
export function TextField({
    label,
    value,
    onChange,
    hint,
    error,
    maxLength,
    type = "text",
    autoComplete,
    isRequired,
    isDisabled,
    className,
}: TextFieldProps) {
    return (
        <AriaTextField
            value={value}
            onChange={onChange}
            isInvalid={error !== undefined}
            isRequired={isRequired}
            isDisabled={isDisabled}
            autoComplete={autoComplete}
            maxLength={maxLength}
            type={type}
            validationBehavior="aria"
            className={cx("group flex flex-col gap-1.5", className)}
        >
            <Label className="text-sm font-medium text-secondary">{label}</Label>
            <Input
                {...(type === "email"
                    ? { inputMode: "email" as const, autoCapitalize: "none", autoCorrect: "off", spellCheck: false }
                    : {})}
                className={({ isFocused, isInvalid, isDisabled: disabled }) =>
                    cx(
                        "min-h-11 w-full rounded-lg bg-primary px-3.5 text-md text-primary ring-1 ring-primary transition duration-100 ease-linear ring-inset placeholder:text-tertiary",
                        "outline-none",
                        isFocused && "ring-2 ring-brand",
                        isInvalid && "ring-2 ring-error",
                        disabled && "cursor-not-allowed opacity-50",
                    )
                }
            />
            {hint && (
                <Text slot="description" className="text-sm text-tertiary">
                    {hint}
                </Text>
            )}
            {error !== undefined && (
                <FieldError className="text-sm font-medium text-error-primary">{error}</FieldError>
            )}
        </AriaTextField>
    );
}
