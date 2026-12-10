import { Trans, useLingui } from "@lingui/react/macro";
import { CUSTOM_THEME_ID } from "@period/core/constants/theme";
import { LOCALES } from "@period/i18n/constants/locales";
import { activate } from "@period/i18n/services/activate";
import { releasedLocaleIds } from "@period/i18n/utils/locales";
import { negotiateLocale } from "@period/i18n/utils/negotiate";
import { SectionTabs } from "@period/ui/components/section-tabs";
import { themes } from "virtual:period-themes";

import { ScreenIntro } from "../../../components/screen-intro.tsx";
import { useAuth } from "../../../hooks/use-auth.ts";
import { useForecast } from "../../../hooks/use-forecast.ts";
import { useOnline } from "../../../hooks/use-online.ts";
import { chooseSync } from "../../../hooks/use-owner-sync.ts";
import { useProfile } from "../../../hooks/use-profile.ts";
import { usePwa } from "../../../hooks/use-pwa.ts";
import { useThemeView } from "../../../hooks/use-theme-view.ts";
import { useClockStore } from "../../../stores/clock-store.ts";
import { useCycleStore } from "../../../stores/cycle-store.ts";
import { useMoodStore } from "../../../stores/mood-store.ts";
import { usePrefsStore } from "../../../stores/prefs-store.ts";
import { useSyncStore } from "../../../stores/sync-store.ts";
import { installMethod } from "../../../utils/install-method.ts";
import { isStandalone } from "../../../utils/is-standalone.ts";
import { buildCalendarFile, calendarFileName } from "../utils/build-calendar-file.ts";
import { buildCsv, csvFileName } from "../utils/build-csv.ts";
import { buildExport, exportFileName } from "../utils/build-export.ts";
import { deleteLocalData } from "../utils/delete-local-data.ts";
import { AccountSection } from "./account-section.tsx";
import { AppearanceSection } from "./appearance-section.tsx";
import { CycleSection } from "./cycle-section.tsx";
import { DataSection } from "./data-section.tsx";
import { InstallSection } from "./install-section.tsx";
import { ProfileSection } from "./profile-section.tsx";
import { RegionSection } from "./region-section.tsx";

/** Hands the browser a file to save, without sending anything anywhere. */
function download(name: string, text: string, type = "application/json") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

/**
 * Settings: who she is, her cycle, how the app looks, and her data. Everything saves to this device at
 * once or on its Save button, and the forecast follows the cycle settings the moment they change.
 */
export function SettingsScreen() {
  const { t } = useLingui();
  const today = useClockStore((s) => s.today);
  const { profile, save } = useProfile();
  const cycle = useCycleStore((s) => s.profile);
  const setCycle = useCycleStore((s) => s.setProfile);
  const days = useCycleStore((s) => s.days);
  const addMissingDays = useCycleStore((s) => s.addMissingDays);
  const addMissingLogs = useMoodStore((s) => s.addMissingLogs);
  const moods = useMoodStore((s) => s.logs);
  const prefs = usePrefsStore();
  const pwa = usePwa();
  const auth = useAuth();
  const online = useOnline();
  const syncState = useSyncStore((s) => s.state);
  const pending = useSyncStore((s) => s.pending);
  const syncFailed = useSyncStore((s) => s.errors.length > 0);
  const view = useThemeView();
  const forecast = useForecast();
  const howToInstall = installMethod({
    userAgent: navigator.userAgent,
    maxTouchPoints: navigator.maxTouchPoints,
    standalone: isStandalone(),
    canPrompt: pwa.canInstall,
  });

  const tabs = [
    {
      id: "you",
      label: t`You`,
      content: (
        <>
          {profile && <ProfileSection profile={profile} onChange={save} />}
          <AccountSection
            availability={auth.availability}
            status={auth.status}
            email={auth.email}
            failure={auth.failure}
            online={online}
            sync={syncState}
            pending={pending}
            syncFailed={syncFailed}
            onSignIn={() => auth.signIn()}
            onSignOut={() => auth.signOut()}
            onChoose={(choice) => chooseSync(choice)}
          />
        </>
      ),
    },
    ...(profile?.tracksCycle && cycle
      ? [
          {
            id: "cycle",
            label: t`Cycle`,
            content: <CycleSection profile={cycle} onSave={setCycle} />,
          },
        ]
      : []),
    {
      id: "look",
      label: t`Look`,
      content: (
        <>
          <AppearanceSection
            mode={prefs.mode}
            theme={prefs.theme}
            palettes={themes}
            customSeed={prefs.customSeed}
            adaptive={prefs.adaptive}
            discreet={prefs.discreet}
            view={view}
            onMode={(mode) => prefs.set({ mode })}
            onTheme={(theme) => prefs.set({ theme })}
            onAdaptive={(adaptive) => prefs.set({ adaptive })}
            onDiscreet={(discreet) => prefs.set({ discreet })}
            onCustomSeed={(customSeed) => prefs.set({ customSeed, theme: CUSTOM_THEME_ID })}
          />
          <RegionSection
            weekStart={prefs.weekStart}
            onWeekStart={(weekStart) => prefs.set({ weekStart })}
            lang={prefs.lang}
            languages={LOCALES.filter((l) => l.status === "released")}
            onLang={(lang) => {
              prefs.set({ lang });
              // The words change at once, and so do the page's language, direction and fonts.
              void activate(lang ?? negotiateLocale(navigator.languages, releasedLocaleIds()));
            }}
          />
        </>
      ),
    },
    {
      id: "app",
      label: t`App`,
      content: (
        <>
          <InstallSection how={howToInstall} onInstall={pwa.install} />
          <DataSection
            signedIn={auth.status === "signed-in"}
            onCalendarFile={
              profile?.tracksCycle && forecast
                ? () => {
                    // A discreet look gives the events plain names, so her calendar never says what they are.
                    const file = buildCalendarFile({
                      forecast,
                      names: prefs.discreet
                        ? { period: t`Reminder`, fertile: t`Reminder` }
                        : { period: t`Period (expected)`, fertile: t`Fertile days (estimate)` },
                      now: new Date(),
                    });
                    if (file) download(calendarFileName(today), file, "text/calendar");
                  }
                : undefined
            }
            today={today}
            loggedDays={days}
            loggedMoods={moods}
            onExportCsv={() => download(csvFileName(today), buildCsv(days, moods), "text/csv")}
            onImport={
              profile?.tracksCycle
                ? (newDays, newMoods) => ({
                    days: addMissingDays(newDays),
                    moods: addMissingLogs(newMoods),
                  })
                : undefined
            }
            onExport={() =>
              download(
                exportFileName(today),
                JSON.stringify(
                  buildExport({ profile, cycleProfile: cycle, days, moods, now: new Date() }),
                  null,
                  2,
                ),
              )
            }
            onDelete={() => {
              // Signed out first, so the account is left as it is and does not fill this device up again.
              void (auth.status === "signed-in" ? auth.signOut() : Promise.resolve()).then(() => {
                deleteLocalData(localStorage);
                // Every store reads storage once at start, so a fresh load is what makes them all empty.
                window.location.reload();
              });
            }}
          />
        </>
      ),
    },
  ];

  return (
    <>
      <ScreenIntro title={<Trans>Settings</Trans>}>
        <Trans>Your profile, your cycle, how the app looks and your data.</Trans>
      </ScreenIntro>
      <SectionTabs label={t`Settings sections`} tabs={tabs} />
    </>
  );
}
