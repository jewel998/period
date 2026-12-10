import { lazyRouteComponent } from "@tanstack/react-router";

import { HomeFriends } from "./home-friends.tsx";

const LazyToday = lazyRouteComponent(
  () => import("../features/today/components/today-screen.tsx"),
  "TodayScreen",
);

function TodayRouteView() {
  return <LazyToday friends={<HomeFriends />} />;
}

/**
 * The Today screen with her friends under the mood picker. The screen loads when it is first visited. The router loads a
 * route's code before it draws the route, by calling `preload` on its component, so the screen's own `preload` is passed
 * on. Without it the screen would only start loading once drawn, and the page would show its waiting shape first.
 */
export const TodayRoute = Object.assign(TodayRouteView, {
  preload: () => LazyToday.preload?.(),
});
