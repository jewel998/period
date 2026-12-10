import { useLingui } from "@lingui/react/macro";
import { cx } from "@period/components/utils/cx";
import type { CalendarDayState } from "@period/core/utils/cycle/calendar-day";

import { DAY_STATE_CLASSES, DAY_STATE_NAMES } from "../constants/day-state-names.ts";

type LegendProps = {
  states: readonly Exclude<CalendarDayState, "none">[];
};

/** What each pattern on the calendar means. Each swatch is drawn exactly as the day is. */
export function Legend({ states }: LegendProps) {
  const { t, i18n } = useLingui();
  return (
    <ul aria-label={t`What the days mean`} className="grid grid-cols-2 gap-x-3 gap-y-2">
      {states.map((state) => (
        <li key={state} className="flex items-center gap-2 text-sm text-secondary">
          <span
            aria-hidden="true"
            className={cx(
              "relative inline-block size-6 shrink-0 rounded-lg",
              DAY_STATE_CLASSES[state],
            )}
          />
          {i18n._(DAY_STATE_NAMES[state])}
        </li>
      ))}
    </ul>
  );
}
