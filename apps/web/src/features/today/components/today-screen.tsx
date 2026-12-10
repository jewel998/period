import { Trans, useLingui } from "@lingui/react/macro";
import { BottomSheet } from "@period/components/base/bottom-sheet/bottom-sheet";
import { Button } from "@period/components/base/buttons/button";
import { categorizeMood } from "@period/core/utils/mood/categorize-mood";
import { defaultHumanTraits } from "@period/core/utils/profile/human-traits";
import { IconButton } from "@period/ui/components/icon-button";
import { MoodPicker } from "@period/ui/components/mood-picker";
import { Surface } from "@period/ui/components/surface";
import { getRouteApi } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { LogDaySheet } from "../../../components/log-day-sheet.tsx";
import { ScreenIntro } from "../../../components/screen-intro.tsx";
import { useForecast } from "../../../hooks/use-forecast.ts";
import { useProfile } from "../../../hooks/use-profile.ts";
import { useSpeech } from "../../../hooks/use-speech.ts";
import { useThemeView } from "../../../hooks/use-theme-view.ts";
import { useClockStore } from "../../../stores/clock-store.ts";
import { useCycleStore } from "../../../stores/cycle-store.ts";
import { useMoodStore } from "../../../stores/mood-store.ts";
import { predictor } from "../../../stores/predictor.ts";
import { usePrefsStore } from "../../../stores/prefs-store.ts";
import { formatCivilDate } from "../../../utils/format-date.ts";
import { forecastSentences } from "../utils/forecast-sentences.ts";
import { ForecastOverview } from "./forecast-overview.tsx";
import { MoodColourNote } from "./mood-colour-note.tsx";

const FALLBACK_AVATAR = { class: "human", traits: defaultHumanTraits("non-binary") } as const;
const route = getRouteApi("/");

type TodayScreenProps = {
  /** Her friends, drawn under the mood picker. The app passes them in, because a screen does not reach into another. */
  friends?: ReactNode;
};

/**
 * Today: the date, how she feels (first, so it is one tap from opening the app, and saved for the day), what the cycle
 * forecast says and a way to log a day (for someone who tracks a cycle). Someone who does not track a cycle sees the mood
 * picker alone. The log sheet is in the
 * address (`?sheet=log`), so the back button closes it. `?sheet=mood` opens a small sheet to pick today's mood, which is
 * where the Home Screen shortcut "How do I feel" lands.
 */
export function TodayScreen({ friends }: TodayScreenProps) {
  const { t, i18n } = useLingui();
  const today = useClockStore((s) => s.today);
  const { profile } = useProfile();
  const forecast = useForecast();
  const logDay = useCycleStore((s) => s.logDay);
  const days = useCycleStore((s) => s.days);
  const logPeriodDay = useCycleStore((s) => s.logPeriodDay);
  const removeDay = useCycleStore((s) => s.removeDay);
  const { sheet } = route.useSearch();
  const navigate = route.useNavigate();
  const moodToday = useMoodStore((s) => s.logs.find((l) => l.date === today));
  const logMood = useMoodStore((s) => s.logMood);
  const adaptive = usePrefsStore((s) => s.adaptive);
  const discreet = usePrefsStore((s) => s.discreet);
  const setPrefs = usePrefsStore((s) => s.set);
  const { decision } = useThemeView();
  const speech = useSpeech(i18n.locale);

  const avatar = profile?.avatar ?? FALLBACK_AVATAR;
  // Nothing is selected until she picks a mood, so tapping any face, even the calm one, saves it for today.
  const shown = moodToday ? categorizeMood(moodToday) : null;
  const tracks = profile?.tracksCycle === true;
  const setSheet = (next: "log" | "mood" | undefined) =>
    void navigate({ search: (prev) => ({ ...prev, sheet: next }) });

  return (
    <>
      <ScreenIntro title={<Trans>Today</Trans>}>
        {formatCivilDate(today, i18n.locale, { weekday: true })}
      </ScreenIntro>

      <Surface aria-label={t`How do you feel`} className="flex flex-col gap-3">
        <MoodPicker
          avatar={avatar}
          value={shown}
          onChange={(mood) => logMood(today, mood)}
          label={t`How do you feel today`}
        />
        {adaptive !== "off" && !discreet && (
          <MoodColourNote
            resting={decision.reason === "override"}
            onNotToday={() => setPrefs({ notToday: today })}
            onUseMood={() => setPrefs({ notToday: null })}
          />
        )}
      </Surface>

      {friends}

      <BottomSheet
        isOpen={sheet === "mood"}
        onOpenChange={(open) => setSheet(open ? "mood" : undefined)}
        title={t`How do you feel`}
        closeLabel={t`Close`}
      >
        <MoodPicker
          avatar={avatar}
          value={shown}
          onChange={(mood) => {
            logMood(today, mood);
            setSheet(undefined);
          }}
          label={t`How do you feel today`}
        />
      </BottomSheet>

      {tracks && forecast && (
        <ForecastOverview
          forecast={forecast}
          onLog={() => setSheet("log")}
          onConfirmStart={(at) => logDay({ date: at, startOverride: "start" })}
          onNotStarted={(at) => void predictor.answer(at, "not-started")}
        />
      )}

      {tracks && (
        <div className="flex gap-2">
          <Button size="lg" color="secondary" className="flex-1" onPress={() => setSheet("log")}>
            <Trans>Log a day</Trans>
          </Button>
          {speech.available && forecast && (
            <IconButton
              icon={speech.speaking ? "stop" : "volume"}
              label={speech.speaking ? t`Stop reading` : t`Read the forecast aloud`}
              onPress={() =>
                speech.speaking
                  ? speech.stop()
                  : speech.speak(forecastSentences(forecast, i18n.locale).join(" "))
              }
            />
          )}
        </div>
      )}
      {tracks && speech.failed && (
        <output className="block text-sm text-tertiary">
          <Trans>
            Reading aloud did not start. Check that your phone is not on silent and that a voice for
            your language is downloaded in its settings.
          </Trans>
        </output>
      )}

      {tracks && (
        <LogDaySheet
          isOpen={sheet === "log"}
          onOpenChange={(open) => setSheet(open ? "log" : undefined)}
          today={today}
          logged={days}
          onSave={logPeriodDay}
          onClear={removeDay}
        />
      )}
    </>
  );
}
