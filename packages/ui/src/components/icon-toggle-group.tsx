import { cx } from "@period/components/utils/cx";
import { Radio, RadioGroup } from "react-aria-components";

import type { IconName } from "../constants/icon-paths.ts";
import { Icon } from "./icon.tsx";
import { Tooltip } from "./tooltip.tsx";

export type IconToggleOption<T extends string> = {
  value: T;
  /** The choice's name, read by a screen reader and shown as a tooltip. */
  label: string;
  icon: IconName;
};

type IconToggleGroupProps<T extends string> = {
  /** What the group chooses, read by a screen reader. */
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: readonly IconToggleOption<T>[];
};

/**
 * A few choices as icon buttons in one bordered group, only one of them on. It is a radio group, so the arrow keys move
 * between them. The chosen one is filled solid and the others are plain, so the difference is one of weight and not only of hue,
 * and each has its name in a tooltip.
 */
export function IconToggleGroup<T extends string>({
  label,
  value,
  onChange,
  options,
}: IconToggleGroupProps<T>) {
  return (
    <RadioGroup
      aria-label={label}
      value={value}
      onChange={(next) => onChange(next as T)}
      orientation="horizontal"
      className="inline-flex w-fit gap-0.5 rounded-xl bg-primary p-0.5 ring-1 ring-primary"
    >
      {options.map((option) => (
        <Radio
          key={option.value}
          value={option.value}
          aria-label={option.label}
          className={({ isSelected, isFocusVisible }) =>
            cx(
              "relative grid min-h-11 min-w-14 cursor-pointer place-items-center rounded-[10px] px-3 transition duration-100 ease-linear",
              isSelected ? "bg-brand-solid text-white" : "text-secondary hover:bg-primary_hover",
              isFocusVisible && "outline-2 outline-offset-2 outline-brand",
            )
          }
        >
          <Tooltip text={option.label} className="grid place-items-center">
            <Icon name={option.icon} className="size-5" />
          </Tooltip>
        </Radio>
      ))}
    </RadioGroup>
  );
}
