import { Trans, useLingui } from "@lingui/react/macro";
import { AsyncButton } from "@period/components/base/buttons/async-button";
import { Button } from "@period/components/base/buttons/button";
import type { Avatar as AvatarData } from "@period/core/types/profile";
import { Avatar } from "@period/ui/components/avatar";
import { Icon } from "@period/ui/components/icon";
import { Surface } from "@period/ui/components/surface";
import { useId } from "react";

type SharedWithMeCardProps = {
  name: string;
  avatar: AvatarData | null;
  /** Each line says one thing she was allowed to see, in words. */
  lines: readonly string[];
  /** Opens their calendar. Left out when they have shared no dates to draw on one. */
  onOpenCalendar?: () => void;
  /** Stopping may take a moment, and the button shows a spinner meanwhile. */
  onLeave: () => unknown;
};

/** Someone else's name and avatar, what they chose to show, and a way to stop being shown it. */
export function SharedWithMeCard({
  name,
  avatar,
  lines,
  onOpenCalendar,
  onLeave,
}: SharedWithMeCardProps) {
  const { t } = useLingui();
  const headingId = useId();
  return (
    <Surface aria-labelledby={headingId} className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        {avatar && <Avatar avatar={avatar} mood={null} size={48} />}
        <h3 id={headingId} className="font-display text-display-xs text-primary">
          {name}
        </h3>
      </div>
      {lines.length > 0 ? (
        <ul className="flex flex-col gap-1 text-md text-secondary">
          {lines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      ) : (
        <p className="text-md text-tertiary">
          <Trans>Nothing to show right now.</Trans>
        </p>
      )}
      {onOpenCalendar && (
        <Button
          size="md"
          color="secondary"
          iconLeading={<Icon name="calendar" />}
          aria-label={t`See their calendar for ${name}`}
          onPress={onOpenCalendar}
        >
          <Trans>See their calendar</Trans>
        </Button>
      )}
      <AsyncButton
        size="md"
        color="secondary"
        aria-label={t`Stop seeing ${name}'s cycle`}
        onPress={onLeave}
      >
        <Trans>Stop seeing</Trans>
      </AsyncButton>
    </Surface>
  );
}
