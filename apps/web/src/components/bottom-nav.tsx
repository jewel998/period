import { useLingui } from "@lingui/react/macro";
import { cx } from "@period/components/utils/cx";
import { Icon } from "@period/ui/components/icon";
import type { IconName } from "@period/ui/constants/icon-paths";
import { Link } from "@tanstack/react-router";

import { useProfile } from "../hooks/use-profile.ts";

type Tab = { to: "/" | "/calendar" | "/insights" | "/people" | "/settings"; icon: IconName };

const TABS: readonly Tab[] = [
  { to: "/", icon: "today" },
  { to: "/calendar", icon: "calendar" },
  { to: "/insights", icon: "insights" },
  { to: "/people", icon: "people" },
  { to: "/settings", icon: "settings" },
];

const CYCLE_ONLY: ReadonlySet<Tab["to"]> = new Set(["/calendar", "/insights"]);

/**
 * The five tabs, or three for someone who does not track a cycle. Each is a link, so the browser's own back button, deep links and "open in a new tab"
 * all work. The current one is marked with a bar and bold text as well as colour, and the router sets
 * `aria-current="page"` on it.
 */
export function BottomNav() {
  const { t } = useLingui();
  const { profile } = useProfile();
  // Someone who does not track a cycle has no calendar or insights, so she gets three tabs.
  const tabs =
    profile?.tracksCycle === false ? TABS.filter((tab) => !CYCLE_ONLY.has(tab.to)) : TABS;
  const labels: Record<Tab["to"], string> = {
    "/": t`Today`,
    "/calendar": t`Calendar`,
    "/insights": t`Insights`,
    "/people": t`People`,
    "/settings": t`Settings`,
  };
  return (
    <nav
      aria-label={t`Main`}
      className="sticky bottom-0 border-t border-secondary bg-primary pb-[env(safe-area-inset-bottom)]"
    >
      <ul
        className={cx("mx-auto grid max-w-md", tabs.length === 5 ? "grid-cols-5" : "grid-cols-3")}
      >
        {tabs.map(({ to, icon }) => (
          <li key={to}>
            <Link
              to={to}
              activeOptions={{ exact: to === "/" }}
              className={cx(
                "flex min-h-14 flex-col items-center justify-center gap-0.5 border-t-2 border-transparent text-xs text-tertiary outline-brand focus-visible:outline-2 focus-visible:-outline-offset-2",
                "data-[status=active]:border-brand data-[status=active]:font-semibold data-[status=active]:text-brand-primary",
              )}
            >
              <Icon name={icon} />
              <span>{labels[to]}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
