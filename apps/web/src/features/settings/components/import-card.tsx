import { plural } from "@lingui/core/macro";
import { Trans, useLingui } from "@lingui/react/macro";
import { AsyncButton } from "@period/components/base/buttons/async-button";
import { Button } from "@period/components/base/buttons/button";
import { FileButton } from "@period/components/base/buttons/file-button";
import type { DayEntry } from "@period/core/types/day-entry";
import type { LocalDate } from "@period/core/types/local-date";
import type { MoodLog } from "@period/core/types/mood";
import { useState } from "react";

import { formatCivilDate } from "../../../utils/format-date.ts";
import { type ImportRead, readImport } from "../utils/read-import.ts";

type ImportCardProps = {
  today: LocalDate;
  /** What is already logged. A date that has a log is never changed by an import. */
  loggedDays: readonly DayEntry[];
  loggedMoods: readonly MoodLog[];
  /** Saves the days and moods that are new, and says how many of each were added. */
  onImport: (days: DayEntry[], moods: MoodLog[]) => { days: number; moods: number };
  onClose: () => void;
};

type Step =
  | { name: "choose"; problem: "empty" | "too-big" | "unrecognised" | null }
  | { name: "preview"; file: string; found: Extract<ImportRead, { ok: true }> }
  | { name: "done"; days: number; moods: number };

/**
 * Bringing days in from a file: this app's own download, a Clue or Flo export, or a spreadsheet with a date column. She
 * chooses a file, is told what was found and how much of it is new, and only then are the days saved. Days she already
 * logged are never changed.
 */
export function ImportCard({ today, loggedDays, loggedMoods, onImport, onClose }: ImportCardProps) {
  const { t, i18n } = useLingui();
  const [step, setStep] = useState<Step>({ name: "choose", problem: null });

  async function choose(file: File) {
    const text = await file.text().catch(() => "");
    const found = readImport(text, today);
    setStep(
      found.ok
        ? { name: "preview", file: file.name, found }
        : { name: "choose", problem: found.reason },
    );
  }

  if (step.name === "done") {
    return (
      <div className="flex flex-col gap-3">
        <output className="block text-md text-secondary">
          {step.days + step.moods === 0 ? (
            <Trans>Nothing was added. Everything in the file was already in your calendar.</Trans>
          ) : (
            plural(step.days, {
              one: "# day was added to your calendar.",
              other: "# days were added to your calendar.",
            })
          )}
        </output>
        {step.moods > 0 && (
          <p className="text-md text-secondary">
            {plural(step.moods, { one: "# mood was added.", other: "# moods were added." })}
          </p>
        )}
        <Button size="lg" onPress={onClose}>
          <Trans>Done</Trans>
        </Button>
      </div>
    );
  }

  if (step.name === "preview") {
    const have = new Set(loggedDays.map((d) => d.date));
    const haveMood = new Set(loggedMoods.map((m) => m.date));
    const { days, moods, leftOut } = step.found;
    const newDays = days.filter((d) => !have.has(d.date));
    const newMoods = moods.filter((m) => !haveMood.has(m.date));
    const newDayCount = newDays.length;
    const newMoodCount = newMoods.length;
    const dayCount = days.length;
    const first = days[0]?.date;
    const last = days.at(-1)?.date;
    return (
      <div className="flex flex-col gap-3">
        <p className="truncate text-sm text-tertiary">{step.file}</p>
        <p className="text-md text-secondary">
          {days.length > 0 && first && last
            ? t`Days of bleeding found: ${dayCount}, from ${formatCivilDate(first, i18n.locale, { year: true })} to ${formatCivilDate(last, i18n.locale, { year: true })}.`
            : t`No days of bleeding found.`}
        </p>
        {moods.length > 0 && (
          <p className="text-md text-secondary">
            {plural(moods.length, { one: "Found # mood.", other: "Found # moods." })}
          </p>
        )}
        <p className="text-md text-secondary">
          {newDays.length + newMoods.length === 0 ? (
            <Trans>All of it is already in your calendar, so nothing would change.</Trans>
          ) : (
            <Trans>
              New days: {newDayCount}. New moods: {newMoodCount}. Days you already logged stay
              exactly as they are.
            </Trans>
          )}
        </p>
        {leftOut > 0 && (
          <p className="text-sm text-tertiary">
            {plural(leftOut, {
              one: "# entry was left out because its date is in the future or before 1990.",
              other:
                "# entries were left out because their dates are in the future or before 1990.",
            })}
          </p>
        )}
        <p className="text-sm text-tertiary">
          <Trans>Check that the dates look right. You can remove any day afterwards.</Trans>
        </p>
        <AsyncButton
          size="lg"
          isDisabled={newDays.length + newMoods.length === 0}
          onPress={() => {
            const added = onImport(newDays, newMoods);
            setStep({ name: "done", ...added });
          }}
        >
          <Trans>Add to my calendar</Trans>
        </AsyncButton>
        <Button
          size="lg"
          color="secondary"
          onPress={() => setStep({ name: "choose", problem: null })}
        >
          <Trans>Choose another file</Trans>
        </Button>
      </div>
    );
  }

  const problems = {
    empty: t`That file is empty.`,
    "too-big": t`That file is too big. It must be under 5 MB.`,
    unrecognised: t`No period days were found in that file. Choose the data file from Clue or Flo, this app's own download, or a spreadsheet with a date column.`,
  };
  return (
    <div className="flex flex-col gap-3">
      <p className="text-md text-secondary">
        <Trans>
          Bring your days in from another app or from a file. Nothing leaves this device, and days
          you already logged are never changed.
        </Trans>
      </p>
      <ul className="flex list-disc flex-col gap-1 pl-5 text-sm text-tertiary">
        <li>
          <Trans>
            Clue: Settings, Download my data. Open the zip with the password Clue shows you, then
            choose the measurements file.
          </Trans>
        </li>
        <li>
          <Trans>
            Flo: ask Flo for a copy of your data from your Profile. Choose the JSON file it sends.
          </Trans>
        </li>
        <li>
          <Trans>
            This app: the file from Download my data, or a spreadsheet with a date column.
          </Trans>
        </li>
      </ul>
      {step.problem && (
        <p role="alert" className="text-md text-error-primary">
          {problems[step.problem]}
        </p>
      )}
      <FileButton
        size="lg"
        accept={[".json", ".csv", ".txt", "application/json", "text/csv", "text/plain"]}
        onSelect={(file) => void choose(file)}
      >
        <Trans>Choose a file</Trans>
      </FileButton>
    </div>
  );
}
