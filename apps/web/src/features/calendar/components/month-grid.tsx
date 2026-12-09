import { useLingui } from "@lingui/react/macro";
import { cx } from "@period/components/utils/cx";
import type { LocalDate } from "@period/core/types/local-date";
import type { CalendarDayState } from "@period/core/utils/cycle/calendar-day";
import { addDays } from "@period/core/utils/date/local-date";
import { useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";

import { formatCivilDate } from "../../../utils/format-date.ts";
import { DAY_STATE_CLASSES, DAY_STATE_NAMES } from "../constants/day-state-names.ts";
import { firstOfMonth, lastOfMonth, monthWeeks } from "../utils/month-grid.ts";

type MonthGridProps = {
  year: number;
  /** 1 to 12. */
  month: number;
  today: LocalDate;
  /** 1 (Monday) to 7 (Sunday). */
  firstDay: number;
  stateOf: (date: LocalDate) => CalendarDayState;
  /** Whether anything is logged for the day. Shown as a small dot on days that are not logged periods. */
  hasEntry: (date: LocalDate) => boolean;
  onSelect: (date: LocalDate) => void;
  /** Page up and page down ask for the month before or after. */
  onStep: (step: -1 | 1) => void;
};

/** Which date a key moves to, or `null` for a key the grid does not handle. */
function moveTarget(
  key: string,
  from: LocalDate,
  first: LocalDate,
  last: LocalDate,
): LocalDate | null {
  const steps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
  const step = steps[key];
  if (step !== undefined) {
    const target = addDays(from, step);
    return target < first || target > last ? from : target;
  }
  if (key === "Home") return first;
  if (key === "End") return last;
  return null;
}

/**
 * One month as a grid of days. Each day is a button named by its full date and its state in words
 * ("Wednesday 9 December 2026, period, logged, today"), and every state also has its own pattern, so
 * colour is never the only cue. One day is a tab stop. Arrow keys move by a day or a week, Home and End
 * go to the first and last day, and Page up and Page down change month.
 */
export function MonthGrid({
  year,
  month,
  today,
  firstDay,
  stateOf,
  hasEntry,
  onSelect,
  onStep,
}: MonthGridProps) {
  const { t, i18n } = useLingui();
  const first = firstOfMonth(year, month);
  const last = lastOfMonth(year, month);
  const weeks = monthWeeks(year, month, firstDay);
  const inThisMonth = (date: LocalDate) => date >= first && date <= last;
  const [chosen, setChosen] = useState<LocalDate>(inThisMonth(today) ? today : first);
  // After the month changes the tab stop must be a day of the new month.
  const active = inThisMonth(chosen) ? chosen : inThisMonth(today) ? today : first;
  const grid = useRef<HTMLTableElement>(null);

  function focusDay(date: LocalDate) {
    setChosen(date);
    grid.current?.querySelector<HTMLElement>(`[data-date="${date}"]`)?.focus();
  }

  function onKeyDown(event: ReactKeyboardEvent) {
    if (event.key === "PageUp" || event.key === "PageDown") {
      event.preventDefault();
      onStep(event.key === "PageUp" ? -1 : 1);
      return;
    }
    const target = moveTarget(event.key, active, first, last);
    if (target === null) return;
    event.preventDefault();
    focusDay(target);
  }

  // The number on a day is written in the language's own digits, like the date in its name, so the two always agree.
  const dayNumber = new Intl.NumberFormat(i18n.locale);
  const weekdayLong = new Intl.DateTimeFormat(i18n.locale, { weekday: "long", timeZone: "UTC" });
  const weekdayNarrow = new Intl.DateTimeFormat(i18n.locale, {
    weekday: "narrow",
    timeZone: "UTC",
  });
  const head = (weeks[0] ?? []).map((day) => {
    const [y, m, d] = day.date.split("-").map(Number);
    const moment = Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1);
    return {
      date: day.date,
      long: weekdayLong.format(moment),
      narrow: weekdayNarrow.format(moment),
    };
  });
  const monthName = new Intl.DateTimeFormat(i18n.locale, {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(Date.UTC(year, month - 1, 1));

  return (
    <table
      ref={grid}
      aria-label={monthName}
      className="w-full table-fixed border-separate border-spacing-0.5"
    >
      <thead>
        <tr>
          {head.map((day) => (
            <th key={day.date} scope="col" className="p-1 text-xs font-medium text-tertiary">
              <span aria-hidden="true">{day.narrow}</span>
              <span className="sr-only">{day.long}</span>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {weeks.map((week) => (
          <tr key={week[0]?.date}>
            {week.map((day) => {
              // Days of the neighbouring months are left empty, so there is nothing to tap by mistake.
              if (!day.inMonth) return <td key={day.date} aria-hidden="true" className="h-11" />;
              const state = stateOf(day.date);
              const isToday = day.date === today;
              const words = [
                formatCivilDate(day.date, i18n.locale, { weekday: true, year: true }),
                ...(state === "none" ? [] : [i18n._(DAY_STATE_NAMES[state])]),
                ...(hasEntry(day.date) && state !== "logged-period" ? [t`something logged`] : []),
                ...(isToday ? [t`today`] : []),
              ].join(", ");
              return (
                <td key={day.date} className="p-0">
                  <button
                    type="button"
                    data-date={day.date}
                    data-state={state}
                    aria-label={words}
                    tabIndex={day.date === active ? 0 : -1}
                    onFocus={() => setChosen(day.date)}
                    onKeyDown={onKeyDown}
                    onClick={() => onSelect(day.date)}
                    className={cx(
                      "relative grid h-11 w-full cursor-pointer place-items-center rounded-xl border border-transparent bg-secondary text-sm text-primary outline-brand transition duration-100 ease-linear focus-visible:z-10 focus-visible:outline-4 focus-visible:outline-offset-2",
                      state !== "none" && DAY_STATE_CLASSES[state],
                      isToday &&
                        "z-[1] font-semibold outline-2 outline-offset-1 outline-[var(--color-brand-600)]",
                    )}
                  >
                    {dayNumber.format(Number(day.date.slice(8)))}
                    {hasEntry(day.date) && state !== "logged-period" && (
                      <span
                        aria-hidden="true"
                        className="absolute top-1 right-1.5 size-1.5 rounded-full bg-[var(--color-brand-600)]"
                      />
                    )}
                  </button>
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
