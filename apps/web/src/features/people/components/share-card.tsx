import { Trans, useLingui } from "@lingui/react/macro";
import { Button } from "@period/components/base/buttons/button";
import { Checkbox } from "@period/components/base/checkbox/checkbox";
import type { Scope, ShareStatus } from "@period/core/types/access";
import { requiredScopes, scopesAfterTurningOff } from "@period/core/utils/access/access-policy";
import { Surface } from "@period/ui/components/surface";
import { useId } from "react";

import { SCOPE_NAMES, VIEW_SCOPES } from "../constants/scope-names.ts";

type ShareCardProps = {
  /** What she calls them, or their address when she gave no name. */
  name: string;
  status: ShareStatus;
  scopes: readonly Scope[];
  /** The scopes on now become exactly this. */
  onScopes: (scopes: Scope[]) => void;
  onPause: () => void;
  onResume: () => void;
  /** Stops the share for good, or cancels an invite nobody has used. */
  onStop: () => void;
};

/** One person she shares with: what they can see, as switches she can turn off at any time, and pause or stop. */
export function ShareCard({
  name,
  status,
  scopes,
  onScopes,
  onPause,
  onResume,
  onStop,
}: ShareCardProps) {
  const { t, i18n } = useLingui();
  const headingId = useId();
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
            isSelected={scopes.includes(scope)}
            onChange={(on) =>
              onScopes(
                on
                  ? [...new Set([...scopes, ...requiredScopes(scope), scope])]
                  : scopesAfterTurningOff(scopes, scope),
              )
            }
          >
            {i18n._(SCOPE_NAMES[scope].name)}
          </Checkbox>
        ))}
      </fieldset>
      <div className="flex flex-wrap gap-2">
        {status === "active" && (
          <Button size="md" color="secondary" onPress={onPause}>
            <Trans>Pause</Trans>
          </Button>
        )}
        {status === "paused" && (
          <Button size="md" color="secondary" onPress={onResume}>
            <Trans>Resume</Trans>
          </Button>
        )}
        <Button size="md" color="secondary-destructive" onPress={onStop}>
          {status === "pending" ? <Trans>Cancel the invite</Trans> : <Trans>Stop sharing</Trans>}
        </Button>
      </div>
    </Surface>
  );
}
