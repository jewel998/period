import { Trans, useLingui } from "@lingui/react/macro";
import { Select } from "@period/components/base/select/select";
import { Surface } from "@period/ui/components/surface";
import { useId } from "react";

type RegionSectionProps = {
  /** The day the week starts on, 1 (Monday) to 7 (Sunday), or `null` to follow the language. */
  weekStart: number | null;
  onWeekStart: (weekStart: number | null) => void;
  /** The language she chose, or `null` to follow the device. */
  lang: string | null;
  /** The languages the app is ready in, each by its own name. Fewer than two means there is nothing to choose. */
  languages: readonly { id: string; nativeName: string }[];
  onLang: (lang: string | null) => void;
};

type Choice = "auto" | "1" | "6" | "7";

/** Her language, and her calendar's first day of the week. By default the device decides, and these override it. */
export function RegionSection({
  weekStart,
  onWeekStart,
  lang,
  languages,
  onLang,
}: RegionSectionProps) {
  const { t } = useLingui();
  const headingId = useId();
  const labels: Record<Choice, string> = {
    auto: t`Language default`,
    "1": t`Monday`,
    "6": t`Saturday`,
    "7": t`Sunday`,
  };
  const value: Choice =
    weekStart === 1 || weekStart === 6 || weekStart === 7 ? (String(weekStart) as Choice) : "auto";
  return (
    <Surface aria-labelledby={headingId} className="flex flex-col gap-3">
      <h2 id={headingId} className="font-display text-display-xs text-primary">
        <Trans>Language and calendar</Trans>
      </h2>
      {languages.length > 1 && (
        <Select<string>
          label={t`Language`}
          placeholder={t`Language`}
          value={lang ?? "device"}
          onChange={(next) => onLang(next === "device" ? null : next)}
          options={[
            { id: "device", label: t`System` },
            // Each language is written in itself, so someone who cannot read the current one can still find it.
            ...languages.map((language) => ({ id: language.id, label: language.nativeName })),
          ]}
        />
      )}
      <Select<Choice>
        label={t`The week starts on`}
        placeholder={t`The week starts on`}
        value={value}
        onChange={(next) => onWeekStart(next === "auto" ? null : Number(next))}
        options={(Object.keys(labels) as Choice[]).map((id) => ({ id, label: labels[id] }))}
      />
    </Surface>
  );
}
