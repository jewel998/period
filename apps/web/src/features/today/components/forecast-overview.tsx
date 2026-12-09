import { plural } from "@lingui/core/macro";
import { Plural, Trans, useLingui } from "@lingui/react/macro";
import { Button } from "@period/components/base/buttons/button";
import type { Forecast, Reason } from "@period/core/types/forecast";
import type { LocalDate } from "@period/core/types/local-date";
import { diffDays } from "@period/core/utils/date/local-date";
import { Surface } from "@period/ui/components/surface";

import { formatCivilDate } from "../../../utils/format-date.ts";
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
  const date = (d: LocalDate) => formatCivilDate(d, i18n.locale);
  const range = (from: LocalDate, to: LocalDate) =>
    from === to ? date(from) : t`${date(from)} to ${date(to)}`;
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
    medium: t`Some variation`,
    low: t`A rough guess`,
  }[forecast.confidence];
  const confidenceLevel = { high: 3, medium: 2, low: 1 }[forecast.confidence];
  const strip = cycleStrip(forecast);
  const inPeriod = forecast.cycleDay !== null && forecast.cycleDay <= forecast.period.expectedDays;
  const daysToNext = next ? diffDays(next.median, forecast.asOf) : null;

  return (
    <Surface
      aria-label={label ?? t`Your cycle today`}
      className="flex flex-col gap-3 border-[color-mix(in_srgb,var(--color-brand-500)_25%,var(--color-bg-primary))]! bg-[color-mix(in_srgb,var(--color-brand-500)_10%,var(--color-bg-primary))]!"
    >
      {forecast.status === "no-data" && (
        <>
          <p className="font-display text-display-sm text-primary">
            <Trans>No period logged yet</Trans>
          </p>
          <p className="text-md text-tertiary">
            <Trans>
              Log when your last period started and the app can begin to estimate the next one.
            </Trans>
          </p>
          <Button size="lg" onPress={onLog}>
            <Trans>Log a period</Trans>
          </Button>
        </>
      )}

      {forecast.status === "paused" && (
        <>
          <p className="font-display text-display-sm text-primary">
            <Trans>Predictions are paused</Trans>
          </p>
          <p className="text-md text-tertiary">
            <Trans>You can still log how you feel and what you notice.</Trans>
          </p>
        </>
      )}

      {(forecast.status === "ok" ||
        forecast.status === "late" ||
        forecast.status === "maybe-missed") && (
        <>
          {forecast.status === "ok" && next && daysToNext !== null && (
            <div className="flex items-end gap-4">
              <p className="font-display text-display-2xl leading-none text-brand-secondary">
                {inPeriod ? forecast.cycleDay : Math.max(daysToNext, 0)}
              </p>
              <div className="flex min-w-0 flex-col gap-0.5 pb-1">
                <p className="text-lg font-semibold text-primary">
                  {inPeriod ? (
                    <Trans>day of your period</Trans>
                  ) : daysToNext <= 0 ? (
                    <Trans>Your period is due today</Trans>
                  ) : (
                    <Plural
                      value={daysToNext}
                      one="day until your period"
                      other="days until your period"
                    />
                  )}
                </p>
                <p className="text-sm text-tertiary">
                  {inPeriod ? (
                    <Trans>Usually {forecast.period.expectedDays} days of bleeding</Trans>
                  ) : (
                    <Trans>Expected {date(next.median)}</Trans>
                  )}
                </p>
              </div>
            </div>
          )}

          {forecast.status !== "ok" && forecast.cycleDay !== null && (
            <p className="font-display text-display-lg text-brand-secondary">
              <Trans>Day {forecast.cycleDay}</Trans>
            </p>
          )}

          {forecast.status === "ok" && strip && (
            <CycleStripView
              strip={strip}
              labels={{
                summary: strip.fertile
                  ? t`Cycle day ${strip.today} of about ${strip.total}. Period on days 1 to ${strip.period.to}. Fertile days ${strip.fertile.from} to ${strip.fertile.to}.`
                  : t`Cycle day ${strip.today} of about ${strip.total}. Period on days 1 to ${strip.period.to}.`,
                period: t`Period`,
                fertile: t`Fertile`,
                today: t`Today`,
              }}
            />
          )}

          {forecast.status === "ok" && next && (
            <p className="text-sm text-secondary">
              {!inPeriod && next.likely.from !== next.likely.to ? (
                <Trans>
                  It could start any day from {date(next.likely.from)} to {date(next.likely.to)}.
                </Trans>
              ) : inPeriod ? (
                <Trans>The next one is expected {date(next.median)}.</Trans>
              ) : null}
            </p>
          )}

          {forecast.status === "late" && (
            <div className="flex flex-col gap-1">
              <p className="text-md font-semibold text-primary">
                {forecast.late && forecast.late.days > 0 ? (
                  <Plural
                    value={forecast.late.days}
                    one="Your period is # day later than expected"
                    other="Your period is # days later than expected"
                  />
                ) : (
                  <Trans>Your period is due</Trans>
                )}
              </p>
              <p className="text-sm text-tertiary">
                <Trans>Cycles vary and this is common. You can log it when it starts.</Trans>
              </p>
            </div>
          )}

          {forecast.status === "maybe-missed" && (
            <div className="flex flex-col gap-2">
              <p className="text-md font-semibold text-primary">
                <Trans>Have you had a period you did not log?</Trans>
              </p>
              <p className="text-sm text-tertiary">
                <Trans>It has been a while since the last one you logged.</Trans>
              </p>
              <Button size="md" color="secondary" onPress={onLog}>
                <Trans>Log a period</Trans>
              </Button>
            </div>
          )}

          {forecast.status === "ok" && firstFertile && lastFertile && (
            <div className="flex flex-col gap-0.5">
              <p className="text-md text-primary">
                <Trans>Fertile days, likely {range(firstFertile.date, lastFertile.date)}</Trans>
              </p>
              <p className="text-sm text-tertiary">
                <Trans>An estimate only. It is not a way to prevent pregnancy.</Trans>
              </p>
            </div>
          )}
        </>
      )}

      {assumed && (
        <div className="flex flex-col gap-2 surface-inner bg-primary p-3">
          <p className="text-md font-semibold text-primary">
            <Trans>Did your period start around {date(assumed.at)}?</Trans>
          </p>
          <p className="text-sm text-tertiary">
            <Trans>
              It was due about then and nothing was logged, so the forecast assumes it did.
            </Trans>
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
        <p className="flex items-center gap-2 text-sm text-secondary">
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
          <Trans>Forecast: {confidenceWord}</Trans>
        </p>
      )}

      <details className="text-sm text-secondary">
        <summary className="min-h-11 cursor-pointer py-3 font-semibold text-brand-primary">
          <Trans>Why this?</Trans>
        </summary>
        <ul className="flex list-disc flex-col gap-2 pb-2 pl-5 text-tertiary">
          {forecast.status !== "no-data" && forecast.status !== "paused" && <li>{confidence}</li>}
          {forecast.reasons.map((reason) => (
            <li key={reason.code}>
              <ReasonText reason={reason} />
            </li>
          ))}
        </ul>
      </details>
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
