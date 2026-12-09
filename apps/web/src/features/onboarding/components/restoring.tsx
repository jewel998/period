import { Trans } from "@lingui/react/macro";
import { AsyncButton } from "@period/components/base/buttons/async-button";
import { Button } from "@period/components/base/buttons/button";
import { Surface } from "@period/ui/components/surface";
import { useEffect, useId, useState } from "react";

/** How long she waits before being offered a way out, in milliseconds. */
const OFFER_AFTER_MS = 12_000;

type RestoringProps = {
  /** She would rather set up fresh than wait. */
  onSkip: () => void;
  /**
   * Why the account could not be used: it could not be reached, or it holds her details and they could not be read.
   * Left out while the account is simply being looked at.
   */
  problem?: "offline" | "unreadable";
  /** Looks at the account again. It may take a moment, and the button shows a spinner meanwhile. */
  onRetry?: () => unknown;
  /** How long to wait before offering a way out, in milliseconds. */
  offerAfterMs?: number;
};

/**
 * Shown while her account is checked for her details, right after she signs in on a new device. If the account has
 * them, the age question and the setup are skipped. If it takes a long time, she is offered a way to carry on without.
 */
export function Restoring({
  onSkip,
  problem,
  onRetry,
  offerAfterMs = OFFER_AFTER_MS,
}: RestoringProps) {
  const headingId = useId();
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), offerAfterMs);
    return () => clearTimeout(timer);
  }, [offerAfterMs]);
  if (problem) {
    return (
      <Surface aria-labelledby={headingId} className="flex flex-col gap-3">
        <h1 id={headingId} className="font-display text-display-sm text-primary">
          {problem === "offline" ? (
            <Trans>We could not reach your account</Trans>
          ) : (
            <Trans>We could not read your details</Trans>
          )}
        </h1>
        <p role="alert" className="text-md text-secondary">
          {problem === "offline" ? (
            <Trans>
              Check your connection and try again. Your details are kept in your account.
            </Trans>
          ) : (
            <Trans>
              Your account has your details, but this version of the app could not read them. Try
              again, or set up again, which replaces them when you finish.
            </Trans>
          )}
        </p>
        {onRetry && (
          <AsyncButton size="lg" onPress={onRetry}>
            <Trans>Try again</Trans>
          </AsyncButton>
        )}
        <Button size="lg" color="secondary" onPress={onSkip}>
          <Trans>Set up without waiting</Trans>
        </Button>
      </Surface>
    );
  }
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
