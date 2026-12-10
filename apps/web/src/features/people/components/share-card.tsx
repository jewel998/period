import { Trans, useLingui } from "@lingui/react/macro";
import { Button } from "@period/components/base/buttons/button";
import { Checkbox } from "@period/components/base/checkbox/checkbox";
import type { Scope, ShareStatus } from "@period/core/types/access";
import { requiredScopes, scopesAfterTurningOff } from "@period/core/utils/access/access-policy";
import type { SignInFailure } from "@period/firebase/types/auth";
import { Surface } from "@period/ui/components/surface";
import { useId, useState } from "react";

import { SignInProblem } from "../../../components/sign-in-problem.tsx";
import { useBusy } from "../../../hooks/use-busy.ts";
import { SCOPE_NAMES, VIEW_SCOPES } from "../constants/scope-names.ts";

type ShareCardProps = {
  /** What she calls them, or their address when she gave no name. */
  name: string;
  status: ShareStatus;
  scopes: readonly Scope[];
  /**
   * The scopes on now become exactly this. It may take a moment, and the switches wait meanwhile. It says in a sentence
   * what went wrong, or `null` when it went through.
   */
  onScopes: (scopes: Scope[]) => Promise<string | null>;
  /** Whether she signed in, or confirmed it is her, recently enough to turn on her fertile days. */
  signedInRecently: () => boolean;
  /** Asks her to confirm it is her, in a window. It says why that did not happen, or `null` when it did. */
  onConfirm: () => Promise<SignInFailure | null>;
  onPause: () => unknown;
  onResume: () => unknown;
  /** Stops the share for good, or cancels an invite nobody has used. */
  onStop: () => unknown;
};

/** One person she shares with: what they can see, as switches she can turn off at any time, and pause or stop. */
export function ShareCard({
  name,
  status,
  scopes,
  onScopes,
  signedInRecently,
  onConfirm,
  onPause,
  onResume,
  onStop,
}: ShareCardProps) {
  const { t, i18n } = useLingui();
  const headingId = useId();
  const { busy, run } = useBusy();
  // The switch she turned shows its new state at once. It goes back if the account refuses it.
  const [wanted, setWanted] = useState<readonly Scope[] | null>(null);
  const shown = wanted ?? scopes;
  // What went wrong with the last switch, so a refused one does not just spring back with no word.
  const [problem, setProblem] = useState<string | null>(null);
  const [failure, setFailure] = useState<SignInFailure | null>(null);

  function change(scope: Scope, on: boolean) {
    const next = on
      ? [...new Set([...scopes, ...requiredScopes(scope), scope])]
      : scopesAfterTurningOff(scopes, scope);
    setProblem(null);
    setFailure(null);
    void run("scopes", async () => {
      // Her fertile days ask for a recent sign-in. The window opens in this very tap, with nothing waited for first,
      // because Safari on an iPhone only opens a window in the moment of a tap.
      if (on && scope === "fertility-window" && !signedInRecently()) {
        const why = await onConfirm();
        if (why) {
          setFailure(why);
          return;
        }
      }
      setWanted(next);
      try {
        setProblem(await onScopes(next));
      } finally {
        setWanted(null);
      }
    });
  }
  const words: Record<ShareStatus, string> = {
    pending: t`Waiting for them to accept`,
    active: t`Sharing`,
    paused: t`Paused`,
    revoked: t`Stopped`,
    left: t`They left`,
  };
  return (
    <Surface aria-labelledby={headingId} className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-2">
        <h3 id={headingId} className="font-display text-display-xs text-primary">
          {name}
        </h3>
        <p className="text-sm text-tertiary">{words[status]}</p>
      </div>
      <fieldset className="flex flex-col gap-2">
        <legend className="sr-only">{t`What ${name} can see`}</legend>
        {VIEW_SCOPES.map((scope) => (
          <Checkbox
            key={scope}
            isSelected={shown.includes(scope)}
            isDisabled={busy !== null}
            onChange={(on) => change(scope, on)}
          >
            {i18n._(SCOPE_NAMES[scope].name)}
          </Checkbox>
        ))}
      </fieldset>
      {problem && (
        <p role="alert" className="text-sm text-error-primary">
          {problem}
        </p>
      )}
      {failure && <SignInProblem failure={failure} />}
      <div className="flex flex-wrap gap-2">
        {status === "active" && (
          <Button
            size="md"
            color="secondary"
            isLoading={busy === "pause"}
            isDisabled={busy !== null && busy !== "pause"}
            onPress={() => void run("pause", onPause)}
          >
            <Trans>Pause</Trans>
          </Button>
        )}
        {status === "paused" && (
          <Button
            size="md"
            color="secondary"
            isLoading={busy === "resume"}
            isDisabled={busy !== null && busy !== "resume"}
            onPress={() => void run("resume", onResume)}
          >
            <Trans>Resume</Trans>
          </Button>
        )}
        <Button
          size="md"
          color="secondary-destructive"
          isLoading={busy === "stop"}
          isDisabled={busy !== null && busy !== "stop"}
          onPress={() => void run("stop", onStop)}
        >
          {status === "pending" ? <Trans>Cancel the invite</Trans> : <Trans>Stop sharing</Trans>}
        </Button>
      </div>
    </Surface>
  );
}
