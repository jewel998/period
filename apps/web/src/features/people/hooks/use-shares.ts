import type { Role, Scope } from "@period/core/types/access";
import type { ShareRecord } from "@period/data/services/share-service";
import type { DocData } from "@period/firebase/types/doc-store";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { useSessionStore } from "../../../stores/session-store.ts";
import { useShareService } from "./use-share-service.ts";

export interface MyShare {
  share: ShareRecord;
  scopes: Scope[];
}

export interface SharedWithMe {
  share: ShareRecord;
  views: Record<string, DocData>;
}

/** Her shares, the shares made with her, and what she can do about each. Every change reloads both lists. */
export function useShares() {
  const service = useShareService();
  const uid = useSessionStore((s) => s.user?.uid ?? null);
  const queryClient = useQueryClient();
  const reload = () => queryClient.invalidateQueries({ queryKey: ["shares", uid] });

  const mine = useQuery({
    queryKey: ["shares", uid, "mine"],
    enabled: service !== null,
    queryFn: async (): Promise<MyShare[]> => {
      if (!service) return [];
      const shares = await service.listMine();
      return Promise.all(
        shares
          .filter((s) => s.status !== "revoked" && s.status !== "left")
          .map(async (share) => ({ share, scopes: await service.grantedScopes(share.id) })),
      );
    },
  });

  const withMe = useQuery({
    queryKey: ["shares", uid, "with-me"],
    enabled: service !== null,
    // Each person she watches costs several billed reads, so a screen she just left is not read again for a few minutes.
    staleTime: 5 * 60 * 1000,
    queryFn: async (): Promise<SharedWithMe[]> => {
      if (!service) return [];
      const shares = await service.listWithMe();
      return Promise.all(
        shares
          .filter((s) => s.status === "active")
          .map(async (share) => {
            const read = await service.readShared(share.id);
            return { share, views: read.ok ? read.views : {} };
          }),
      );
    },
  });

  return {
    available: service !== null,
    mine,
    withMe,
    create: async (input: { email: string; role: Role; scopes: Scope[]; label: string }) => {
      const result = await service?.create(input);
      await reload();
      return result ?? ({ ok: false, reason: "offline" } as const);
    },
    setScopes: async (share: ShareRecord, scopes: Scope[]) => {
      const result = await service?.setScopes(share, scopes);
      await reload();
      return result;
    },
    setStatus: async (share: ShareRecord, action: "pause" | "resume" | "stop" | "cancel") => {
      const result = await service?.setStatus(share, action);
      await reload();
      return result;
    },
    leave: async (share: ShareRecord) => {
      const result = await service?.leave(share);
      await reload();
      return result;
    },
  };
}
