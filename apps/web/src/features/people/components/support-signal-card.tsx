import { Trans, useLingui } from "@lingui/react/macro";
import { AsyncButton } from "@period/components/base/buttons/async-button";
import { Icon } from "@period/ui/components/icon";
import { Surface } from "@period/ui/components/surface";
import { useId, useState } from "react";

type SupportSignalCardProps = {
  /** How many people the signal would reach. */
  count: number;
  /** The signal has been sent today. */
  sent: boolean;
  /** Says whether every person was reached. */
  onSend: () => Promise<boolean>;
  onWithdraw: () => Promise<boolean>;
};

/**
 * One tap tells the people who have this switched on that she could use some support today. No reason goes with it,
 * and it can be taken back. Nothing is pushed to their phones: they see it when they next open the app.
 */
export function SupportSignalCard({ count, sent, onSend, onWithdraw }: SupportSignalCardProps) {
  const { t } = useLingui();
  const headingId = useId();
  const [problem, setProblem] = useState("");

  async function run(action: () => Promise<boolean>) {
    const ok = await action();
    setProblem(ok ? "" : t`That did not go through. Check your connection and try again.`);
  }

  return (
    <Surface aria-labelledby={headingId} className="flex flex-col gap-3">
      <h3 id={headingId} className="font-display text-display-xs text-primary">
        <Trans>Ask for support</Trans>
      </h3>
      <p className="text-md text-secondary">
        {sent ? (
          <Trans>Sent. They will see it today when they open the app.</Trans>
        ) : (
          <Trans>
            Tell the people who have this on that you could use some support today. They are not
            told why.
          </Trans>
        )}
      </p>
      {problem && (
        <p role="alert" className="text-sm text-error-primary">
          {problem}
        </p>
      )}
      {sent ? (
        <AsyncButton size="md" color="secondary" onPress={() => run(onWithdraw)}>
          <Trans>Take it back</Trans>
        </AsyncButton>
      ) : (
        <AsyncButton size="lg" iconLeading={<Icon name="heart" />} onPress={() => run(onSend)}>
          {count === 1 ? <Trans>Tell 1 person</Trans> : <Trans>Tell {count} people</Trans>}
        </AsyncButton>
      )}
    </Surface>
  );
}
