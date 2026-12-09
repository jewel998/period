import { Trans } from "@lingui/react/macro";
import { Button } from "@period/components/base/buttons/button";

type MoodColourNoteProps = {
  /** Today's colours have been put back to her own palette with "Not today". */
  resting: boolean;
  onNotToday: () => void;
  onUseMood: () => void;
};

/**
 * Shown on Today when colours follow her mood: one tap puts her own palette back for the rest of the day, and
 * one tap brings the mood colours back. A colour that follows her mood can feel like a verdict, so this is always
 * within reach and it never needs an explanation first.
 */
export function MoodColourNote({ resting, onNotToday, onUseMood }: MoodColourNoteProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p className="text-sm text-tertiary">
        {resting ? (
          <Trans>Your own colours are on until tomorrow.</Trans>
        ) : (
          <Trans>The colours follow how you feel.</Trans>
        )}
      </p>
      <Button size="sm" color="tertiary" onPress={resting ? onUseMood : onNotToday}>
        {resting ? <Trans>Use mood colours</Trans> : <Trans>Not today</Trans>}
      </Button>
    </div>
  );
}
