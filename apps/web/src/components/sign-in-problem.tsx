import { useLingui } from "@lingui/react/macro";
import type { SignInFailure } from "@period/firebase/types/auth";

type SignInProblemProps = {
  /** Why the last sign-in did not happen, or `null` when there was no problem. */
  failure: SignInFailure | null;
};

/**
 * One sentence for a sign-in that did not happen, under the button that started it, so it never just stops with no
 * word. It is read out when it appears. Nothing is shown when there was no problem.
 */
export function SignInProblem({ failure }: SignInProblemProps) {
  const { t } = useLingui();
  const words: Record<SignInFailure, string> = {
    "popup-blocked": t`Your browser blocked the sign-in window. Allow pop-ups for this site and try again.`,
    "popup-closed": t`The sign-in window was closed before it finished. Try again.`,
    offline: t`You are offline. Connect to the internet to sign in.`,
    "different-account": t`That was a different Google account. Choose the one you are signed in with.`,
    unavailable: t`Sign-in is not available right now. Nothing is wrong with your data.`,
    unknown: t`That did not work. Try again.`,
  };
  return (
    <output className="block min-h-5 text-sm text-error-primary">
      {failure ? words[failure] : ""}
    </output>
  );
}
