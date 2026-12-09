import { buildSupportSignalView } from "@period/core/utils/sharing/build-views";
import { useState } from "react";

import { useClockStore } from "../../../stores/clock-store.ts";
import { useShareService } from "./use-share-service.ts";
import { useShares } from "./use-shares.ts";

/**
 * The "I could use support" signal. It goes to every active share that has it switched on, as one small view with
 * today's date and no reason. `sent` is true from the tap until she takes it back or the day ends.
 */
export function useSupportSignal() {
  const service = useShareService();
  const { mine } = useShares();
  const today = useClockStore((s) => s.today);
  const [sentOn, setSentOn] = useState<string | null>(null);

  const receivers = (mine.data ?? []).filter(
    ({ share, scopes }) => share.status === "active" && scopes.includes("support-signal"),
  );

  return {
    /** How many people it would reach. */
    count: receivers.length,
    sent: sentOn === today,
    /** Tells each of them. It says whether every one of them was reached. */
    send: async (): Promise<boolean> => {
      if (!service) return false;
      const view = buildSupportSignalView(today, Date.now());
      const results = await Promise.all(
        receivers.map(({ share }) => service.publish(share.id, "support-signal", { ...view })),
      );
      const all = results.every(Boolean);
      if (all) setSentOn(today);
      return all;
    },
    /** Takes it down again for everyone. */
    withdraw: async (): Promise<boolean> => {
      if (!service) return false;
      const results = await Promise.all(
        receivers.map(({ share }) => service.withdraw(share.id, "support-signal")),
      );
      const all = results.every(Boolean);
      if (all) setSentOn(null);
      return all;
    },
  };
}
