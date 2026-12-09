import { Trans } from "@lingui/react/macro";
import { Button } from "@period/components/base/buttons/button";
import { Surface } from "@period/ui/components/surface";
import { useEffect, useId, useState } from "react";

/** How long she waits before being offered a way out, in milliseconds. */
const OFFER_AFTER_MS = 12_000;

type RestoringProps = {
  /** She would rather set up fresh than wait. */
  onSkip: () => void;
  /** How long to wait before offering a way out, in milliseconds. */
  offerAfterMs?: number;
};

/**
 * Shown while her account is checked for her details, right after she signs in on a new device. If the account has
 * them, the age question and the setup are skipped. If it takes a long time, she is offered a way to carry on without.
 */
export function Restoring({ onSkip, offerAfterMs = OFFER_AFTER_MS }: RestoringProps) {
  const headingId = useId();
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), offerAfterMs);
    return () => clearTimeout(timer);
  }, [offerAfterMs]);
  return (
    <Surface aria-labelledby={headingId} className="flex flex-col gap-3">
      <h1 id={headingId} className="font-display text-display-sm text-primary">
        <Trans>Looking for your details</Trans>
      </h1>
      <output className="block text-md text-secondary">
        <Trans>
          Checking your account. If it has your details, you will not need to set up again.
        </Trans>
      </output>
      {slow && (
        <Button size="lg" color="secondary" onPress={onSkip}>
          <Trans>Set up without waiting</Trans>
        </Button>
      )}
    </Surface>
  );
}
