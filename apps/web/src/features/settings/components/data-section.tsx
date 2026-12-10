import { Trans, useLingui } from "@lingui/react/macro";
import { BottomSheet } from "@period/components/base/bottom-sheet/bottom-sheet";
import { Button } from "@period/components/base/buttons/button";
import type { DayEntry } from "@period/core/types/day-entry";
import type { LocalDate } from "@period/core/types/local-date";
import type { MoodLog } from "@period/core/types/mood";
import { Icon } from "@period/ui/components/icon";
import { Surface } from "@period/ui/components/surface";
import { useState } from "react";

import { ImportCard } from "./import-card.tsx";

type DataSectionProps = {
  /** Signed in: her account keeps its own copy, and the text says so. */
  signedIn: boolean;
  /** Gives her a file with everything the app keeps. */
  onExport: () => void;
  /** Gives her a spreadsheet of her days, which other apps and sheets can open. */
  onExportCsv: () => void;
  /** Today, and what is logged, so a file can be checked against it before anything is saved. */
  today: LocalDate;
  loggedDays: readonly DayEntry[];
  loggedMoods: readonly MoodLog[];
  /**
   * Saves days and moods from a file, leaving every day already logged as it is. It says how many were added. Left out
   * for someone who does not track a cycle, who has no use for it.
   */
  onImport?: (days: DayEntry[], moods: MoodLog[]) => { days: number; moods: number };
  /** Gives her a calendar file with the next periods and fertile days. Left out when there is no forecast. */
  onCalendarFile?: () => void;
  /** Removes everything from this device. Only called after she confirms. */
  onDelete: () => void;
};

/** Your data: a download of everything, and deleting everything from this device after a confirmation. */
export function DataSection({
  signedIn,
  onExport,
  onExportCsv,
  today,
  loggedDays,
  loggedMoods,
  onImport,
  onCalendarFile,
  onDelete,
}: DataSectionProps) {
  const { t } = useLingui();
  const [confirming, setConfirming] = useState(false);
  const [importing, setImporting] = useState(false);
  return (
    <Surface aria-labelledby="settings-data" className="flex flex-col gap-3">
      <h2 id="settings-data" className="font-display text-display-xs text-primary">
        <Trans>Your data</Trans>
      </h2>
      <p className="text-md text-tertiary">
        {signedIn ? (
          <Trans>
            Your data is on this device and in your account. You can take a copy, or remove what is
            on this device. Your account keeps its own copy.
          </Trans>
        ) : (
          <Trans>
            Everything is kept on this device only. You can take a copy or remove it all.
          </Trans>
        )}
      </p>
      <Button color="secondary" size="lg" iconLeading={<Icon name="download" />} onPress={onExport}>
        <Trans>Download my data</Trans>
      </Button>
      <Button
        color="secondary"
        size="lg"
        iconLeading={<Icon name="download" />}
        onPress={onExportCsv}
      >
        <Trans>Download as a spreadsheet</Trans>
      </Button>
      {onImport && (
        <Button
          color="secondary"
          size="lg"
          iconLeading={<Icon name="upload" />}
          onPress={() => setImporting(true)}
        >
          <Trans>Import from a file or another app</Trans>
        </Button>
      )}
      {onCalendarFile && (
        <Button
          color="secondary"
          size="lg"
          iconLeading={<Icon name="calendar" />}
          onPress={onCalendarFile}
        >
          <Trans>Add to my calendar</Trans>
        </Button>
      )}
      <Button
        color="secondary-destructive"
        size="lg"
        iconLeading={<Icon name="trash" />}
        onPress={() => setConfirming(true)}
      >
        <Trans>Delete my data</Trans>
      </Button>

      {onImport && (
        <BottomSheet
          isOpen={importing}
          onOpenChange={setImporting}
          title={t`Import your days`}
          closeLabel={t`Close`}
        >
          <ImportCard
            today={today}
            loggedDays={loggedDays}
            loggedMoods={loggedMoods}
            onImport={onImport}
            onClose={() => setImporting(false)}
          />
        </BottomSheet>
      )}

      <BottomSheet
        isOpen={confirming}
        onOpenChange={setConfirming}
        title={t`Delete everything?`}
        closeLabel={t`Close`}
      >
        <div className="flex flex-col gap-3">
          <p className="text-md text-secondary">
            <Trans>
              This removes your profile, your cycle, every logged day and your settings from this
              device. It cannot be undone, so download a copy first if you want one.
            </Trans>
          </p>
          {signedIn && (
            <p className="text-md text-secondary">
              <Trans>
                You will be signed out, and your account keeps its copy. Sign in again to get it
                back.
              </Trans>
            </p>
          )}
          <Button color="primary-destructive" size="lg" onPress={onDelete}>
            <Trans>Yes, delete everything</Trans>
          </Button>
          <Button color="secondary" size="lg" onPress={() => setConfirming(false)}>
            <Trans>Keep my data</Trans>
          </Button>
        </div>
      </BottomSheet>
    </Surface>
  );
}
