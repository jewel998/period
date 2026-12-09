import { Trans, useLingui } from "@lingui/react/macro";
import { Button } from "@period/components/base/buttons/button";
import { Checkbox } from "@period/components/base/checkbox/checkbox";
import { Select } from "@period/components/base/select/select";
import { TextField } from "@period/components/base/text-field/text-field";
import { PRE_TICKED } from "@period/core/constants/access";
import type { Role, Scope } from "@period/core/types/access";
import { requiredScopes, scopesAfterTurningOff } from "@period/core/utils/access/access-policy";
import { isPlausibleEmail } from "@period/core/utils/profile/email";
import type { FormEvent } from "react";
import { useState } from "react";

import { SCOPE_NAMES, VIEW_SCOPES } from "../constants/scope-names.ts";

export type InviteInput = { email: string; role: Role; scopes: Scope[]; label: string };

type InviteFormProps = {
  /** Makes the share. It says what went wrong in a sentence, or `null` when it went through. */
  onCreate: (input: InviteInput) => Promise<string | null>;
};

/** The scopes the form offers: the ones that have a view today. */
const OFFERED: readonly Scope[] = VIEW_SCOPES;

/**
 * Inviting one person: the Google address she signs in with, how she is related, and which of the four things she
 * may see. What starts ticked depends on the role, and the fertile days are never ticked for anyone. Nothing is sent
 * to anyone: she gets a link to hand over herself.
 */
export function InviteForm({ onCreate }: InviteFormProps) {
  const { t, i18n } = useLingui();
  const [email, setEmail] = useState("");
  const [label, setLabel] = useState("");
  const [role, setRole] = useState<Role>("partner");
  const [scopes, setScopes] = useState<Scope[]>(() =>
    PRE_TICKED.partner.filter((s) => OFFERED.includes(s)),
  );
  const [error, setError] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);

  const roles: Record<Role, string> = { partner: t`Partner`, guardian: t`Parent or guardian` };

  function chooseRole(next: Role) {
    setRole(next);
    // The boxes that start ticked belong to the role, so they follow it until she changes one.
    setScopes(PRE_TICKED[next].filter((s) => OFFERED.includes(s)));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Pressing Enter in the field submits too, so a second send while one is running is ignored here.
    if (busy) return;
    if (!isPlausibleEmail(email)) {
      setError(t`Type the full address of their Google account.`);
      return;
    }
    setBusy(true);
    setError(
      await onCreate({ email, role, scopes, label }).then((problem) => problem ?? undefined),
    );
    setBusy(false);
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <TextField
        label={t`Their Google email address`}
        type="email"
        hint={t`Use the exact address of the account they sign in with. The invite only opens for that account.`}
        value={email}
        onChange={setEmail}
        autoComplete="off"
        error={error}
      />
      <TextField
        label={t`What you call them`}
        value={label}
        onChange={setLabel}
        maxLength={40}
        autoComplete="off"
      />
      <Select<Role>
        label={t`How are they related to you`}
        placeholder={t`How are they related to you`}
        value={role}
        onChange={chooseRole}
        options={(Object.keys(roles) as Role[]).map((id) => ({ id, label: roles[id] }))}
      />
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-1 text-sm font-medium text-secondary">
          <Trans>What they can see</Trans>
        </legend>
        {OFFERED.map((scope) => (
          <div key={scope} className="flex flex-col gap-0.5">
            <Checkbox
              isSelected={scopes.includes(scope)}
              onChange={(on) =>
                // Turning one on also turns on what it needs, and turning one off turns off what needs it.
                setScopes((current) =>
                  on
                    ? [...new Set([...current, ...requiredScopes(scope), scope])]
                    : scopesAfterTurningOff(current, scope),
                )
              }
            >
              {i18n._(SCOPE_NAMES[scope].name)}
            </Checkbox>
            <p className="pl-8 text-sm text-tertiary">{i18n._(SCOPE_NAMES[scope].about)}</p>
          </div>
        ))}
      </fieldset>
      <Button type="submit" size="lg" isLoading={busy}>
        <Trans>Make an invite link</Trans>
      </Button>
    </form>
  );
}
