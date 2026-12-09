import type { QueryClient } from "@tanstack/react-query";
import {
  createRootRouteWithContext,
  createRoute,
  lazyRouteComponent,
} from "@tanstack/react-router";

import { AppShell } from "../components/app-shell.tsx";
import { NotFound } from "../components/not-found.tsx";
import { searchSchema } from "../schemas/search.ts";

export type RouterContext = { queryClient: QueryClient };

const rootRoute = createRootRouteWithContext<RouterContext>()({
  component: AppShell,
  notFoundComponent: NotFound,
});

/** Each screen loads when it is first visited, so the first load carries only the shell. */
const todayRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  validateSearch: searchSchema,
  component: lazyRouteComponent(
    () => import("../features/today/components/today-screen.tsx"),
    "TodayScreen",
  ),
});

const calendarRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/calendar",
  validateSearch: searchSchema,
  component: lazyRouteComponent(
    () => import("../features/calendar/components/calendar-screen.tsx"),
    "CalendarScreen",
  ),
});

const insightsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/insights",
  validateSearch: searchSchema,
  component: lazyRouteComponent(
    () => import("../features/insights/components/insights-screen.tsx"),
    "InsightsScreen",
  ),
});

const peopleRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/people",
  validateSearch: searchSchema,
  component: lazyRouteComponent(
    () => import("../features/people/components/people-screen.tsx"),
    "PeopleScreen",
  ),
});

const settingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/settings",
  validateSearch: searchSchema,
  component: lazyRouteComponent(
    () => import("../features/settings/components/settings-screen.tsx"),
    "SettingsScreen",
  ),
});

/** Where an invite link opens. It is not a tab. */
const joinRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/join",
  component: lazyRouteComponent(
    () => import("../features/people/components/join-screen.tsx"),
    "JoinScreen",
  ),
});

export const routeTree = rootRoute.addChildren([
  todayRoute,
  calendarRoute,
  insightsRoute,
  peopleRoute,
  settingsRoute,
  joinRoute,
]);
