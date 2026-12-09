import { plural } from "@lingui/core/macro";
import { Trans, useLingui } from "@lingui/react/macro";
import { BottomSheet } from "@period/components/base/bottom-sheet/bottom-sheet";
import { Button } from "@period/components/base/buttons/button";
import { Select } from "@period/components/base/select/select";
import type { DayEntry, Flow } from "@period/core/types/day-entry";
import type { LocalDate } from "@period/core/types/local-date";
import { hasNearbyPeriod, MAX_STARTED_DAYS_AGO } from "@period/core/utils/cycle/plan-period-days";
import { diffDays } from "@period/core/utils/date/local-date";
import { Icon } from "@period/ui/components/icon";
import { OptionGrid } from "@period/ui/components/option-grid";
import type { IconName } from "@period/ui/constants/icon-paths";
import type { FormEvent } from "react";
import { useState } from "react";

import { dateFromParts } from "../utils/date-parts.ts";
import { type DateParts, DateSelects } from "./date-selects.tsx";

type LogDaySheetProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  today: LocalDate;
  /** The day to start on. Today when left out. */
  date?: LocalDate;
  /** What is already logged for that day, so the form starts on it. */
  entry?: DayEntry;
  /** Every day she has logged, so the form knows when this day belongs to a period it already has. */
  logged: readonly DayEntry[];
  /**
   * Saves the day, replacing whatever was logged for it. `startedDaysAgo` is how many days before it the period began,
   * for days that were not logged as they happened, and the caller logs those days too.
   */
  onSave: (entry: DayEntry, startedDaysAgo: number) => void;
  /** Removes whatever was logged for the day. */
  onClear: (date: LocalDate) => void;
};

/** How far back a day can be logged here. Older days belong to the calendar. */
const LOG_WINDOW_DAYS = 365;

type FlowChoice = Flow | "none";

/** Each flow has its own icon: a crossed-out drop for none, then one small drop, one, two and three. */
const FLOW_ICONS: Record<FlowChoice, IconName> = {
  none: "flow-none",
  spotting: "flow-spotting",
  light: "flow-light",
  medium: "flow-medium",
  heavy: "flow-heavy",
};

/** The face of a flow choice: its icon above its name, so it never depends on the picture alone. */
function FlowOption({ flow, label }: { flow: FlowChoice; label: string }) {
  return (
    <span className="flex min-h-16 w-full flex-col items-center justify-center gap-1 px-0.5 py-1.5 text-xs text-primary">
      <Icon
        name={FLOW_ICONS[flow]}
        filled={flow !== "none"}
        className={flow === "none" ? "size-8 text-tertiary" : "size-8 text-error-primary"}
      />
      {label}
    </span>
  );
}

function LogForm({
  today,
  date: startDate,
  entry,
  logged,
  onSave,
  onClear,
  onDone,
}: Omit<LogDaySheetProps, "isOpen" | "onOpenChange"> & { onDone: () => void }) {
  const { t } = useLingui();
  const shown = startDate ?? today;
  const [parts, setParts] = useState<DateParts>({
    day: String(Number(shown.slice(8))),
    month: String(Number(shown.slice(5, 7))),
    year: String(Number(shown.slice(0, 4))),
  });
  const [flow, setFlow] = useState<FlowChoice>(entry ? (entry.flow ?? "none") : "medium");
  // Days before this one that the period already lasted, so a period she did not log is one save, not one for each day.
  const [startedDaysAgo, setStartedDaysAgo] = useState("0");
  const [tried, setTried] = useState(false);

  const todayYear = Number(today.slice(0, 4));
  const date = dateFromParts(parts);
  const dateError = !date
    ? t`Choose the full date`
    : date > today
      ? t`That date has not happened yet`
      : diffDays(today, date) > LOG_WINDOW_DAYS
        ? t`Choose a date in the past year`
        : undefined;

  // A day next to days she already logged is part of that period, and the app fills in what is between. It only asks
  // when the day would begin a period of its own, because only then could she have missed the days before.
  const connected = date ? hasNearbyPeriod(logged, date) : false;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTried(true);
    if (dateError || !date) return;
    if (flow === "none" && !entry?.startOverride) onClear(date);
    else {
      onSave(
        {
          date,
          ...(flow === "none" ? {} : { flow }),
          // A start she confirmed earlier (the "did your period start" question) is kept as it was.
          ...(entry?.startOverride ? { startOverride: entry.startOverride } : {}),
        },
        flow === "none" || connected ? 0 : Number(startedDaysAgo),
      );
    }
    onDone();
  }

  const flowLabels: Record<FlowChoice, string> = {
    none: t`No bleeding`,
    spotting: t`Spotting`,
    light: t`Light`,
    medium: t`Medium`,
    heavy: t`Heavy`,
  };

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <fieldset className="flex flex-col gap-1.5">
        <legend className="mb-1.5 text-sm font-medium text-secondary">
          <Trans>Date</Trans>
        </legend>
        <DateSelects value={parts} onChange={setParts} years={[todayYear, todayYear - 1]} />
        {tried && dateError && (
          <p role="alert" className="text-sm font-medium text-error-primary">
            {dateError}
          </p>
        )}
      </fieldset>

      <div className="flex flex-col gap-1.5">
        <p aria-hidden="true" className="text-sm font-medium text-secondary">
          <Trans>Flow</Trans>
        </p>
        <OptionGrid<FlowChoice>
          label={t`Flow`}
          value={flow}
          onChange={setFlow}
          columns={5}
          options={(Object.keys(flowLabels) as FlowChoice[]).map((value) => ({
            value,
            label: flowLabels[value],
            preview: (
              <FlowOption flow={value} label={value === "none" ? t`None` : flowLabels[value]} />
            ),
          }))}
        />
      </div>

      {flow !== "none" && !connected && (
        <div className="flex flex-col gap-1.5">
          <Select
            label={t`When did this period start?`}
            placeholder={t`Choose`}
            options={Array.from({ length: MAX_STARTED_DAYS_AGO + 1 }, (_, i) => ({
              id: String(i),
              label:
                i === 0
                  ? t`On this day`
                  : plural(i, { one: "# day before", other: "# days before" }),
            }))}
            value={startedDaysAgo}
            onChange={setStartedDaysAgo}
          />
          <p className="text-sm text-tertiary">
            <Trans>
              The days in between are filled in with the same flow, and so are any gaps up to a week
              to the days you logged before.
            </Trans>
          </p>
        </div>
      )}

      <Button type="submit" size="lg">
        <Trans>Save</Trans>
      </Button>
    </form>
  );
}

/**
 * Logs one day: which day and how much bleeding. It asks when the period began only when the day would begin one of its
 * own, and not when it sits next to days that are already logged. The first day of a
 * period is never asked: it is worked out from the days that have flow, so a day cannot be called a start by hand. The fields
 * start fresh each time the sheet opens, on today with a medium flow, or on the day and entry it is given. "No bleeding" clears the day.
 */
export function LogDaySheet({
  isOpen,
  onOpenChange,
  today,
  date,
  entry,
  logged,
  onSave,
  onClear,
}: LogDaySheetProps) {
  const { t } = useLingui();
  return (
    <BottomSheet
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={t`Log a day`}
      closeLabel={t`Close`}
    >
      <LogForm
        today={today}
        date={date}
        entry={entry}
        logged={logged}
        onSave={onSave}
        onClear={onClear}
        onDone={() => onOpenChange(false)}
      />
    </BottomSheet>
  );
}
