import { Trans, useLingui } from "@lingui/react/macro";
import { detectPeriodStarts } from "@period/core/utils/cycle/detect-period-starts";
import { buildMoodProfile } from "@period/core/utils/mood/mood-profile";
import { SectionTabs } from "@period/ui/components/section-tabs";
import { Surface } from "@period/ui/components/surface";
import { useMemo } from "react";

import { ScreenIntro } from "../../../components/screen-intro.tsx";
import { useProfile } from "../../../hooks/use-profile.ts";
import { useClockStore } from "../../../stores/clock-store.ts";
import { useCycleStore } from "../../../stores/cycle-store.ts";
import { useMoodStore } from "../../../stores/mood-store.ts";
import { usePrefsStore } from "../../../stores/prefs-store.ts";
import { cycleLengths, periodLengths, summarise } from "../utils/cycle-stats.ts";
import { CycleLengths } from "./cycle-lengths.tsx";
import { MoodByPhase } from "./mood-by-phase.tsx";
import { PeriodLength } from "./period-length.tsx";

/**
 * Insights: what her own logs say about her cycle. The length of each cycle and of her periods, and how her
 * mood moves through the cycle, drawn from the same profile the mood predictor learns from. It only
 * describes the past, never predicts, and says plainly when there is too little to show.
 */
export function InsightsScreen() {
  const { t } = useLingui();
  const today = useClockStore((s) => s.today);
  const { profile } = useProfile();
  const cycle = useCycleStore((s) => s.profile);
  const days = useCycleStore((s) => s.days);
  const moods = useMoodStore((s) => s.logs);
  // Chart or table is her choice, kept for next time and shared by both insights.
  const asTable = usePrefsStore((s) => s.insightsTable);
  const setPrefs = usePrefsStore((s) => s.set);

  const starts = useMemo(
    () => (cycle ? detectPeriodStarts(days, cycle, today) : []),
    [cycle, days, today],
  );
  const lengths = useMemo(() => cycleLengths(starts), [starts]);
  const moodProfile = useMemo(
    () => (cycle ? buildMoodProfile(moods, starts, cycle) : null),
    [cycle, moods, starts],
  );

  if (!profile?.tracksCycle || !cycle || !moodProfile) {
    return (
      <>
        <ScreenIntro title={<Trans>Insights</Trans>}>
          <Trans>Patterns in your cycle and your mood.</Trans>
        </ScreenIntro>
        <Surface aria-label={t`Insights are off`} className="flex flex-col gap-2">
          <p className="font-display text-display-sm text-primary">
            <Trans>Insights are for tracking a cycle</Trans>
          </p>
          <p className="text-md text-tertiary">
            <Trans>You can turn cycle tracking on in Settings whenever you like.</Trans>
          </p>
        </Surface>
      </>
    );
  }

  return (
    <>
      <ScreenIntro title={<Trans>Insights</Trans>}>
        <Trans>Patterns in your cycle and your mood, from what you have logged.</Trans>
      </ScreenIntro>
      <SectionTabs
        label={t`Insights sections`}
        tabs={[
          {
            id: "cycle",
            label: t`Cycle`,
            content: (
              <>
                <CycleLengths
                  lengths={lengths}
                  summary={summarise(lengths.map((l) => l.length))}
                  asTable={asTable}
                  onAsTable={(next) => setPrefs({ insightsTable: next })}
                />
                <PeriodLength summary={summarise(periodLengths(starts))} />
              </>
            ),
          },
          {
            id: "mood",
            label: t`Mood`,
            content: (
              <MoodByPhase
                profile={moodProfile}
                asTable={asTable}
                onAsTable={(next) => setPrefs({ insightsTable: next })}
              />
            ),
          },
        ]}
      />
    </>
  );
}
