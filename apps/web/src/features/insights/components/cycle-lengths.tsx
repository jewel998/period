import { plural } from "@lingui/core/macro";
import { Trans, useLingui } from "@lingui/react/macro";
import { Checkbox } from "@period/components/base/checkbox/checkbox";
import { Surface } from "@period/ui/components/surface";

import { formatCivilDate } from "../../../utils/format-date.ts";
import type { CycleLength, Summary } from "../utils/cycle-stats.ts";

type CycleLengthsProps = {
  /** The finished cycles, oldest first. Only the most recent are drawn. */
  lengths: readonly CycleLength[];
  summary: Summary | null;
  /** Show the numbers as a table instead of a chart. */
  asTable: boolean;
  onAsTable: (asTable: boolean) => void;
};

/** How many cycles the chart shows. */
const SHOWN = 12;

/**
 * How long each cycle was, as bars with their numbers beside them, and the average with the shortest and longest.
 * The bars carry no dates: a screen reader still hears when each cycle started, and the table lists them. Every value
 * is also in the table, which she can switch to and which is remembered, so the chart is never the only way to read
 * it. Cycles that were skipped or split by a missed log are left out, and the note says so.
 */
export function CycleLengths({ lengths, summary, asTable, onAsTable }: CycleLengthsProps) {
  const { t, i18n } = useLingui();
  const shown = lengths.slice(-SHOWN);
  const max = Math.max(...shown.map((l) => l.length), 1);
  const day = (d: string) => formatCivilDate(d, i18n.locale, { short: true });

  return (
    <Surface aria-labelledby="insights-cycles" className="flex flex-col gap-3">
      <h2 id="insights-cycles" className="font-display text-display-xs text-primary">
        <Trans>Cycle length</Trans>
      </h2>

      {summary ? (
        <p className="text-md text-secondary">
          {summary.shortest === summary.longest
            ? plural(summary.average, {
                one: "Every cycle you've logged was # day long.",
                other: "Every cycle you've logged was # days long.",
              })
            : plural(summary.average, {
                one: `Your cycles usually run about # day. The shortest was ${summary.shortest} days and the longest was ${summary.longest} days.`,
                other: `Your cycles usually run about # days. The shortest was ${summary.shortest} days and the longest was ${summary.longest} days.`,
              })}
        </p>
      ) : (
        <p className="text-md text-tertiary">
          <Trans>
            Log the start of a few periods and the length of your cycles will be charted here.
          </Trans>
        </p>
      )}

      {shown.length > 0 && (
        <>
          <Checkbox isSelected={asTable} onChange={onAsTable}>
            <Trans>Show as a table</Trans>
          </Checkbox>
          {asTable ? (
            <table className="w-full text-left text-sm">
              <caption className="sr-only">{t`Length of each cycle`}</caption>
              <thead>
                <tr className="text-tertiary">
                  <th scope="col" className="py-1 font-medium">
                    <Trans>Started</Trans>
                  </th>
                  <th scope="col" className="py-1 text-right font-medium">
                    <Trans>Days</Trans>
                  </th>
                </tr>
              </thead>
              <tbody>
                {shown.map((l) => (
                  <tr key={l.start} className="border-t border-secondary">
                    <th scope="row" className="py-1.5 font-normal text-primary">
                      {day(l.start)}
                    </th>
                    <td className="py-1.5 text-right text-primary">{l.length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <ul aria-label={t`Length of each cycle`} className="flex flex-col gap-1.5">
              {shown.map((l) => (
                <li
                  key={l.start}
                  className="grid grid-cols-[1fr_2.5rem] items-center gap-2 text-sm"
                >
                  <span className="sr-only">{t`Started ${day(l.start)}`}</span>
                  <span aria-hidden="true" className="h-4 rounded-full bg-secondary">
                    <span
                      className="block h-full rounded-full bg-brand-solid/60"
                      style={{ width: `${(l.length / max) * 100}%` }}
                    />
                  </span>
                  <span className="text-right text-primary">
                    {l.length}
                    <span className="sr-only"> {t`days`}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
      <p className="text-sm text-tertiary">
        <Trans>
          A gap that looks like a missed log or like spotting is left out, so it does not skew the
          average.
        </Trans>
      </p>
    </Surface>
  );
}
