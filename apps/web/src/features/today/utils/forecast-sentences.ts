import { plural, t } from "@lingui/core/macro";
import type { Forecast } from "@period/core/types/forecast";
import { diffDays } from "@period/core/utils/date/local-date";

import { formatCivilRange } from "../../../utils/format-date.ts";

/**
 * What the forecast says, as sentences to read aloud: the same things the card shows, in the order the eye takes them.
 * Late, possibly missed and paused each say one thing, as on the card.
 */
export function forecastSentences(forecast: Forecast, locale: string): string[] {
  const next = forecast.nextStarts[0];
  if (forecast.status === "no-data") return [t`No period logged yet.`];
  if (forecast.status === "paused") return [t`Predictions are paused.`];
  if (forecast.status === "maybe-missed") return [t`Did you miss logging a period?`];
  if (forecast.status === "late") {
    const days = forecast.late?.days ?? 0;
    return [
      days > 0
        ? plural(days, { one: "Period # day late.", other: "Period # days late." })
        : t`Period due.`,
    ];
  }
  if (!next) return [];

  const sentences: string[] = [];
  const inPeriod = forecast.cycleDay !== null && forecast.cycleDay <= forecast.period.expectedDays;
  const daysToNext = diffDays(next.median, forecast.asOf);
  const cycleDay = forecast.cycleDay ?? 0;
  if (inPeriod) sentences.push(t`Period day ${cycleDay}.`);
  else if (daysToNext <= 0) sentences.push(t`Your period is due today.`);
  else {
    sentences.push(
      plural(daysToNext, { one: "# day to your period.", other: "# days to your period." }),
    );
  }
  const expected = formatCivilRange(next.likely.from, next.likely.to, locale);
  sentences.push(t`Your period is expected ${expected}.`);

  // The first run of likely fertile days, as on the card.
  const likely = forecast.fertile.days.filter((d) => d.level === "likely");
  const first = likely[0];
  if (first) {
    let last = first;
    for (const day of likely.slice(1)) {
      if (diffDays(day.date, last.date) === 1) last = day;
      else break;
    }
    const fertile = formatCivilRange(first.date, last.date, locale);
    sentences.push(t`Fertile days are likely ${fertile}.`);
  }
  return sentences;
}
