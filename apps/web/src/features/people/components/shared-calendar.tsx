import { Trans, useLingui } from "@lingui/react/macro";
import type { LocalDate } from "@period/core/types/local-date";
import type { DocData } from "@period/firebase/types/doc-store";
import { IconButton } from "@period/ui/components/icon-button";
import { useMemo, useState } from "react";

import { Legend } from "../../../components/legend.tsx";
import { MonthGrid } from "../../../components/month-grid.tsx";
import { DAY_STATE_NAMES } from "../../../constants/day-state-names.ts";
import { formatCivilDate } from "../../../utils/format-date.ts";
import { shiftMonth } from "../../../utils/month-grid.ts";
import {
  hasSharedCalendar,
  lastSharedDate,
  sharedDayState,
  sharedWindows,
} from "../utils/shared-calendar.ts";

type SharedCalendarProps = {
  /** The views the other person shared, as they came from the account. They are checked here before they are drawn. */
  views: Record<string, DocData>;
  today: LocalDate;
  /** 1 (Monday) to 7 (Sunday). */
  firstDay: number;
};

const monthIndex = (m: { year: number; month: number }) => m.year * 12 + m.month;

/**
 * Someone else's calendar, as they chose to share it: the days their next periods are likely on, the days around them
 * they could shift to, and their fertile days if they gave those. It looks and reads like her own calendar, with the same
 * patterns and words, but there is nothing in it that was logged: only the dates the other person's app worked out. Tapping
 * a day reads it in words. It reaches as far as what was shared, and no further. The calendar says it all, so the dates
 * are not listed again beside it.
 */
export function SharedCalendar({ views, today, firstDay }: SharedCalendarProps) {
  const { t, i18n } = useLingui();
  const shared = useMemo(() => sharedWindows(views), [views]);
  const current = { year: Number(today.slice(0, 4)), month: Number(today.slice(5, 7)) };
  const last = lastSharedDate(shared);
  const latest = last
    ? { year: Number(last.slice(0, 4)), month: Number(last.slice(5, 7)) }
    : current;
  const [shown, setShown] = useState(current);
  const [selected, setSelected] = useState<LocalDate | null>(null);
  const canGoBack = monthIndex(shown) > monthIndex(current);
  const canGoForward = monthIndex(shown) < monthIndex(latest);
  const step = (by: -1 | 1) => {
    if (by === -1 ? canGoBack : canGoForward) setShown((m) => shiftMonth(m.year, m.month, by));
  };

  if (!hasSharedCalendar(shared)) {
    return (
      <p className="text-md text-tertiary">
        <Trans>There are no dates to show yet.</Trans>
      </p>
    );
  }

  const monthTitle = new Intl.DateTimeFormat(i18n.locale, {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(Date.UTC(shown.year, shown.month - 1, 1));
  const states = [
    ...(shared.periods.length > 0 ? (["likely-period", "possible-period"] as const) : []),
    ...(shared.fertile.length > 0 ? (["fertile-likely", "fertile-possible"] as const) : []),
  ];
  const selectedState = selected ? sharedDayState(selected, shared) : "none";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <IconButton
            icon="back"
            label={t`Previous month`}
            isDisabled={!canGoBack}
            onPress={() => step(-1)}
          />
          <h3 aria-live="polite" className="font-display text-display-xs text-primary">
            {monthTitle}
          </h3>
          <IconButton
            icon="next"
            label={t`Next month`}
            isDisabled={!canGoForward}
            onPress={() => step(1)}
          />
        </div>
        <MonthGrid
          key={`${shown.year}-${shown.month}`}
          year={shown.year}
          month={shown.month}
          today={today}
          firstDay={firstDay}
          stateOf={(date) => sharedDayState(date, shared)}
          hasEntry={() => false}
          onSelect={setSelected}
          onStep={step}
        />
        <output className="block min-h-5 text-sm text-secondary">
          {selected
            ? `${formatCivilDate(selected, i18n.locale, { weekday: true, year: true })}: ${
                selectedState === "none"
                  ? t`nothing marked`
                  : i18n._(DAY_STATE_NAMES[selectedState])
              }`
            : ""}
        </output>
      </div>

      <Legend states={states} />

      <p className="text-sm text-tertiary">
        {shared.irregular ? (
          <Trans>Their cycles vary, so these dates are wide guesses and can move.</Trans>
        ) : (
          <Trans>These dates are estimates and can move.</Trans>
        )}
        {shared.fertileHidden && (
          <>
            {" "}
            <Trans>Their cycles vary too much to say when their fertile days are.</Trans>
          </>
        )}
      </p>
    </div>
  );
}
