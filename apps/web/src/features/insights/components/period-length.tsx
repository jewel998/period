import { plural } from "@lingui/core/macro";
import { Trans } from "@lingui/react/macro";
import { Surface } from "@period/ui/components/surface";

import type { Summary } from "../utils/cycle-stats.ts";

type PeriodLengthProps = {
  summary: Summary | null;
};

/** How many days her periods last, when she has logged enough days to know. */
export function PeriodLength({ summary }: PeriodLengthProps) {
  return (
    <Surface aria-labelledby="insights-periods" className="flex flex-col gap-2">
      <h2 id="insights-periods" className="font-display text-display-xs text-primary">
        <Trans>Period length</Trans>
      </h2>
      <p className="text-md text-secondary">
        {summary ? (
          plural(summary.average, {
            one: `Your periods last # day on average, from ${summary.shortest} to ${summary.longest}.`,
            other: `Your periods last # days on average, from ${summary.shortest} to ${summary.longest}.`,
          })
        ) : (
          <Trans>Log the days you bleed and the length of your periods will show here.</Trans>
        )}
      </p>
    </Surface>
  );
}
