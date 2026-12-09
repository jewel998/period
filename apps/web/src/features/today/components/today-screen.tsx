import { Trans, useLingui } from "@lingui/react/macro";
import { Button } from "@period/components/base/buttons/button";
import { categorizeMood } from "@period/core/utils/mood/categorize-mood";
import { defaultHumanTraits } from "@period/core/utils/profile/human-traits";
import { restingMood } from "@period/core/utils/profile/profile-rules";
import { MoodPicker } from "@period/ui/components/mood-picker";
import { Surface } from "@period/ui/components/surface";
import { getRouteApi } from "@tanstack/react-router";

import { LogDaySheet } from "../../../components/log-day-sheet.tsx";
import { ScreenIntro } from "../../../components/screen-intro.tsx";
import { useForecast } from "../../../hooks/use-forecast.ts";
import { useProfile } from "../../../hooks/use-profile.ts";
import { useClockStore } from "../../../stores/clock-store.ts";
import { useCycleStore } from "../../../stores/cycle-store.ts";
import { useMoodStore } from "../../../stores/mood-store.ts";
import { predictor } from "../../../stores/predictor.ts";
import { formatCivilDate } from "../../../utils/format-date.ts";
import { ForecastOverview } from "./forecast-overview.tsx";

const FALLBACK_AVATAR = { class: "human", traits: defaultHumanTraits("non-binary") } as const;
const route = getRouteApi("/");

/**
 * Today: the date, what the cycle forecast says (for someone who tracks a cycle), a way to log a day, and
 * how she feels, which is saved for the day. Someone who does not track a cycle sees the mood picker alone. The log sheet is in the
 * address (`?sheet=log`), so the back button closes it.
 */
export function TodayScreen() {
  const { t, i18n } = useLingui();
  const today = useClockStore((s) => s.today);
  const { profile } = useProfile();
  const forecast = useForecast();
  const logDay = useCycleStore((s) => s.logDay);
  const removeDay = useCycleStore((s) => s.removeDay);
  const { sheet } = route.useSearch();
  const navigate = route.useNavigate();
  const moodToday = useMoodStore((s) => s.logs.find((l) => l.date === today));
  const logMood = useMoodStore((s) => s.logMood);

  const avatar = profile?.avatar ?? FALLBACK_AVATAR;
  // With no mood chosen the face rests: calm for someone who tracks a cycle, happy for someone who does not.
  const shown = moodToday ? categorizeMood(moodToday) : profile ? restingMood(profile) : null;
  const tracks = profile?.tracksCycle === true;
  const setSheet = (next: "log" | undefined) =>
    void navigate({ search: (prev) => ({ ...prev, sheet: next }) });

  return (
    <>
      <ScreenIntro title={<Trans>Today</Trans>}>
        {formatCivilDate(today, i18n.locale, { weekday: true })}
      </ScreenIntro>

      {tracks && forecast && (
        <ForecastOverview
          forecast={forecast}
          onLog={() => setSheet("log")}
          onConfirmStart={(at) => logDay({ date: at, startOverride: "start" })}
          onNotStarted={(at) => void predictor.answer(at, "not-started")}
        />
      )}

      {tracks && (
        <Button size="lg" color="secondary" onPress={() => setSheet("log")}>
          <Trans>Log a day</Trans>
        </Button>
      )}

      <Surface aria-label={t`How do you feel`} className="flex flex-col gap-3">
        <MoodPicker
          avatar={avatar}
          value={shown}
          onChange={(mood) => logMood(today, mood)}
          label={t`How do you feel today`}
        />
      </Surface>

      {tracks && (
        <LogDaySheet
          isOpen={sheet === "log"}
          onOpenChange={(open) => setSheet(open ? "log" : undefined)}
          today={today}
          onSave={logDay}
          onClear={removeDay}
        />
      )}
    </>
  );
}
