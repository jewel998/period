import type { QueryClient } from "@tanstack/react-query";
import { type RouterHistory, createRouter } from "@tanstack/react-router";

import { ScreenSkeleton } from "../components/screen-skeleton.tsx";
import { routeTree } from "./routes.ts";

type RouterOptions = {
  /** For tests and stories, which keep the address in memory instead of the browser. */
  history?: RouterHistory;
  /** Defaults to the app's base path, without its trailing slash (`/period`). */
  basepath?: string;
};

/**
 * The router: real paths under the app's base (browser history, no `#`), the query client in its
 * context, and the next screen preloaded when a tab is pressed or focused.
 */
export function createAppRouter(queryClient: QueryClient, options: RouterOptions = {}) {
  return createRouter({
    routeTree,
    context: { queryClient },
    basepath: options.basepath ?? import.meta.env.BASE_URL.replace(/\/$/, ""),
    defaultPreload: "intent",
    // A screen's code is fetched when it is first opened. Past a short wait the shape of the screen is shown, and once shown
    // it stays long enough not to flash.
    defaultPendingComponent: ScreenSkeleton,
    defaultPendingMs: 150,
    defaultPendingMinMs: 300,
    history: options.history,
  });
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof createAppRouter>;
  }
}
