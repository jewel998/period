import { lazyRouteComponent } from "@tanstack/react-router";

import { HomeFriends } from "./home-friends.tsx";

const LazyToday = lazyRouteComponent(
  () => import("../features/today/components/today-screen.tsx"),
  "TodayScreen",
);

/** The Today screen with her friends under the mood picker. The screen loads when it is first visited. */
export function TodayRoute() {
  return <LazyToday friends={<HomeFriends />} />;
}
