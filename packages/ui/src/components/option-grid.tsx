import { cx } from "@period/components/utils/cx";
import type { ReactNode } from "react";
import { Radio, RadioGroup } from "react-aria-components";

import { Icon } from "./icon.tsx";
import { Tooltip } from "./tooltip.tsx";

export type Option<T extends string> = {
  value: T;
  /** The option's name, read by a screen reader and shown as a tooltip. */
  label: string;
  /** What is drawn in the cell: a small preview, a swatch, an icon. */
  preview: ReactNode;
};

type OptionGridProps<T extends string> = {
  /** Names the group for a screen reader, for example "Hair style". */
  label: string;
  /** `null` when nothing is chosen yet. */
  value: T | null;
  options: readonly Option<T>[];
  onChange: (value: T) => void;
  columns?: 2 | 3 | 4 | 5 | 6;
};

const COLUMNS = {
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-4",
  5: "grid-cols-5",
  6: "grid-cols-6",
} as const;

/**
 * A grid of choices, one of which is selected. It is a radio group, so arrow keys move through it and
 * a screen reader hears "Hair style, Curly, selected, 5 of 12". The selected cell has a ring and a
 * check mark in its corner, so selection never depends on colour.
 */
export function OptionGrid<T extends string>({
  label,
  value,
  options,
  onChange,
  columns = 6,
}: OptionGridProps<T>) {
  return (
    <RadioGroup
      aria-label={label}
      value={value}
      onChange={(next) => onChange(next as T)}
      orientation="horizontal"
      className={cx("grid gap-1", COLUMNS[columns])}
    >
      {options.map((option) => (
        <Radio
          key={option.value}
          value={option.value}
          aria-label={option.label}
          className={({ isSelected, isFocusVisible }) =>
            cx(
              "relative grid min-h-11 cursor-pointer place-items-center rounded-xl bg-secondary p-1 transition duration-100 ease-linear",
              isSelected && "ring-2 ring-brand ring-inset",
              isFocusVisible && "z-10 outline-2 outline-offset-2 outline-brand",
            )
          }
        >
          {({ isSelected }) => (
            <>
              <Tooltip
                text={option.label}
                className="grid size-full place-items-center [&>*]:max-w-full"
              >
                {option.preview}
              </Tooltip>
              {isSelected && (
                <span
                  aria-hidden="true"
                  className="absolute top-1 right-1 grid size-4 place-items-center rounded-full bg-brand-solid text-white"
                >
                  <Icon name="check" className="size-2.5" strokeWidth={3} />
                </span>
              )}
            </>
          )}
        </Radio>
      ))}
    </RadioGroup>
  );
}
