import { Trans, useLingui } from "@lingui/react/macro";
import type { LocalDate } from "@period/core/types/local-date";
import { calendarDayState } from "@period/core/utils/cycle/calendar-day";
import { detectPeriodStarts } from "@period/core/utils/cycle/detect-period-starts";
import { isLocalDate } from "@period/core/utils/date/local-date";
import { IconButton } from "@period/ui/components/icon-button";
import { Surface } from "@period/ui/components/surface";
import { getRouteApi } from "@tanstack/react-router";
import { useMemo, useState } from "react";

import { Legend } from "../../../components/legend.tsx";
import { LogDaySheet } from "../../../components/log-day-sheet.tsx";
import { MonthGrid } from "../../../components/month-grid.tsx";
import { ScreenIntro } from "../../../components/screen-intro.tsx";
import { LEGEND_STATES } from "../../../constants/day-state-names.ts";
import { useForecast } from "../../../hooks/use-forecast.ts";
import { useProfile } from "../../../hooks/use-profile.ts";
import { useClockStore } from "../../../stores/clock-store.ts";
import { useCycleStore } from "../../../stores/cycle-store.ts";
import { predictor } from "../../../stores/predictor.ts";
import { usePrefsStore } from "../../../stores/prefs-store.ts";
import { firstWeekday } from "../../../utils/first-weekday.ts";
import { shiftMonth } from "../../../utils/month-grid.ts";
import { ComingUp } from "./coming-up.tsx";
import { DaySheet } from "./day-sheet.tsx";

const route = getRouteApi("/calendar");

/** How far back the calendar goes: as far as a day can be logged. Ahead, as far as the forecast reaches, about six months. */
const MONTHS_BACK = 12;
const MONTHS_AHEAD = 7;

const monthIndex = (m: { year: number; month: number }) => m.year * 12 + m.month;

/**
 * Calendar: one month at a time, each day drawn in the state the cycle engine gives it, with a legend. Tap
 * a day to read it, log it, change it or remove it. A day inside an assumed period asks whether the period
 * really started. The open day and sheet are in the address, so the back button closes them.
 */
export function CalendarScreen() {
  const { t, i18n } = useLingui();
  const today = useClockStore((s) => s.today);
  const { profile } = useProfile();
  const cycle = useCycleStore((s) => s.profile);
  const days = useCycleStore((s) => s.days);
  const logDay = useCycleStore((s) => s.logDay);
  // Her own choice of first day wins over the language's.
  const weekStart = usePrefsStore((s) => s.weekStart);
  const logPeriodDay = useCycleStore((s) => s.logPeriodDay);
  const removeDay = useCycleStore((s) => s.removeDay);
  const forecast = useForecast();
  const { date, sheet } = route.useSearch();
  const navigate = route.useNavigate();

  const [shown, setShown] = useState(() => ({
    year: Number(today.slice(0, 4)),
    month: Number(today.slice(5, 7)),
  }));
  const current = { year: Number(today.slice(0, 4)), month: Number(today.slice(5, 7)) };
  const earliest = shiftMonth(current.year, current.month, -MONTHS_BACK);
  const latest = shiftMonth(current.year, current.month, MONTHS_AHEAD);
  const canGoBack = monthIndex(shown) > monthIndex(earliest);
  const canGoForward = monthIndex(shown) < monthIndex(latest);
  const step = (by: -1 | 1) => {
    if (by === -1 ? canGoBack : canGoForward) setShown((m) => shiftMonth(m.year, m.month, by));
  };

  const starts = useMemo(
    () => (cycle ? detectPeriodStarts(days, cycle, today) : []),
    [cycle, days, today],
  );
  const entries = useMemo(() => new Map(days.map((d) => [d.date, d])), [days]);

  if (!profile?.tracksCycle || !cycle || !forecast) {
    return (
      <>
        <ScreenIntro title={<Trans>Calendar</Trans>}>
          <Trans>Your logged and expected days, month by month.</Trans>
        </ScreenIntro>
        <Surface aria-label={t`Calendar is off`} className="flex flex-col gap-2">
          <p className="font-display text-display-sm text-primary">
            <Trans>The calendar is for tracking a cycle</Trans>
          </p>
          <p className="text-md text-tertiary">
            <Trans>You can turn cycle tracking on in Settings whenever you like.</Trans>
          </p>
        </Surface>
      </>
    );
  }

  const stateOf = (d: LocalDate) => calendarDayState(d, starts, forecast);
  const open = (next: LocalDate | undefined, which: "day" | "log" | undefined) =>
    void navigate({ search: (prev) => ({ ...prev, date: next, sheet: which }) });
  const selected = date && isLocalDate(date) ? date : null;
  const selectedState = selected ? stateOf(selected) : "none";
  const assumed = selected
    ? (forecast.assumed.find((a) => a.days.includes(selected))?.start ?? null)
    : null;

  const monthTitle = new Intl.DateTimeFormat(i18n.locale, {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(Date.UTC(shown.year, shown.month - 1, 1));

  return (
    <>
      <ScreenIntro title={<Trans>Calendar</Trans>}>
        <Trans>Your logged and expected days, month by month.</Trans>
      </ScreenIntro>

      <Surface aria-label={t`Month`} className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <IconButton
            icon="back"
            label={t`Previous month`}
            isDisabled={!canGoBack}
            onPress={() => step(-1)}
          />
          <h2 aria-live="polite" className="font-display text-display-xs text-primary">
            {monthTitle}
          </h2>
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
          firstDay={weekStart ?? firstWeekday(i18n.locale)}
          stateOf={stateOf}
          hasEntry={(d) => entries.has(d)}
          onSelect={(d) => open(d, "day")}
          onStep={step}
        />
      </Surface>

      <Legend states={LEGEND_STATES} />

      <ComingUp starts={forecast.nextStarts} />

      <DaySheet
        isOpen={sheet === "day"}
        onOpenChange={(isOpen) => {
          if (!isOpen) open(undefined, undefined);
        }}
        date={selected}
        today={today}
        state={selectedState}
        entry={selected ? entries.get(selected) : undefined}
        assumedStart={assumed}
        startsHere={selected !== null && starts.some((s) => s.date === selected)}
        onLog={() => open(selected ?? undefined, "log")}
        onRemove={() => {
          if (selected) removeDay(selected);
        }}
        onConfirmStart={(at) => logDay({ date: at, startOverride: "start" })}
        onNotStarted={(at) => void predictor.answer(at, "not-started")}
      />

      <LogDaySheet
        isOpen={sheet === "log"}
        onOpenChange={(isOpen) => {
          if (!isOpen) open(undefined, undefined);
        }}
        today={today}
        date={selected ?? undefined}
        entry={selected ? entries.get(selected) : undefined}
        logged={days}
        onSave={logPeriodDay}
        onClear={removeDay}
      />
    </>
  );
}
