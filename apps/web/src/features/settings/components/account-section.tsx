import { Trans, useLingui } from "@lingui/react/macro";
import { AsyncButton } from "@period/components/base/buttons/async-button";
import { Button } from "@period/components/base/buttons/button";
import type { OwnerSyncChoice, OwnerSyncState } from "@period/data/types/owner-sync";
import type { SignInFailure } from "@period/firebase/types/auth";
import { Surface } from "@period/ui/components/surface";
import { useId, useState } from "react";

import type { AuthAvailability, SessionStatus } from "../../../stores/session-store.ts";

type AccountSectionProps = {
  availability: AuthAvailability;
  status: SessionStatus;
  email: string | null;
  failure: SignInFailure | null;
  online: boolean;
  /** Where the sync with her account is, once she is signed in. */
  sync: OwnerSyncState;
  /** Changes sent and not yet taken by the account. */
  pending: number;
  /** Whether the account has refused or missed a change. The change itself is still on this device. */
  syncFailed: boolean;
  /** Each of these may take a moment. The button that started it shows a spinner meanwhile. */
  onSignIn: () => unknown;
  onSignOut: () => unknown;
  onChoose: (choice: OwnerSyncChoice) => unknown;
};

/**
 * Her account. Signing in is optional: the app works fully without it, and everything stays on this device. Signed in,
 * her data is also kept in her account, so another device shows the same. When the device and the account both
 * already have data, nothing happens until she chooses how to bring them together, and the choice that replaces
 * what is on the device asks once more. A failed sign-in always gets a sentence that says what she can do, and
 * closing the window is not treated as an error.
 */
export function AccountSection({
  availability,
  status,
  email,
  failure,
  online,
  sync,
  pending,
  syncFailed,
  onSignIn,
  onSignOut,
  onChoose,
}: AccountSectionProps) {
  const { t } = useLingui();
  const [confirmingReplace, setConfirmingReplace] = useState(false);
  const headingId = useId();
  const failureText: Record<Exclude<SignInFailure, "popup-closed">, string> = {
    "popup-blocked": t`Your browser blocked the sign-in window. Allow pop-ups for this site and try again.`,
    offline: t`You are offline. Connect to the internet to sign in.`,
    "different-account": t`That was a different Google account. Choose the one you are signed in with.`,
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
          {sync === "needs-choice" ? (
            <div className="flex flex-col gap-3">
              <p className="text-md text-primary">
                <Trans>
                  Your account already has data, and so does this device. How do you want to bring
                  them together?
                </Trans>
              </p>
              <AsyncButton size="lg" onPress={() => onChoose("combine")}>
                <Trans>Combine them</Trans>
              </AsyncButton>
              <p className="text-sm text-tertiary">
                <Trans>
                  Keeps this device's version when both have the same day. Nothing is lost.
                </Trans>
              </p>
              {confirmingReplace ? (
                <div className="flex flex-col gap-2">
                  <p className="text-md text-primary">
                    <Trans>This removes what is on this device and uses your account's data.</Trans>
                  </p>
                  <AsyncButton
                    color="secondary-destructive"
                    size="lg"
                    onPress={async () => {
                      setConfirmingReplace(false);
                      await onChoose("account");
                    }}
                  >
                    <Trans>Yes, replace this device's data</Trans>
                  </AsyncButton>
                  <Button color="secondary" size="lg" onPress={() => setConfirmingReplace(false)}>
                    <Trans>Cancel</Trans>
                  </Button>
                </div>
              ) : (
                <Button color="secondary" size="lg" onPress={() => setConfirmingReplace(true)}>
                  <Trans>Use my account's data</Trans>
                </Button>
              )}
            </div>
          ) : (
            <p className="text-sm text-tertiary">
              {sync === "restoring" ? (
                <Trans>Checking your account…</Trans>
              ) : sync === "offline" ? (
                <Trans>
                  Waiting for a connection to start saving to your account. Nothing is lost.
                </Trans>
              ) : syncFailed ? (
                <Trans>
                  Some changes could not be saved to your account. They are still on this device.
                </Trans>
              ) : !online ? (
                <Trans>
                  You are offline. Changes stay on this device and are sent when you are back.
                </Trans>
              ) : pending > 0 ? (
                <Trans>Saving to your account…</Trans>
              ) : (
                <Trans>
                  Your data is saved to your account and kept in step across your devices.
                </Trans>
              )}
            </p>
          )}
          <AsyncButton color="secondary" size="lg" onPress={onSignOut}>
            <Trans>Sign out</Trans>
          </AsyncButton>
        </>
      ) : (
        <>
          <p className="text-md text-tertiary">
            <Trans>
              Signing in is optional. It saves your data to your account, so another device can show
              the same. Without it, everything stays on this device.
            </Trans>
          </p>
          <Button
            size="lg"
            isDisabled={availability !== "ready" || !online}
            isLoading={status === "signing-in"}
            showTextWhileLoading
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
