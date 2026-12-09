import { Trans, useLingui } from "@lingui/react/macro";
import { Button } from "@period/components/base/buttons/button";
import { Icon } from "@period/ui/components/icon";
import { useState } from "react";

type InviteLinkCardProps = {
  /** The whole link, with the secret part after the `#`. */
  link: string;
  /** The address she typed, so she can see who it is for. */
  email: string;
};

/**
 * The invite link, to hand over herself: nothing is sent anywhere. It only opens for the Google account with the
 * address she typed, so a link that leaks is no use to anyone else. It can be copied, or shared with the phone's own
 * share sheet where there is one.
 */
export function InviteLinkCard({ link, email }: InviteLinkCardProps) {
  const { t } = useLingui();
  const [copied, setCopied] = useState(false);
  const canShare = typeof navigator !== "undefined" && "share" in navigator;

  return (
    <div className="flex flex-col gap-3">
      <p className="text-md text-secondary">
        <Trans>Your invite is ready. It only opens for {email}, and it is good for 7 days.</Trans>
      </p>
      <p className="text-md text-secondary">
        <Trans>
          They need a Google account. Ask them to open the link and sign in with Google using{" "}
          {email}.
        </Trans>
      </p>
      <output className="block surface-inner bg-secondary p-3 text-sm break-all text-primary">
        {link}
      </output>
      <Button
        size="lg"
        iconLeading={<Icon name="check" />}
        onPress={() => {
          void navigator.clipboard.writeText(link).then(() => setCopied(true));
        }}
      >
        {copied ? <Trans>Copied</Trans> : <Trans>Copy the link</Trans>}
      </Button>
      {canShare && (
        <Button
          size="lg"
          color="secondary"
          onPress={() =>
            void navigator.share({
              title: t`An invite`,
              text: t`Open this link and sign in with Google using ${email} to accept.`,
              url: link,
            })
          }
        >
          <Trans>Share it…</Trans>
        </Button>
      )}
    </div>
  );
}
