import { cx } from "@period/components/utils/cx";
import { Fragment, type ReactNode } from "react";
import { Radio, RadioGroup } from "react-aria-components";

import type { IconName } from "../constants/icon-paths.ts";
import { Icon } from "./icon.tsx";
import { Tooltip } from "./tooltip.tsx";

export type IconToggleOption<T extends string> = {
  value: T;
  /** The choice's name, read by a screen reader and shown as a tooltip. */
  label: string;
} & ({ icon: IconName; preview?: never } | { preview: ReactNode; icon?: never });

type IconToggleGroupProps<T extends string> = {
  /** What the group chooses, read by a screen reader. */
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: readonly IconToggleOption<T>[];
  /** Spreads the choices over the full width with a thin divider between them. */
  divided?: boolean;
};

/**
 * A few choices as icon buttons in one bordered group, only one of them on. It is a radio group, so the arrow keys move
 * between them. The chosen one is filled solid and the others are plain, so the difference is one of weight and not only of hue,
 * and each has its name in a tooltip. With `divided` the group fills the width and a thin line separates the choices.
 */
export function IconToggleGroup<T extends string>({
  label,
  value,
  onChange,
  options,
  divided = false,
}: IconToggleGroupProps<T>) {
  return (
    <RadioGroup
      aria-label={label}
      value={value}
      onChange={(next) => onChange(next as T)}
      orientation="horizontal"
      className={cx(
        "rounded-xl bg-primary p-0.5 ring-1 ring-primary",
        divided ? "flex w-full items-center" : "inline-flex w-fit gap-0.5",
      )}
    >
      {options.map((option, index) => (
        <Fragment key={option.value}>
          {divided && index > 0 && (
            <span aria-hidden="true" className="h-6 border-s border-primary" />
          )}
          <Radio
            value={option.value}
            aria-label={option.label}
            className={({ isSelected, isFocusVisible }) =>
              cx(
                "relative grid min-h-11 cursor-pointer place-items-center rounded-[10px] transition duration-100 ease-linear",
                divided ? "min-w-0 flex-1 px-1" : "min-w-14 px-3",
                isSelected
                  ? option.preview
                    ? "bg-secondary ring-2 ring-brand ring-inset"
                    : "bg-brand-solid text-white"
                  : "text-secondary hover:bg-primary_hover",
                isFocusVisible && "outline-2 outline-offset-2 outline-brand",
              )
            }
          >
            <Tooltip text={option.label} className="grid place-items-center">
              {option.icon === undefined ? (
                option.preview
              ) : (
                <Icon name={option.icon} className="size-5" />
              )}
            </Tooltip>
          </Radio>
        </Fragment>
      ))}
    </RadioGroup>
  );
}
