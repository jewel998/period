import { Trans, useLingui } from "@lingui/react/macro";
import { Button } from "@period/components/base/buttons/button";
import type { Avatar as AvatarData } from "@period/core/types/profile";
import { Avatar } from "@period/ui/components/avatar";
import { Surface } from "@period/ui/components/surface";
import { useId } from "react";

import { useBusy } from "../../../hooks/use-busy.ts";

export type IncomingRequest = {
  id: string;
  name: string;
  avatar: AvatarData | null;
  /** The sender's address, so she knows who it really is. */
  email: string;
};

export type OutgoingRequest = { id: string; email: string };

type FriendRequestsCardProps = {
  incoming: readonly IncomingRequest[];
  outgoing: readonly OutgoingRequest[];
  /** Each answer may take a moment. While it runs, its button shows a spinner and the others wait. */
  onAccept: (id: string) => unknown;
  onDecline: (id: string) => unknown;
  onBlock: (id: string) => unknown;
  onCancel: (id: string) => unknown;
};

/**
 * Friend requests. A request to her shows who sent it, with their address, and she can accept, decline or block. A block
 * stays. A request she sent stays until it is answered, and she can take it back. Nobody is told by email: the request is
 * found when the other person next signs in.
 */
export function FriendRequestsCard({
  incoming,
  outgoing,
  onAccept,
  onDecline,
  onBlock,
  onCancel,
}: FriendRequestsCardProps) {
  const { t } = useLingui();
  const headingId = useId();
  const { busy, run } = useBusy();
  const state = (key: string) => ({
    isLoading: busy === key,
    isDisabled: busy !== null && busy !== key,
  });
  return (
    <Surface aria-labelledby={headingId} className="flex flex-col gap-3">
      <h3 id={headingId} className="font-display text-display-xs text-primary">
        <Trans>Friend requests</Trans>
      </h3>
      {incoming.map((request) => (
        <div key={request.id} className="flex flex-col gap-2">
          <div className="flex items-center gap-3">
            {request.avatar && <Avatar avatar={request.avatar} mood={null} size={40} />}
            <div className="min-w-0">
              <p className="truncate text-md font-medium text-primary">{request.name}</p>
              <p className="truncate text-sm text-tertiary">{request.email}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              size="md"
              aria-label={t`Accept ${request.name}`}
              onPress={() => void run(`accept:${request.id}`, () => onAccept(request.id))}
              {...state(`accept:${request.id}`)}
            >
              <Trans>Accept</Trans>
            </Button>
            <Button
              size="md"
              color="secondary"
              aria-label={t`Decline ${request.name}`}
              onPress={() => void run(`decline:${request.id}`, () => onDecline(request.id))}
              {...state(`decline:${request.id}`)}
            >
              <Trans>Decline</Trans>
            </Button>
            <Button
              size="md"
              color="secondary-destructive"
              aria-label={t`Block ${request.name}`}
              onPress={() => void run(`block:${request.id}`, () => onBlock(request.id))}
              {...state(`block:${request.id}`)}
            >
              <Trans>Block</Trans>
            </Button>
          </div>
        </div>
      ))}
      {outgoing.map((request) => (
        <div key={request.id} className="flex items-center justify-between gap-2">
          <p className="min-w-0 truncate text-md text-secondary">
            <Trans>Waiting for {request.email}</Trans>
          </p>
          <Button
            size="md"
            color="secondary"
            aria-label={t`Take back the request to ${request.email}`}
            onPress={() => void run(`cancel:${request.id}`, () => onCancel(request.id))}
            {...state(`cancel:${request.id}`)}
          >
            <Trans>Take back</Trans>
          </Button>
        </div>
      ))}
    </Surface>
  );
}
