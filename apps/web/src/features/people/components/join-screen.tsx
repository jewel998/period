import { Trans, useLingui } from "@lingui/react/macro";
import { AsyncButton } from "@period/components/base/buttons/async-button";
import { Button } from "@period/components/base/buttons/button";
import { Skeleton } from "@period/ui/components/skeleton";
import { Surface } from "@period/ui/components/surface";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { ScreenIntro } from "../../../components/screen-intro.tsx";
import { SignInProblem } from "../../../components/sign-in-problem.tsx";
import { useAuth } from "../../../hooks/use-auth.ts";
import { SCOPE_NAMES } from "../constants/scope-names.ts";
import { useBefriend } from "../hooks/use-friends.ts";
import { useShareService } from "../hooks/use-share-service.ts";
import { tokenFromHash } from "../utils/invite-link.ts";

/**
 * Where an invite link lands. The secret in the link is read once from the part after the `#`, and then taken out of the
 * address bar. She signs in with the Google account the invite was made for, sees what is on offer and who it is from,
 * and accepts or leaves. Nothing is shared with her until she accepts.
 */
export function JoinScreen() {
  const { t, i18n } = useLingui();
  const navigate = useNavigate();
  const auth = useAuth();
  const service = useShareService();
  const befriend = useBefriend();
  const [token] = useState(() => tokenFromHash(window.location.hash));
  const [answer, setAnswer] = useState<"working" | "failed" | null>(null);

  useEffect(() => {
    // The secret stays out of the address bar, the history and anything she copies from it.
    if (window.location.hash) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }, []);

  const invite = useQuery({
    queryKey: ["invite", token],
    enabled: service !== null && token !== null,
    retry: false,
    queryFn: async () => (token && service ? service.lookUpInvite(token) : null),
  });

  const problems: Record<string, string> = {
    "invite-not-found": t`This invite could not be found. Ask for a new one.`,
    "invite-not-for-you": t`This invite is for a different Google account, or it no longer exists. Sign in with the address it was made for.`,
    "invite-used": t`This invite has already been used.`,
    "invite-expired": t`This invite has run out. Ask for a new one.`,
    offline: t`That did not go through. Check your connection and try again.`,
  };

  async function accept() {
    if (!token || !service) return;
    setAnswer("working");
    const result = await service.accept(token);
    if (result.ok) {
      // Whoever shares with her is also her friend, with no request. The other side adds her when they next open the app.
      void befriend(result.ownerUid);
      await navigate({ to: "/people" });
    } else setAnswer("failed");
  }

  const looked = invite.data;
  return (
    <>
      <ScreenIntro title={<Trans>An invite</Trans>}>
        <Trans>Someone would like to share part of their cycle with you.</Trans>
      </ScreenIntro>
      <Surface aria-label={t`Invite`} className="flex flex-col gap-3">
        {token === null ? (
          <p className="text-md text-tertiary">
            <Trans>This link is not an invite. Ask for a new one.</Trans>
          </p>
        ) : auth.status !== "signed-in" ? (
          <>
            <p className="text-md text-secondary">
              <Trans>
                You need a Google account to accept. Sign in with the address this invite was sent
                to. Nothing is shared with you until you accept.
              </Trans>
            </p>
            <AsyncButton size="lg" onPress={() => auth.signIn()}>
              <Trans>Sign in with Google</Trans>
            </AsyncButton>
            <SignInProblem failure={auth.failure} />
          </>
        ) : !looked ? (
          <div aria-busy="true" className="flex flex-col gap-3">
            <p className="sr-only">
              <Trans>Looking at your invite…</Trans>
            </p>
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-11 w-full" />
          </div>
        ) : !looked.ok ? (
          <>
            <p role="alert" className="text-md text-error-primary">
              {problems[looked.reason] ?? t`That did not work. Try again.`}
            </p>
            {looked.reason === "invite-not-for-you" && (
              <AsyncButton size="lg" color="secondary" onPress={() => auth.signOut()}>
                <Trans>Use another Google account</Trans>
              </AsyncButton>
            )}
          </>
        ) : (
          <>
            <p className="text-md text-secondary">
              <Trans>If you accept, you will be able to see:</Trans>
            </p>
            <ul className="flex list-disc flex-col gap-1 pl-5 text-md text-primary">
              <li>
                <Trans>their name and avatar</Trans>
              </li>
              {looked.scopes.map((scope) => (
                <li key={scope}>{i18n._(SCOPE_NAMES[scope].name)}</li>
              ))}
            </ul>
            <p className="text-sm text-tertiary">
              <Trans>They can pause or stop this at any time, and so can you.</Trans>
            </p>
            {answer === "failed" && (
              <p role="alert" className="text-sm text-error-primary">
                <Trans>That did not go through. Try again.</Trans>
              </p>
            )}
            <Button size="lg" isLoading={answer === "working"} onPress={() => void accept()}>
              <Trans>Accept</Trans>
            </Button>
            <Button
              size="lg"
              color="secondary"
              isDisabled={answer === "working"}
              onPress={() => void navigate({ to: "/people" })}
            >
              <Trans>Not now</Trans>
            </Button>
          </>
        )}
      </Surface>
    </>
  );
}
