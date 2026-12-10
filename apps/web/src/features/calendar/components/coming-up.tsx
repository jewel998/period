import { Trans, useLingui } from "@lingui/react/macro";
import type { StartForecast } from "@period/core/types/forecast";
import { Surface } from "@period/ui/components/surface";
import { useId } from "react";

import { formatCivilDate, formatCivilRange } from "../../../utils/format-date.ts";

type ComingUpProps = {
  /** The forecast periods, nearest first, as far ahead as the forecast reaches. */
  starts: readonly StartForecast[];
};

/**
 * The periods the forecast expects over the next months, for planning a trip or a week. Each says one date to plan
 * round, and then two ranges: where the start falls half the time, and where it falls nine times in ten. The ranges
 * widen with each period, and that is the point: the list is honest about how little is known further out. The calendar
 * above draws only the periods whose chances are narrow enough to shade.
 */
export function ComingUp({ starts }: ComingUpProps) {
  const { t, i18n } = useLingui();
  const headingId = useId();
  if (starts.length === 0) return null;
  return (
    <Surface aria-labelledby={headingId} className="flex flex-col gap-3">
      <h2 id={headingId} className="font-display text-display-xs text-primary">
        <Trans>Coming up</Trans>
      </h2>
      <ul className="flex flex-col divide-y divide-secondary">
        {starts.map((start) => {
          const around = formatCivilDate(start.median, i18n.locale);
          const half = formatCivilRange(start.likely.from, start.likely.to, i18n.locale);
          const most = formatCivilRange(start.possible.from, start.possible.to, i18n.locale);
          return (
            <li key={start.cycle} className="flex flex-col gap-0.5 py-2 first:pt-0 last:pb-0">
              <span className="text-md text-primary">{t`Period around ${around}`}</span>
              <span className="text-sm text-tertiary">{t`Half the time: ${half}. Nine in ten: ${most}.`}</span>
            </li>
          );
        })}
      </ul>
      <p className="text-sm text-tertiary">
        <Trans>
          Each period is a guess from your own cycles, and the ones further ahead are wider guesses.
        </Trans>
      </p>
    </Surface>
  );
}
