import { Trans, useLingui } from "@lingui/react/macro";
import { BottomSheet } from "@period/components/base/bottom-sheet/bottom-sheet";
import { Button } from "@period/components/base/buttons/button";
import { Icon } from "@period/ui/components/icon";
import { Surface } from "@period/ui/components/surface";
import { useState } from "react";

import { ScreenIntro } from "../../../components/screen-intro.tsx";
import { useAuth } from "../../../hooks/use-auth.ts";
import { useProfile } from "../../../hooks/use-profile.ts";
import { useClockStore } from "../../../stores/clock-store.ts";
import { usePrefsStore } from "../../../stores/prefs-store.ts";
import { useSessionStore } from "../../../stores/session-store.ts";
import { readAppFirebaseConfig } from "../../../utils/app-firebase-config.ts";
import { firstWeekday } from "../../../utils/first-weekday.ts";
import { useFriends } from "../hooks/use-friends.ts";
import { useShares } from "../hooks/use-shares.ts";
import { useSupportSignal } from "../hooks/use-support-signal.ts";
import { inviteLink } from "../utils/invite-link.ts";
import { hasSharedCalendar, sharedWindows } from "../utils/shared-calendar.ts";
import { avatarFromIdentity, nameFromIdentity, viewLines } from "../utils/view-lines.ts";
import { AddFriendForm } from "./add-friend-form.tsx";
import { FriendRequestsCard } from "./friend-requests-card.tsx";
import { FriendsCard } from "./friends-card.tsx";
import { InviteForm, type InviteInput } from "./invite-form.tsx";
import { InviteLinkCard } from "./invite-link-card.tsx";
import { PeopleSkeleton } from "./people-skeletons.tsx";
import { ShareCard } from "./share-card.tsx";
import { SharedCalendar } from "./shared-calendar.tsx";
import { SharedWithMeCard } from "./shared-with-me-card.tsx";
import { SupportSignalCard } from "./support-signal-card.tsx";

/** What went wrong, as a sentence that says what she can do. */
function friendProblemText(
  reason: string,
  words: {
    email: string;
    own: string;
    many: string;
    pending: string;
    asked: string;
    refused: string;
    offline: string;
  },
) {
  switch (reason) {
    case "bad-email":
      return words.email;
    case "own-email":
      return words.own;
    case "too-many-friends":
      return words.many;
    case "too-many-pending":
      return words.pending;
    case "already-asked":
      return words.asked;
    case "refused":
      return words.refused;
    default:
      return words.offline;
  }
}

function problemText(
  reason: string,
  words: {
    email: string;
    many: string;
    signIn: string;
    need: string;
    refused: string;
    offline: string;
    other: string;
  },
) {
  switch (reason) {
    case "bad-email":
      return words.email;
    case "too-many-shares":
      return words.many;
    case "needs-recent-sign-in":
      return words.signIn;
    case "missing-dependency":
      return words.need;
    case "refused":
      return words.refused;
    case "offline":
      return words.offline;
    default:
      return words.other;
  }
}

/**
 * People: the partners and guardians she shares with, what each can see (switches she can turn off at any time), the
 * people who share with her, and friends. Sharing needs an account, because the invite is tied to a Google address.
 * Everything she shares is a small set of dates and words, and the screen says in plain sentences what each switch lets
 * the other person see.
 */
export function PeopleScreen() {
  const { t, i18n } = useLingui();
  const today = useClockStore((s) => s.today);
  const status = useSessionStore((s) => s.status);
  const auth = useAuth();
  const { profile } = useProfile();
  const shares = useShares();
  const support = useSupportSignal();
  const friends = useFriends();
  const seeMood = usePrefsStore((s) => s.friendsSeeMood);
  const appearOffline = usePrefsStore((s) => s.appearOffline);
  const weekStart = usePrefsStore((s) => s.weekStart);
  const setPrefs = usePrefsStore((s) => s.set);
  const [inviting, setInviting] = useState(false);
  const [addingFriend, setAddingFriend] = useState(false);
  // The person whose calendar is open, by the id of the share.
  const [viewing, setViewing] = useState<string | null>(null);
  const watched = (shares.withMe.data ?? []).find((s) => s.share.id === viewing) ?? null;
  const watchedName = nameFromIdentity(watched?.views.identity) ?? t`Someone`;
  const [created, setCreated] = useState<{ link: string; email: string } | null>(null);
  // Who is online is judged at the time the friends were read.
  const [openedAt] = useState(() => Date.now());
  const nowMs = friends.friends.dataUpdatedAt || openedAt;
  // Sharing her cycle is for someone who tracks one. Someone who does not can still see what others share with her.
  const tracks = profile?.tracksCycle === true;
  const mine = shares.mine.data ?? [];

  const words = {
    email: t`Type the full address of their Google account.`,
    many: t`You can share with up to five people at a time. Stop one to invite another.`,
    signIn: t`Confirm it is you first, then try once more. This is asked for before sharing your fertile days.`,
    need: t`Some of what you ticked needs another switch first.`,
    refused: t`The account refused that. Sign out and in again, then try once more.`,
    offline: t`That did not go through. Check your connection and try again.`,
    other: t`That did not work. Try again.`,
  };

  const friendWords = {
    email: t`Type the full address of their Google account.`,
    own: t`That is your own address.`,
    many: t`You can have up to 20 friends. Remove one to add another.`,
    pending: t`You have 10 requests waiting. Take one back to send another.`,
    asked: t`You already asked this person. They have not answered yet.`,
    refused: t`The account refused that. Sign out and in again, then try once more.`,
    offline: t`That did not go through. Check your connection and try again.`,
  };

  async function create(input: InviteInput): Promise<string | null> {
    const result = await shares.create(input);
    if (!result.ok) return problemText(result.reason, words);
    setCreated({
      link: inviteLink(location.origin, import.meta.env.BASE_URL, result.token),
      email: input.email.trim().toLowerCase(),
    });
    return null;
  }

  /** Answers a request to her. Each answer is a call that may take a moment, so the card can show it running. */
  const answer = (id: string, how: "accepted" | "declined" | "blocked") => {
    const request = friends.incoming.data?.find((r) => r.id === id);
    return request ? friends.answer(request, how) : undefined;
  };
  const cancelRequest = (id: string) => {
    const request = friends.outgoing.data?.find((r) => r.id === id);
    return request ? friends.cancel(request) : undefined;
  };

  // The requests and the friends arrive together, so the card does not grow above the friends once it is drawn.
  const friendsLoading =
    friends.friends.isPending || friends.incoming.isPending || friends.outgoing.isPending;

  const signedIn = status === "signed-in";
  // Signed in with an account set up, but the sharing code is still being loaded: show the shape of the screen, not the
  // text for someone who is signed out.
  const starting = signedIn && readAppFirebaseConfig() !== null && !shares.available;

  return (
    <>
      <ScreenIntro title={<Trans>People</Trans>}>
        <Trans>The people you share with, and the friends you choose.</Trans>
      </ScreenIntro>

      {starting ? (
        <PeopleSkeleton part="shares" />
      ) : !signedIn || !shares.available ? (
        <Surface aria-label={t`Sharing`} className="flex flex-col gap-2">
          <p className="font-display text-display-sm text-primary">
            <Trans>Sharing needs an account</Trans>
          </p>
          <p className="text-md text-tertiary">
            {tracks ? (
              <Trans>
                Sign in from Settings to share with a partner or a parent, or to add friends. You
                choose what each person sees, and you can stop at any time.
              </Trans>
            ) : (
              <Trans>
                Sign in from Settings to add friends, or to see what someone shares with you. You
                choose who can see anything, and you can stop at any time.
              </Trans>
            )}
          </p>
        </Surface>
      ) : (
        <>
          {shares.mine.isPending && tracks && <PeopleSkeleton part="shares" />}
          {!shares.mine.isPending && (tracks || mine.length > 0) && (
            <section aria-label={t`People you share with`} className="flex flex-col gap-3">
              {mine.map(({ share, scopes }) => (
                <ShareCard
                  key={share.id}
                  name={share.label || share.inviteeEmail}
                  status={share.status}
                  scopes={scopes}
                  onScopes={async (next) => {
                    const result = await shares.setScopes(share, next);
                    return result && !result.ok ? problemText(result.reason, words) : null;
                  }}
                  signedInRecently={auth.signedInRecently}
                  onConfirm={auth.confirmIt}
                  onPause={() => shares.setStatus(share, "pause")}
                  onResume={() => shares.setStatus(share, "resume")}
                  onStop={() =>
                    shares.setStatus(share, share.status === "pending" ? "cancel" : "stop")
                  }
                />
              ))}
              {tracks && mine.length === 0 && (
                <p className="text-md text-tertiary">
                  <Trans>You are not sharing with anyone yet.</Trans>
                </p>
              )}
              {tracks && (
                <Button
                  size="lg"
                  color="secondary"
                  iconLeading={<Icon name="plus" />}
                  onPress={() => {
                    setCreated(null);
                    setInviting(true);
                  }}
                >
                  <Trans>Invite someone</Trans>
                </Button>
              )}
            </section>
          )}

          {!tracks && mine.length === 0 && (
            <p className="text-md text-tertiary">
              <Trans>
                Sharing your cycle is for people who track one. You can still see what others share
                with you, and add friends.
              </Trans>
            </p>
          )}

          {tracks && support.count > 0 && (
            <SupportSignalCard
              count={support.count}
              sent={support.sent}
              onSend={support.send}
              onWithdraw={support.withdraw}
            />
          )}

          {shares.withMe.isPending && <PeopleSkeleton part="shared-with-me" />}
          {(shares.withMe.data ?? []).length > 0 && (
            <section aria-label={t`People sharing with you`} className="flex flex-col gap-3">
              {(shares.withMe.data ?? []).map(({ share, views }) => (
                <SharedWithMeCard
                  key={share.id}
                  name={nameFromIdentity(views.identity) ?? t`Someone`}
                  avatar={avatarFromIdentity(views.identity)}
                  lines={viewLines(views, i18n.locale, today)}
                  onOpenCalendar={
                    hasSharedCalendar(sharedWindows(views)) ? () => setViewing(share.id) : undefined
                  }
                  onLeave={() => shares.leave(share)}
                />
              ))}
            </section>
          )}
        </>
      )}

      {signedIn && friends.available && friendsLoading && <PeopleSkeleton part="friends" />}
      {signedIn && friends.available && !friendsLoading && (
        <>
          {((friends.incoming.data ?? []).length > 0 ||
            (friends.outgoing.data ?? []).length > 0) && (
            <FriendRequestsCard
              incoming={(friends.incoming.data ?? []).map((r) => ({
                id: r.id,
                name: nameFromIdentity(r.fromCard) ?? t`Someone`,
                avatar: avatarFromIdentity(r.fromCard),
                email: r.fromEmail,
              }))}
              outgoing={(friends.outgoing.data ?? []).map((r) => ({ id: r.id, email: r.toEmail }))}
              onAccept={(id) => answer(id, "accepted")}
              onDecline={(id) => answer(id, "declined")}
              onBlock={(id) => answer(id, "blocked")}
              onCancel={(id) => cancelRequest(id)}
            />
          )}
          <FriendsCard
            friends={friends.friends.data?.friends ?? []}
            waiting={friends.friends.data?.waiting ?? 0}
            nowMs={nowMs}
            onAdd={() => setAddingFriend(true)}
            onRemove={(id) => friends.remove(id)}
            seeMood={seeMood}
            onSeeMood={(on) => setPrefs({ friendsSeeMood: on })}
            appearOffline={appearOffline}
            onAppearOffline={(on) => setPrefs({ appearOffline: on })}
          />
        </>
      )}

      <BottomSheet
        isOpen={addingFriend}
        onOpenChange={setAddingFriend}
        title={t`Add a friend`}
        closeLabel={t`Close`}
      >
        <AddFriendForm
          appLink={`${location.origin}${import.meta.env.BASE_URL}`}
          onSend={async (email) => {
            const problem = await friends.send(email);
            return problem ? friendProblemText(problem, friendWords) : null;
          }}
        />
      </BottomSheet>

      <BottomSheet
        isOpen={watched !== null}
        onOpenChange={(open) => {
          if (!open) setViewing(null);
        }}
        title={t`${watchedName}'s calendar`}
        closeLabel={t`Close`}
      >
        {watched && (
          <SharedCalendar
            views={watched.views}
            today={today}
            firstDay={weekStart ?? firstWeekday(i18n.locale)}
          />
        )}
      </BottomSheet>

      <BottomSheet
        isOpen={inviting}
        onOpenChange={setInviting}
        title={t`Invite someone`}
        closeLabel={t`Close`}
      >
        {created ? (
          <InviteLinkCard link={created.link} email={created.email} />
        ) : (
          <InviteForm
            onCreate={create}
            signedInRecently={auth.signedInRecently}
            onConfirm={auth.confirmIt}
          />
        )}
      </BottomSheet>
    </>
  );
}
