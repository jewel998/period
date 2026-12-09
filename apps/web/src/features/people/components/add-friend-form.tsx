import { Trans, useLingui } from "@lingui/react/macro";
import { Button } from "@period/components/base/buttons/button";
import { TextField } from "@period/components/base/text-field/text-field";
import { isPlausibleEmail } from "@period/core/utils/profile/email";
import { Icon } from "@period/ui/components/icon";
import type { FormEvent } from "react";
import { useState } from "react";

type AddFriendFormProps = {
  /** Sends the request. It says what went wrong in a sentence, or `null` when it went through. */
  onSend: (email: string) => Promise<string | null>;
  /** The address of the app, for her to hand over so the other person knows to look. */
  appLink: string;
};

/**
 * Asking someone to be a friend by the Google address they sign in with. No email is sent: the request waits until
 * they next open the app, so once it is made she is offered the app's address to pass on.
 */
export function AddFriendForm({ onSend, appLink }: AddFriendFormProps) {
  const { t } = useLingui();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const canShare = typeof navigator !== "undefined" && "share" in navigator;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Pressing Enter in the field submits too, so a second send while one is running is ignored here.
    if (busy) return;
    if (!isPlausibleEmail(email)) {
      setError(t`Type the full address of their Google account.`);
      return;
    }
    setBusy(true);
    const problem = await onSend(email);
    setBusy(false);
    setError(problem ?? undefined);
    if (!problem) setSentTo(email.trim().toLowerCase());
  }

  if (sentTo) {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-md text-secondary">
          <Trans>
            Request made. Nothing is emailed, so {sentTo} sees it when they next sign in. You can
            tell them to look.
          </Trans>
        </p>
        <Button
          size="lg"
          iconLeading={<Icon name="check" />}
          onPress={() => void navigator.clipboard.writeText(appLink).then(() => setCopied(true))}
        >
          {copied ? <Trans>Copied</Trans> : <Trans>Copy the app address</Trans>}
        </Button>
        {canShare && (
          <Button
            size="lg"
            color="secondary"
            onPress={() => void navigator.share({ title: t`Happy House`, url: appLink })}
          >
            <Trans>Share it…</Trans>
          </Button>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <TextField
        label={t`Their Google email address`}
        type="email"
        hint={t`They will see your name, your avatar and your address, and can accept, decline or block.`}
        value={email}
        onChange={setEmail}
        autoComplete="off"
        error={error}
      />
      <Button type="submit" size="lg" isLoading={busy}>
        <Trans>Send a request</Trans>
      </Button>
    </form>
  );
}
