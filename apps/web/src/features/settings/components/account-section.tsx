import { Trans, useLingui } from "@lingui/react/macro";
import { Button } from "@period/components/base/buttons/button";
import type { SignInFailure } from "@period/firebase/types/auth";
import { Surface } from "@period/ui/components/surface";
import { useId } from "react";

import type { AuthAvailability, SessionStatus } from "../../../stores/session-store.ts";

type AccountSectionProps = {
  availability: AuthAvailability;
  status: SessionStatus;
  email: string | null;
  failure: SignInFailure | null;
  online: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
};

/**
 * Her account. Signing in is optional: the app works fully without it, and everything stays on this device. For
 * now an account only tells the app who she is, because syncing between devices is not built yet, and the text
 * says so. A failed sign-in always gets a sentence that says what she can do, and closing the window is not
 * treated as an error.
 */
export function AccountSection({
  availability,
  status,
  email,
  failure,
  online,
  onSignIn,
  onSignOut,
}: AccountSectionProps) {
  const { t } = useLingui();
  const headingId = useId();
  const failureText: Record<Exclude<SignInFailure, "popup-closed">, string> = {
    "popup-blocked": t`Your browser blocked the sign-in window. Allow pop-ups for this site and try again.`,
    offline: t`You are offline. Connect to the internet to sign in.`,
    unavailable: t`Sign-in is not available right now. Nothing is wrong with your data.`,
    unknown: t`That did not work. Try again.`,
  };

  return (
    <Surface aria-labelledby={headingId} className="flex flex-col gap-3">
      <h2 id={headingId} className="font-display text-display-xs text-primary">
        <Trans>Account</Trans>
      </h2>

      {availability === "not-set-up" ? (
        <p className="text-md text-tertiary">
          <Trans>
            Sign-in is not set up in this copy of the app yet. Everything works without it, and your
            data stays on this device.
          </Trans>
        </p>
      ) : status === "signed-in" ? (
        <>
          <p className="text-md text-secondary">
            {email ? <Trans>Signed in as {email}.</Trans> : <Trans>You are signed in.</Trans>}
          </p>
          <p className="text-sm text-tertiary">
            <Trans>Nothing is uploaded yet. Syncing between your devices comes next.</Trans>
          </p>
          <Button color="secondary" size="lg" onPress={onSignOut}>
            <Trans>Sign out</Trans>
          </Button>
        </>
      ) : (
        <>
          <p className="text-md text-tertiary">
            <Trans>
              Signing in is optional. For now it only tells the app who you are. Nothing is uploaded
              yet, and syncing between your devices comes next.
            </Trans>
          </p>
          <Button
            size="lg"
            isDisabled={availability !== "ready" || status === "signing-in" || !online}
            onPress={onSignIn}
          >
            {status === "signing-in" ? (
              <Trans>Signing in…</Trans>
            ) : (
              <Trans>Sign in with Google</Trans>
            )}
          </Button>
          <output className="block min-h-5 text-sm text-error-primary">
            {!online
              ? t`You are offline. Connect to the internet to sign in.`
              : failure && failure !== "popup-closed"
                ? failureText[failure]
                : ""}
          </output>
        </>
      )}
    </Surface>
  );
}
