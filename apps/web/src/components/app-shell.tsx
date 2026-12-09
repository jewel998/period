import { Trans } from "@lingui/react/macro";
import { Outlet } from "@tanstack/react-router";

import { useApplyPrefs } from "../hooks/use-apply-prefs.ts";
import { useClockSync } from "../hooks/use-clock-sync.ts";
import { useRouteFocus } from "../hooks/use-route-focus.ts";
import { BottomNav } from "./bottom-nav.tsx";
import { UpdateNotice } from "./update-notice.tsx";

/**
 * The frame round every screen: a skip link, the screen itself, a polite announcement of where
 * navigation went, and the tab bar. It also keeps the clock and the saved look up to date.
 */
export function AppShell() {
  useClockSync();
  useApplyPrefs();
  const announcement = useRouteFocus();
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-primary px-4 py-3 text-md text-primary ring-2 ring-brand focus:not-sr-only focus:absolute focus:top-2 focus:left-2"
      >
        <Trans>Skip to the content</Trans>
      </a>
      <main
        id="main"
        className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4 p-4 pt-[max(1rem,env(safe-area-inset-top))]"
      >
        <Outlet />
      </main>
      <output aria-live="polite" className="sr-only">
        {announcement}
      </output>
      <UpdateNotice />
      <BottomNav />
    </div>
  );
}
