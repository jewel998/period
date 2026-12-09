import type { UserProfile } from "@period/core/types/profile";
import { detectPeriodStarts } from "@period/core/utils/cycle/detect-period-starts";
import {
  buildFertilityWindowView,
  buildIdentityView,
  buildPeriodWindowView,
  buildPhaseView,
} from "@period/core/utils/sharing/build-views";
import { avatarToDoc } from "@period/data/utils/owner-documents";
import type { DocData } from "@period/firebase/types/doc-store";
import { useEffect, useRef } from "react";

import { useForecast } from "../../../hooks/use-forecast.ts";
import { useProfile } from "../../../hooks/use-profile.ts";
import { useClockStore } from "../../../stores/clock-store.ts";
import { useCycleStore } from "../../../stores/cycle-store.ts";
import { useShareService } from "./use-share-service.ts";
import { useShares } from "./use-shares.ts";

/** The name and avatar, as the document the identity view is. */
function identityDoc(profile: UserProfile): DocData {
  const { displayName, avatar } = buildIdentityView(profile);
  return { v: 1, displayName, avatar: avatarToDoc(avatar) };
}

/**
 * Keeps what each active share may see up to date. For every share that is active, it writes the name and avatar, and
 * one view for each scope that is on, built from her forecast by the builders in `core`. A view is only written when
 * it differs from the last one written, so a day with no change costs nothing. A scope that is off has no view, and the
 * server's rules refuse any view the share has no grant for.
 */
export function usePublishViews(): void {
  const service = useShareService();
  const { mine } = useShares();
  const { profile } = useProfile();
  const forecast = useForecast();
  const cycle = useCycleStore((s) => s.profile);
  const days = useCycleStore((s) => s.days);
  const today = useClockStore((s) => s.today);
  const zone = useClockStore((s) => s.zone);
  /** What was last written for each share and scope, without its time stamp, so an unchanged view is not written again. */
  const written = useRef(new Map<string, string>());

  useEffect(() => {
    if (!service || !profile || !mine.data) return;
    const now = Date.now();
    const starts = cycle ? detectPeriodStarts(days, cycle, today) : [];
    for (const { share, scopes } of mine.data) {
      if (share.status !== "active") continue;
      const views: [string, DocData | null][] = [["identity", identityDoc(profile)]];
      if (profile.tracksCycle && forecast) {
        for (const scope of scopes) {
          if (scope === "period-window") {
            const view = buildPeriodWindowView(forecast, zone, now);
            views.push([scope, view ? { ...view } : null]);
          } else if (scope === "phase") {
            const view = buildPhaseView(forecast, starts, today, zone, now);
            views.push([scope, view ? { ...view } : null]);
          } else if (scope === "fertility-window") {
            const view = buildFertilityWindowView(forecast, zone, now);
            views.push([scope, view ? { ...view } : null]);
          }
        }
      }
      for (const [scope, view] of views) {
        if (!view) continue;
        const key = `${share.id}/${scope}`;
        const { updatedAt: _stamp, ...content } = view;
        const hash = JSON.stringify(content);
        if (written.current.get(key) === hash) continue;
        written.current.set(key, hash);
        void service.publish(share.id, scope, view).then((ok) => {
          // A write that did not go through is tried again at the next change.
          if (!ok) written.current.delete(key);
        });
      }
    }
  }, [service, profile, mine.data, forecast, cycle, days, today, zone]);
}
