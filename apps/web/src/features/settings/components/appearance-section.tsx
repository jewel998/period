import { Trans, useLingui } from "@lingui/react/macro";
import { OptionGrid } from "@period/ui/components/option-grid";
import { Surface } from "@period/ui/components/surface";
import { SwatchPicker } from "@period/ui/components/swatch-picker";

import { TextOption } from "../../../components/text-option.tsx";
import type { ThemeMode } from "../../../stores/create-prefs-store.ts";

type Palette = { id: string; name: string; swatch: string };

type AppearanceSectionProps = {
  mode: ThemeMode;
  /** The chosen palette id, or `null` for the first palette. */
  theme: string | null;
  palettes: readonly Palette[];
  onMode: (mode: ThemeMode) => void;
  onTheme: (theme: string) => void;
};

const MODES: readonly ThemeMode[] = ["system", "light", "dark"];

/** Light or dark, and the colour palette. Both apply at once and are kept on this device. */
export function AppearanceSection({
  mode,
  theme,
  palettes,
  onMode,
  onTheme,
}: AppearanceSectionProps) {
  const { t } = useLingui();
  const modeNames: Record<ThemeMode, string> = {
    system: t`Like my device`,
    light: t`Light`,
    dark: t`Dark`,
  };
  const first = palettes[0];
  const chosen = theme ?? first?.id ?? "";
  return (
    <Surface aria-labelledby="settings-appearance" className="flex flex-col gap-4">
      <h2 id="settings-appearance" className="font-display text-display-xs text-primary">
        <Trans>Appearance</Trans>
      </h2>
      <OptionGrid<ThemeMode>
        label={t`Light or dark`}
        value={mode}
        onChange={onMode}
        columns={3}
        options={MODES.map((value) => ({
          value,
          label: modeNames[value],
          preview: <TextOption>{modeNames[value]}</TextOption>,
        }))}
      />
      {palettes.length > 0 && (
        <SwatchPicker
          label={t`Colour palette`}
          value={chosen}
          onChange={onTheme}
          swatches={palettes.map((p) => ({ value: p.id, label: p.name, color: p.swatch }))}
        />
      )}
    </Surface>
  );
}
