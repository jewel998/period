import type { MessageDescriptor } from "@lingui/core";
import { msg } from "@lingui/core/macro";
import { Trans, useLingui } from "@lingui/react/macro";
import { BottomSheet } from "@period/components/base/bottom-sheet/bottom-sheet";
import { Button } from "@period/components/base/buttons/button";
import type { DayEntry, Flow } from "@period/core/types/day-entry";
import type { LocalDate } from "@period/core/types/local-date";
import type { CalendarDayState } from "@period/core/utils/cycle/calendar-day";

import { DAY_STATE_NAMES } from "../../../constants/day-state-names.ts";
import { formatCivilDate } from "../../../utils/format-date.ts";

const FLOW_NAMES: Record<Flow, MessageDescriptor> = {
  spotting: msg`Spotting`,
  light: msg`Light flow`,
  medium: msg`Medium flow`,
  heavy: msg`Heavy flow`,
};

type DaySheetProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  /** The day shown. The sheet draws nothing without one. */
  date: LocalDate | null;
  today: LocalDate;
  state: CalendarDayState;
  /** What is logged for the day, if anything. */
  entry: DayEntry | undefined;
  /** When the day is part of an assumed period, the day that period is assumed to have started. */
  assumedStart: LocalDate | null;
  /** The day is where a period counts as starting. A start she marked that the app ignored does not count. */
  startsHere: boolean;
  /** Opens the log sheet for this day. */
  onLog: () => void;
  onRemove: () => void;
  /** She says the assumed period did start on `at`. */
  onConfirmStart: (at: LocalDate) => void;
  /** She says the assumed period has not started yet. */
  onNotStarted: (at: LocalDate) => void;
};

/**
 * One day of the calendar: what the day is, what was logged for it, and what she can do about it. A day
 * inside an assumed period asks the question before anything else, as a plain choice, because the app is
 * only guessing there. Days that have not happened yet can be read but not logged.
 */
export function DaySheet({
  isOpen,
  onOpenChange,
  date,
  today,
  state,
  entry,
  assumedStart,
  startsHere,
  onLog,
  onRemove,
  onConfirmStart,
  onNotStarted,
}: DaySheetProps) {
  const { t, i18n } = useLingui();
  const day = (d: LocalDate) => formatCivilDate(d, i18n.locale, { weekday: true });
  const finish = (action: () => void) => () => {
    action();
    onOpenChange(false);
  };

  return (
    <BottomSheet
      isOpen={isOpen && date !== null}
      onOpenChange={onOpenChange}
      title={date ? day(date) : ""}
      closeLabel={t`Close`}
    >
      {date && (
        <div className="flex flex-col gap-4">
          <p className="text-md text-secondary">
            {state === "none" ? (
              <Trans>Nothing is expected or logged for this day.</Trans>
            ) : (
              i18n._(DAY_STATE_NAMES[state])
            )}
          </p>

          {entry && (
            <p className="text-md text-tertiary">
              {entry.flow ? i18n._(FLOW_NAMES[entry.flow]) : t`No bleeding`}
              {startsHere && <> · {t`first day of a period`}</>}
            </p>
          )}

          {assumedStart && (
            <div className="flex flex-col gap-2">
              <p className="font-medium text-primary">
                <Trans>Did your period start on {day(assumedStart)}?</Trans>
              </p>
              <p className="text-sm text-tertiary">
                <Trans>
                  Nothing was logged, so the app assumed it did. Tell it what really happened.
                </Trans>
              </p>
              <Button size="lg" onPress={finish(() => onConfirmStart(assumedStart))}>
                <Trans>Yes, it started that day</Trans>
              </Button>
              <Button size="lg" color="secondary" onPress={onLog}>
                <Trans>It started another day</Trans>
              </Button>
              <Button
                size="lg"
                color="secondary"
                onPress={finish(() => onNotStarted(assumedStart))}
              >
                <Trans>Not yet</Trans>
              </Button>
            </div>
          )}

          {date > today ? (
            <p className="text-sm text-tertiary">
              <Trans>This day has not happened yet, so it cannot be logged.</Trans>
            </p>
          ) : (
            !assumedStart && (
              <div className="flex flex-col gap-2">
                <Button size="lg" onPress={onLog}>
                  {entry ? <Trans>Change this day</Trans> : <Trans>Log this day</Trans>}
                </Button>
                {entry && (
                  <Button size="lg" color="secondary" onPress={finish(onRemove)}>
                    <Trans>Remove this log</Trans>
                  </Button>
                )}
              </div>
            )
          )}
        </div>
      )}
    </BottomSheet>
  );
}
