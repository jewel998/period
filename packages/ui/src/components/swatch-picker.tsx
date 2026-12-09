import { cx } from "@period/components/utils/cx";
import { Radio, RadioGroup } from "react-aria-components";

import { Icon } from "./icon.tsx";
import { Tooltip } from "./tooltip.tsx";

export type Swatch<T extends string> = { value: T; label: string; color: string };

/** Whether white reads better than black on this colour. */
function isDark(hex: string): boolean {
  const value = Number.parseInt(hex.slice(1), 16);
  const luma =
    0.2126 * ((value >> 16) & 255) + 0.7152 * ((value >> 8) & 255) + 0.0722 * (value & 255);
  return luma < 140;
}

type SwatchPickerProps<T extends string> = {
  label: string;
  value: T;
  swatches: readonly Swatch<T>[];
  onChange: (value: T) => void;
};

/** A row of colour choices. Each is named for a screen reader, and the selected one has a ring close round the colour and a check. */
export function SwatchPicker<T extends string>({
  label,
  value,
  swatches,
  onChange,
}: SwatchPickerProps<T>) {
  return (
    <RadioGroup
      aria-label={label}
      value={value}
      onChange={(next) => onChange(next as T)}
      orientation="horizontal"
      className="flex flex-wrap"
    >
      {swatches.map((swatch) => (
        <Radio
          key={swatch.value}
          value={swatch.value}
          aria-label={swatch.label}
          className="relative grid size-11 cursor-pointer place-items-center rounded-full"
        >
          {({ isSelected, isFocusVisible }) => (
            <Tooltip
              text={swatch.label}
              className={cx(
                "grid size-8 place-items-center rounded-full",
                // The ring sits on the colour itself, a few pixels out, and not on the 44 pixel touch area.
                isSelected
                  ? "ring-offset-primary ring-2 ring-brand ring-offset-2"
                  : "ring-1 ring-primary ring-inset",
                isFocusVisible && "outline-2 outline-offset-[5px] outline-brand",
              )}
              style={{ backgroundColor: swatch.color }}
            >
              {isSelected && (
                <Icon
                  name="check"
                  className={isDark(swatch.color) ? "size-4 text-white" : "size-4 text-black"}
                  strokeWidth={3}
                />
              )}
            </Tooltip>
          )}
        </Radio>
      ))}
    </RadioGroup>
  );
}
