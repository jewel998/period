import { Trans, useLingui } from "@lingui/react/macro";
import { BottomSheet } from "@period/components/base/bottom-sheet/bottom-sheet";
import { Button } from "@period/components/base/buttons/button";
import { Icon } from "@period/ui/components/icon";
import { Surface } from "@period/ui/components/surface";
import { useState } from "react";

type DataSectionProps = {
  /** Signed in: her account keeps its own copy, and the text says so. */
  signedIn: boolean;
  /** Gives her a file with everything the app keeps. */
  onExport: () => void;
  /** Gives her a calendar file with the next periods and fertile days. Left out when there is no forecast. */
  onCalendarFile?: () => void;
  /** Removes everything from this device. Only called after she confirms. */
  onDelete: () => void;
};

/** Your data: a download of everything, and deleting everything from this device after a confirmation. */
export function DataSection({ signedIn, onExport, onCalendarFile, onDelete }: DataSectionProps) {
  const { t } = useLingui();
  const [confirming, setConfirming] = useState(false);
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
