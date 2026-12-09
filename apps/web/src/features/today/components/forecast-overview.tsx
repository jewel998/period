import { plural } from "@lingui/core/macro";
import { Plural, Trans, useLingui } from "@lingui/react/macro";
import { Button } from "@period/components/base/buttons/button";
import type { Forecast, Reason } from "@period/core/types/forecast";
import type { LocalDate } from "@period/core/types/local-date";
import { diffDays } from "@period/core/utils/date/local-date";
import { Surface } from "@period/ui/components/surface";
import { Tooltip } from "@period/ui/components/tooltip";
import { useId, useState } from "react";

import { formatCivilDate, formatCivilRange } from "../../../utils/format-date.ts";
import { cycleStrip } from "../utils/cycle-strip.ts";
import { CycleStripView } from "./cycle-strip-view.tsx";

type ForecastOverviewProps = {
  forecast: Forecast;
  /** Opens the sheet where a day or a period is logged. */
  onLog: () => void;
  /** She says the period that was due around `at` did start. The caller logs that day as a start. */
  onConfirmStart: (at: LocalDate) => void;
  /** She says it has not started yet. The caller stores the answer, and the forecast turns to "late". */
  onNotStarted: (at: LocalDate) => void;
  /** The surface's name for a screen reader. Defaults to "Your cycle today". */
  label?: string;
};

/**
 * What the forecast says today, readable at a glance and never as a verdict. A big number says how many days to the
 * next period (or which day of the period she is on), a strip shows the whole cycle with the period, the fertile days
 * and today on it, and one line gives the expected date with the few days it could shift by. Late, possibly missed
 * and paused each have their own wording, and a late period never mentions pregnancy. Every number comes from the
 * forecast, and "Why this?" lists the reasons behind it.
 */
export function ForecastOverview({
  forecast,
  onLog,
  onConfirmStart,
  onNotStarted,
  label,
}: ForecastOverviewProps) {
  const { t, i18n } = useLingui();
  const [open, setOpen] = useState(false);
  const reasonsId = useId();
  const date = (d: LocalDate) => formatCivilDate(d, i18n.locale);
  const range = (from: LocalDate, to: LocalDate) => formatCivilRange(from, to, i18n.locale);
  const next = forecast.nextStarts[0];
  const assumed = forecast.prompts.find((p) => p.kind === "assumed-start");
  // The forecast lists fertile days for more than one cycle. Show only the first run of consecutive days.
  const likelyFertile = forecast.fertile.days.filter((d) => d.level === "likely");
  const firstFertile = likelyFertile[0];
  let lastFertile = firstFertile;
  for (const day of likelyFertile.slice(1)) {
    if (lastFertile && diffDays(day.date, lastFertile.date) === 1) lastFertile = day;
    else break;
  }

  const confidence = {
    high: t`High: your history is steady.`,
    medium: t`Medium: some history, and some variation.`,
    low: t`Low: not much history yet, or it varies a lot.`,
  }[forecast.confidence];
  const confidenceWord = {
    high: t`Steady`,
    medium: t`Varies`,
    low: t`Rough guess`,
  }[forecast.confidence];
  const confidenceLevel = { high: 3, medium: 2, low: 1 }[forecast.confidence];
  const strip = cycleStrip(forecast);
  const inPeriod = forecast.cycleDay !== null && forecast.cycleDay <= forecast.period.expectedDays;
  const daysToNext = next ? diffDays(next.median, forecast.asOf) : null;

  const fertileRange =
    forecast.status === "ok" && firstFertile && lastFertile
      ? range(firstFertile.date, lastFertile.date)
      : null;

  const meter = (
    <Tooltip text={confidence} tap className="inline-flex">
      {(describedBy) => (
        <button
          type="button"
          aria-label={t`Forecast: ${confidenceWord}`}
          aria-describedby={describedBy}
          className="flex min-h-6 min-w-6 items-end justify-center rounded-md p-1 outline-offset-2 focus-visible:outline-2 focus-visible:outline-[var(--color-brand-700)]"
        >
          <span aria-hidden="true" className="flex items-end gap-0.5">
            {[1, 2, 3].map((level) => (
              <span
                key={level}
                className={
                  level <= confidenceLevel
                    ? "w-1.5 rounded-xs bg-[var(--color-brand-500)]"
                    : "w-1.5 rounded-xs bg-[color-mix(in_srgb,var(--color-brand-500)_25%,var(--color-bg-primary))]"
                }
                style={{ height: `${level * 5 + 3}px` }}
              />
            ))}
          </span>
        </button>
      )}
    </Tooltip>
  );

  return (
    <Surface
      aria-label={label ?? t`Your cycle today`}
      className="@container flex flex-col gap-3 border-[color-mix(in_srgb,var(--color-brand-500)_25%,var(--color-bg-primary))]! bg-[color-mix(in_srgb,var(--color-brand-500)_10%,var(--color-bg-primary))]!"
    >
      {forecast.status === "no-data" && (
        <>
          <p className="font-display text-display-sm text-primary">
            <Trans>No period logged yet</Trans>
          </p>
          <Button size="lg" onPress={onLog}>
            <Trans>Log a period</Trans>
          </Button>
        </>
      )}

      {forecast.status === "paused" && (
        <p className="font-display text-display-sm text-primary">
          <Trans>Predictions are paused</Trans>
        </p>
      )}

      {forecast.status === "ok" && next && daysToNext !== null && (
        <>
          <div className="flex items-start gap-4">
            <p className="font-display text-display-2xl leading-none text-brand-secondary">
              {inPeriod ? forecast.cycleDay : Math.max(daysToNext, 0)}
            </p>
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex flex-wrap items-start gap-x-2 gap-y-1">
                <p className="min-w-[7rem] flex-1 text-md font-semibold text-primary">
                  {inPeriod ? (
                    <Trans>Period day</Trans>
                  ) : daysToNext <= 0 ? (
                    <Trans>Period due today</Trans>
                  ) : (
                    <Plural
                      value={daysToNext}
                      one="day to your period"
                      other="days to your period"
                    />
                  )}
                </p>
                {meter}
              </div>
              <ul className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-primary">
                <li className="flex items-center gap-1.5">
                  <span
                    aria-hidden="true"
                    className="size-2.5 shrink-0 rounded-full bg-[var(--color-brand-500)]"
                  />
                  <span className="sr-only">
                    <Trans>Next period</Trans>
                  </span>
                  {range(next.likely.from, next.likely.to)}
                </li>
                {fertileRange && (
                  <li className="flex items-center gap-1.5">
                    <span
                      aria-hidden="true"
                      className="size-2.5 shrink-0 rounded-full bg-[var(--color-fertile)]"
                    />
                    <span className="sr-only">
                      <Trans>Fertile days</Trans>
                    </span>
                    {fertileRange}
                  </li>
                )}
              </ul>
            </div>
          </div>

          {strip && (
            <CycleStripView
              strip={strip}
              inPeriod={inPeriod}
              summary={
                strip.fertile
                  ? t`Cycle day ${strip.today} of about ${strip.total}. Period on days 1 to ${strip.period.to}. Fertile days ${strip.fertile.from} to ${strip.fertile.to}.`
                  : t`Cycle day ${strip.today} of about ${strip.total}. Period on days 1 to ${strip.period.to}.`
              }
            />
          )}
        </>
      )}

      {forecast.status === "late" && (
        <p className="font-display text-display-sm text-primary">
          {forecast.late && forecast.late.days > 0 ? (
            <Plural value={forecast.late.days} one="Period # day late" other="Period # days late" />
          ) : (
            <Trans>Period due</Trans>
          )}
        </p>
      )}

      {forecast.status === "maybe-missed" && (
        <>
          <p className="font-display text-display-sm text-primary">
            <Trans>Did you miss logging a period?</Trans>
          </p>
          <Button size="md" color="secondary" onPress={onLog}>
            <Trans>Log a period</Trans>
          </Button>
        </>
      )}

      {assumed && (
        <div className="flex flex-col gap-2 surface-inner bg-primary p-3">
          <p className="text-md font-semibold text-primary">
            <Trans>Did your period start around {date(assumed.at)}?</Trans>
          </p>
          <div className="flex gap-2">
            <Button size="md" onPress={() => onConfirmStart(assumed.at)}>
              <Trans>Yes, it started</Trans>
            </Button>
            <Button size="md" color="secondary" onPress={() => onNotStarted(assumed.at)}>
              <Trans>Not yet</Trans>
            </Button>
          </div>
        </div>
      )}

      {forecast.status !== "no-data" && forecast.status !== "paused" && (
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            aria-expanded={open}
            aria-controls={reasonsId}
            onClick={() => setOpen((value) => !value)}
            className="min-h-11 text-sm font-semibold text-brand-primary"
          >
            <Trans>Why this?</Trans>
          </button>
          {forecast.status !== "ok" && meter}
        </div>
      )}

      {open && (
        <ul id={reasonsId} className="flex list-disc flex-col gap-2 pl-5 text-sm text-tertiary">
          {forecast.status !== "no-data" && forecast.status !== "paused" && <li>{confidence}</li>}
          {next && forecast.status === "ok" && (
            <li>
              <Trans>
                The expected start is {date(next.median)}. The range is where it could fall.
              </Trans>
            </li>
          )}
          {forecast.status === "late" && (
            <li>
              <Trans>Cycles vary and this is common. You can log it when it starts.</Trans>
            </li>
          )}
          {assumed && (
            <li>
              <Trans>
                It was due about then and nothing was logged, so the forecast assumes it did.
              </Trans>
            </li>
          )}
          {fertileRange && (
            <li>
              <Trans>Fertile days are an estimate. They are not a way to prevent pregnancy.</Trans>
            </li>
          )}
          <li>
            <Trans>Usually {forecast.period.expectedDays} days of bleeding.</Trans>
          </li>
          {forecast.reasons.map((reason) => (
            <li key={reason.code}>
              <ReasonText reason={reason} />
            </li>
          ))}
        </ul>
      )}
    </Surface>
  );
}

/** One reason code, as a sentence in the person's language. */
function ReasonText({ reason }: { reason: Reason }) {
  const { t } = useLingui();
  const count = Number(reason.params?.count ?? 0);
  const days = Number(reason.params?.days ?? 0);
  switch (reason.code) {
    case "no-starts":
      return t`No period has been logged yet.`;
    case "pregnant":
      return t`Predictions are paused while pregnancy mode is on.`;
    case "few-cycles":
      return plural(count, {
        one: "Based on only # logged cycle so far, so the ranges are wide.",
        other: "Based on only # logged cycles so far, so the ranges are wide.",
      });
    case "leans-on-profile":
      return t`Mostly based on the numbers you gave, until there is more history.`;
    case "skipped-excluded":
      return plural(count, {
        one: "# odd gap between periods was left out, because a period may have gone unlogged.",
        other: "# odd gaps between periods were left out, because periods may have gone unlogged.",
      });
    case "late":
      return t`Your period is later than expected, so the fertile window is hidden.`;
    case "assumed-start":
      return plural(count, {
        one: "A period was due and not logged, so the forecast assumes it started on its expected day.",
        other:
          "Periods were due and not logged, so the forecast assumes they started on their expected days.",
      });
    case "maybe-missed":
      return t`It has been a long time since a logged period, so one may have gone unlogged.`;
    case "variable":
      return t`Your cycle length varies, so the ranges are wider.`;
    case "irregular":
      return t`Your cycles are very irregular, so only ranges are shown.`;
    case "contraception":
      return t`Hormonal contraception can change your cycle, so estimates are less certain.`;
    case "perimenopause":
      return t`Perimenopause makes cycles less predictable, so the ranges are wider.`;
    case "luteal-default":
      return plural(days, {
        one: "Ovulation is estimated # day before the next period, a typical figure.",
        other: "Ovulation is estimated # days before the next period, a typical figure.",
      });
    case "fertile-hidden":
      return t`The fertile window is hidden because the estimate is not certain enough.`;
    case "fertile-uncertain":
      return t`The fertile window is shown with low certainty.`;
  }
}
