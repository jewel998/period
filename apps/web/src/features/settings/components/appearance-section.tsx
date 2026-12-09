import { Trans, useLingui } from "@lingui/react/macro";
import { Checkbox } from "@period/components/base/checkbox/checkbox";
import { Select } from "@period/components/base/select/select";
import { CUSTOM_THEME_ID, DEFAULT_THEME_ID } from "@period/core/constants/theme";
import type { AdaptiveMode } from "@period/core/types/theme";
import { IconToggleGroup } from "@period/ui/components/icon-toggle-group";
import { Surface } from "@period/ui/components/surface";
import { SwatchPicker } from "@period/ui/components/swatch-picker";
import { MOOD_NAMES } from "@period/ui/constants/trait-messages";

import type { ThemeMode } from "../../../stores/create-prefs-store.ts";
import type { ThemeView } from "../../../types/theme-view.ts";

type Palette = { id: string; name: string; swatch: string };

type AppearanceSectionProps = {
  mode: ThemeMode;
  /** The chosen palette id, or `null` for the default. */
  theme: string | null;
  palettes: readonly Palette[];
  adaptive: AdaptiveMode;
  discreet: boolean;
  /** The colour her own palette is made from, as `#rrggbb`, or `null` while she has not made one. */
  customSeed: string | null;
  /** Today's decision, so the section can say why the app is the colour it is. */
  view: ThemeView;
  onMode: (mode: ThemeMode) => void;
  onTheme: (theme: string) => void;
  onAdaptive: (adaptive: AdaptiveMode) => void;
  onDiscreet: (discreet: boolean) => void;
  /** She picked a colour of her own. The caller also makes it her palette. */
  onCustomSeed: (seed: string) => void;
};

const MODES: readonly ThemeMode[] = ["system", "light", "dark"];
const MODE_ICONS = { system: "monitor", light: "sun", dark: "moon" } as const;
const ADAPTIVE: readonly AdaptiveMode[] = ["off", "logged", "logged+predicted"];

/**
 * How the app looks: light or dark, the palette, and whether the palette follows her mood. Following the mood is
 * on until she turns it off, and "Why this colour?" says in words what chose today's palette. The app never says
 * what mood it expects: for a prediction, only that her own logs point to the colour. A discreet look keeps
 * everything grey, whatever else is chosen.
 */
export function AppearanceSection({
  mode,
  theme,
  palettes,
  adaptive,
  discreet,
  customSeed,
  view,
  onMode,
  onTheme,
  onAdaptive,
  onDiscreet,
  onCustomSeed,
}: AppearanceSectionProps) {
  const { t, i18n } = useLingui();
  const modeNames: Record<ThemeMode, string> = {
    system: t`System`,
    light: t`Light`,
    dark: t`Dark`,
  };
  const adaptiveNames: Record<AdaptiveMode, string> = {
    off: t`Never`,
    logged: t`My logged mood`,
    "logged+predicted": t`Logged, and my pattern`,
  };
  const paletteName = (id: string) => palettes.find((p) => p.id === id)?.name ?? id;
  const { decision, loggedToday, evidenceCycles } = view;

  const why = {
    discreet: t`The discreet look is on, so the app stays grey.`,
    override: t`You chose Not today, so the app wears your own palette until tomorrow.`,
    off: t`Colours do not follow your mood, so the app wears your own palette.`,
    logged: t`You logged ${loggedToday ? i18n._(MOOD_NAMES[loggedToday]) : ""} today, so the app is in ${paletteName(decision.themeId)}.`,
    predicted:
      evidenceCycles === null
        ? t`Your own logs point to this colour for this part of your cycle.`
        : t`Your own logs from ${evidenceCycles} earlier cycles point to this colour for this part of your cycle.`,
    base: t`Nothing is logged for today yet, so the app wears your own palette.`,
  }[decision.reason];

  return (
    <Surface aria-labelledby="settings-appearance" className="flex flex-col gap-4">
      <h2 id="settings-appearance" className="font-display text-display-xs text-primary">
        <Trans>Appearance</Trans>
      </h2>
      <IconToggleGroup<ThemeMode>
        label={t`Light or dark`}
        value={mode}
        onChange={onMode}
        options={MODES.map((value) => ({
          value,
          label: modeNames[value],
          icon: MODE_ICONS[value],
        }))}
      />
      {palettes.length > 0 && (
        <SwatchPicker
          label={t`Colour palette`}
          value={theme ?? DEFAULT_THEME_ID}
          onChange={onTheme}
          swatches={[
            ...palettes.map((p) => ({ value: p.id, label: p.name, color: p.swatch })),
            ...(customSeed
              ? [{ value: CUSTOM_THEME_ID, label: t`Your colour`, color: customSeed }]
              : []),
          ]}
        />
      )}
      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-md text-primary">
        <input
          type="color"
          value={customSeed ?? "#7f56d9"}
          onChange={(event) => onCustomSeed(event.target.value)}
          className="size-11 cursor-pointer rounded-lg border-0 bg-transparent p-0"
        />
        <Trans>Make a palette from my own colour</Trans>
      </label>

      <Select<AdaptiveMode>
        label={t`Let colours follow how I feel`}
        placeholder={t`Let colours follow how I feel`}
        value={adaptive}
        onChange={onAdaptive}
        options={ADAPTIVE.map((id) => ({ id, label: adaptiveNames[id] }))}
      />

      <Checkbox isSelected={discreet} onChange={onDiscreet}>
        <Trans>Discreet look: keep the app grey</Trans>
      </Checkbox>

      <details className="text-sm text-secondary">
        <summary className="min-h-11 cursor-pointer py-3 font-semibold text-brand-primary">
          <Trans>Why this colour?</Trans>
        </summary>
        <p className="pb-2 text-tertiary">{why}</p>
      </details>
    </Surface>
  );
}
