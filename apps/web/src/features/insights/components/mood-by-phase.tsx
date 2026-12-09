import { Trans, useLingui } from "@lingui/react/macro";
import { Checkbox } from "@period/components/base/checkbox/checkbox";
import { cx } from "@period/components/utils/cx";
import { MOOD_CATEGORIES } from "@period/core/constants/avatars";
import {
  MOOD_MIN_EVIDENCE_CYCLES,
  MOOD_MIN_EVIDENCE_ENTRIES,
  MOOD_PHASES,
} from "@period/core/constants/mood";
import type { MoodProfile } from "@period/core/types/mood";
import { Surface } from "@period/ui/components/surface";
import { MOOD_NAMES } from "@period/ui/constants/trait-messages";

import { MOOD_FILLS, PHASE_NAMES } from "../constants/phase-names.ts";

type MoodByPhaseProps = {
  profile: MoodProfile;
  /** Show the numbers as a table instead of a chart. */
  asTable: boolean;
  onAsTable: (asTable: boolean) => void;
};

/** A phase has enough logs to draw when it has been logged in enough cycles, enough times. */
const hasEnough = (stats: MoodProfile[keyof MoodProfile]) =>
  stats.cycles >= MOOD_MIN_EVIDENCE_CYCLES && stats.entries >= MOOD_MIN_EVIDENCE_ENTRIES;

/**
 * How she has felt in each part of her cycle, as the share of each mood, from the same profile that the mood
 * predictor learns. A part of the cycle with too few logs says so instead of drawing a guess. The chart has a
 * table view with every percentage, and every mood has a name in the key.
 */
export function MoodByPhase({ profile, asTable, onAsTable }: MoodByPhaseProps) {
  const { t, i18n } = useLingui();
  const percent = new Intl.NumberFormat(i18n.locale, {
    style: "percent",
    maximumFractionDigits: 0,
  });
  const anyLogs = MOOD_PHASES.some((phase) => profile[phase].entries > 0);

  return (
    <Surface aria-labelledby="insights-mood" className="flex flex-col gap-3">
      <h2 id="insights-mood" className="font-display text-display-xs text-primary">
        <Trans>Mood through your cycle</Trans>
      </h2>

      {!anyLogs ? (
        <p className="text-md text-tertiary">
          <Trans>
            Pick how you feel on Today each day. After a few cycles you will see how your mood moves
            with your cycle.
          </Trans>
        </p>
      ) : (
        <>
          <ul
            aria-label={t`What each colour means`}
            className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-secondary"
          >
            {MOOD_CATEGORIES.map((category) => (
              <li key={category} className="flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className={cx("size-3 rounded-sm", MOOD_FILLS[category])}
                />
                {i18n._(MOOD_NAMES[category])}
              </li>
            ))}
          </ul>
          <Checkbox isSelected={asTable} onChange={onAsTable}>
            <Trans>Show as a table</Trans>
          </Checkbox>

          {asTable ? (
            <ul className="flex flex-col gap-3">
              {MOOD_PHASES.map((phase) => {
                const stats = profile[phase];
                return (
                  <li key={phase}>
                    <table className="w-full text-left text-sm">
                      <caption className="pb-1 text-left font-medium text-primary">
                        {i18n._(PHASE_NAMES[phase])}
                      </caption>
                      <tbody>
                        {hasEnough(stats) ? (
                          MOOD_CATEGORIES.map((category) => (
                            <tr key={category} className="border-t border-secondary">
                              <th scope="row" className="py-1 font-normal text-secondary">
                                {i18n._(MOOD_NAMES[category])}
                              </th>
                              <td className="py-1 text-right text-primary">
                                {percent.format(stats.share[category])}
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr className="border-t border-secondary">
                            <td className="py-1 text-tertiary">
                              <Trans>Not enough logs yet</Trans>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </li>
                );
              })}
            </ul>
          ) : (
            <ul className="flex flex-col gap-3">
              {MOOD_PHASES.map((phase) => {
                const stats = profile[phase];
                const name = i18n._(PHASE_NAMES[phase]);
                return (
                  <li key={phase} className="flex flex-col gap-1">
                    <span className="text-sm font-medium text-primary">{name}</span>
                    {hasEnough(stats) ? (
                      <>
                        <span aria-hidden="true" className="flex h-5 gap-0.5">
                          {MOOD_CATEGORIES.filter((c) => stats.share[c] > 0).map((category) => (
                            <span
                              key={category}
                              className={cx("rounded-full", MOOD_FILLS[category])}
                              style={{ flex: `${stats.share[category]} 1 0` }}
                            />
                          ))}
                        </span>
                        <span className="text-sm text-tertiary">
                          {MOOD_CATEGORIES.filter((c) => stats.share[c] > 0)
                            .map(
                              (c) => `${i18n._(MOOD_NAMES[c])} ${percent.format(stats.share[c])}`,
                            )
                            .join(", ")}
                        </span>
                      </>
                    ) : (
                      <span className="text-sm text-tertiary">
                        <Trans>Not enough logs yet</Trans>
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
      <p className="text-sm text-tertiary">
        <Trans>
          This only describes what you logged. It is never shown to the people you share with.
        </Trans>
      </p>
    </Surface>
  );
}
