import { useLingui } from "@lingui/react/macro";
import { NumberStepper } from "@period/components/base/number-stepper/number-stepper";
import type { LengthRange } from "@period/core/types/cycle-profile";
import { setRangeValue } from "@period/core/utils/cycle/set-range-value";

type RangeStepperProps = {
  /** Names the group, for example "Days between periods". */
  label: string;
  value: LengthRange;
  onChange: (value: LengthRange) => void;
  min: number;
  max: number;
};

const KEYS = ["shortest", "usual", "longest"] as const;

/**
 * The three numbers that describe a range in your own experience: the shortest, the usual and the longest.
 * Each has a minus and a plus and can be typed. Moving one past its neighbour moves the neighbour too, so
 * the order shortest, usual, longest always holds.
 */
export function RangeStepper({ label, value, onChange, min, max }: RangeStepperProps) {
  const { t } = useLingui();
  const names = { shortest: t`Shortest`, usual: t`Usual`, longest: t`Longest` };
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-sm font-medium text-secondary">{label}</legend>
      {KEYS.map((key) => (
        <NumberStepper
          key={key}
          label={names[key]}
          value={value[key]}
          min={min}
          max={max}
          unit="day"
          onChange={(next) => onChange(setRangeValue(value, key, next, min, max))}
        />
      ))}
    </fieldset>
  );
}
