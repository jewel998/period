import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";

import { UpdateNotice } from "../components/update-notice.tsx";
import { AgeBlocked } from "../features/onboarding/components/age-blocked.tsx";
import { AgeGate } from "../features/onboarding/components/age-gate.tsx";
import { OnboardingFlow } from "../features/onboarding/components/onboarding-flow.tsx";
import { Restoring } from "../features/onboarding/components/restoring.tsx";
import { useAgeGate } from "../features/onboarding/hooks/use-age-gate.ts";
import { usePresenceHeartbeat } from "../features/people/hooks/use-presence-heartbeat.ts";
import { usePublishViews } from "../features/people/hooks/use-publish-views.ts";
import { useShareFriends } from "../features/people/hooks/use-share-friends.ts";
import { CycleSetup } from "../features/setup/components/cycle-setup.tsx";
import { useAuth, useRegisterAuth } from "../hooks/use-auth.ts";
import { retryOwnerSync, useRegisterOwnerSync } from "../hooks/use-owner-sync.ts";
import { useProfile } from "../hooks/use-profile.ts";
import { useRegisterPwa } from "../hooks/use-register-pwa.ts";
import { useClockStore } from "../stores/clock-store.ts";
import { useCycleStore } from "../stores/cycle-store.ts";
import { useSyncStore } from "../stores/sync-store.ts";
import { createAppRouter } from "./router.ts";

function Centered({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-4 p-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]">
      {children}
    </main>
  );
}

/** Keeps what the people she shares with may see up to date. It draws nothing. */
function PublishViews() {
  usePublishViews();
  return null;
}

/** Tells her friends she is here, and keeps her card up to date. It draws nothing. */
function PresenceHeartbeat() {
  usePresenceHeartbeat();
  return null;
}

/** Puts the people who accept her invites on her list of friends. It draws nothing. */
function ShareFriends() {
  useShareFriends();
  return null;
}

/** The app once the age screen is passed: the query client and the router with the five tabs. */
function Routed() {
  const [queryClient] = useState(() => new QueryClient());
  const [router] = useState(() => createAppRouter(queryClient));
  return (
    <QueryClientProvider client={queryClient}>
      <PublishViews />
      <PresenceHeartbeat />
      <ShareFriends />
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}

/** Whichever screen she is on: the age question, restoring, setup, or the app itself. */
function Screens() {
  const { status, pass, block, today } = useAgeGate();
  const { profile, save } = useProfile();
  const civilToday = useClockStore((s) => s.today);
  const cycleProfile = useCycleStore((s) => s.profile);
  const setCycleProfile = useCycleStore((s) => s.setProfile);
  const logDay = useCycleStore((s) => s.logDay);
  const auth = useAuth();
  const syncState = useSyncStore((s) => s.state);
  const [skipRestore, setSkipRestore] = useState(false);

  // Someone with her details on file already answered the age question when she made them, so the screen is not asked
  // again on a new device.
  useEffect(() => {
    if (profile && status === "unknown") pass();
  }, [profile, status, pass]);

  if (status === "blocked") {
    return (
      <Centered>
        <AgeBlocked />
      </Centered>
    );
  }

  // Just signed in on a new device: the account is checked for her details before she is asked anything.
  const checking =
    auth.status === "signed-in" && !profile && (syncState === "idle" || syncState === "restoring");
  // The account could not be used: it could not be reached, or its details could not be read. She is told, and not
  // sent through the setup as if the account were empty.
  const problem =
    auth.status === "signed-in" &&
    !profile &&
    (syncState === "offline" || syncState === "unreadable")
      ? syncState
      : null;
  if (problem && !skipRestore) {
    return (
      <Centered>
        <Restoring problem={problem} onRetry={retryOwnerSync} onSkip={() => setSkipRestore(true)} />
      </Centered>
    );
  }
  if (checking && !skipRestore) {
    return (
      <Centered>
        <Restoring onSkip={() => setSkipRestore(true)} />
      </Centered>
    );
  }

  if (status === "unknown" && !profile) {
    return (
      <Centered>
        <AgeGate
          today={today}
          onPassed={pass}
          onBlocked={block}
          onSignIn={auth.availability === "ready" ? () => void auth.signIn() : undefined}
          signingIn={auth.status === "signing-in"}
          signInFailure={auth.failure}
        />
      </Centered>
    );
  }

  if (!profile) {
    return (
      <Centered>
        <OnboardingFlow today={civilToday} onFinish={save} onTooYoung={block} />
      </Centered>
    );
  }

  if (profile.tracksCycle && !cycleProfile) {
    return (
      <Centered>
        <CycleSetup
          today={civilToday}
          onSave={(cycle, firstStart) => {
            setCycleProfile(cycle);
            // The first day is a start she told us, with no flow, so the length of that period stays unknown.
            if (firstStart) logDay({ date: firstStart, startOverride: "start" });
          }}
        />
      </Centered>
    );
  }

  return <Routed />;
}

export function App() {
  useRegisterPwa();
  useRegisterAuth();
  useRegisterOwnerSync();
  return (
    <>
      <Screens />
      <UpdateNotice />
    </>
  );
}
