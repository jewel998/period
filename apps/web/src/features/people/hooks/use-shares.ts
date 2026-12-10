import type { Role, Scope } from "@period/core/types/access";
import { normalizeEmail } from "@period/core/utils/profile/email";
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

/** Her shares, the shares made with her, and what she can do about each. A change shows at once and is confirmed by reading the list again in the background. */
export function useShares() {
  const service = useShareService();
  const uid = useSessionStore((s) => s.user?.uid ?? null);
  const queryClient = useQueryClient();
  const mineKey = ["shares", uid, "mine"];
  const withMeKey = ["shares", uid, "with-me"];
  // A change is shown at once from what the service answered, and the list is read again in the background to
  // confirm it. Waiting for that read would hold every button for several more round trips.
  const changeMine = (change: (list: MyShare[]) => MyShare[]) => {
    queryClient.setQueryData<MyShare[]>(mineKey, (list) => (list ? change(list) : list));
    void queryClient.invalidateQueries({ queryKey: mineKey });
  };

  const mine = useQuery({
    queryKey: mineKey,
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
    queryKey: withMeKey,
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
      const open = mine.data?.filter(
        ({ share }) =>
          share.status === "pending" || share.status === "active" || share.status === "paused",
      ).length;
      const result = await service?.create(input, open);
      if (!result) return { ok: false, reason: "offline" } as const;
      if (result.ok && uid) {
        const share: ShareRecord = {
          id: result.shareId,
          ownerUid: uid,
          viewerUid: null,
          role: input.role,
          status: "pending",
          inviteeEmail: normalizeEmail(input.email),
          label: input.label.trim().slice(0, 40),
        };
        changeMine((list) => [...list, { share, scopes: input.scopes }]);
      }
      return result;
    },
    setScopes: async (share: ShareRecord, scopes: Scope[]) => {
      const shown = mine.data?.find((m) => m.share.id === share.id)?.scopes;
      const result = await service?.setScopes(share, scopes, shown);
      if (result?.ok) {
        changeMine((list) =>
          list.map((m) => (m.share.id === share.id ? { ...m, scopes: result.scopes } : m)),
        );
      }
      return result;
    },
    setStatus: async (share: ShareRecord, action: "pause" | "resume" | "stop" | "cancel") => {
      const result = await service?.setStatus(share, action);
      if (result?.ok) {
        changeMine((list) =>
          result.status === "revoked" || result.status === "left"
            ? list.filter((m) => m.share.id !== share.id)
            : list.map((m) =>
                m.share.id === share.id
                  ? { ...m, share: { ...m.share, status: result.status } }
                  : m,
              ),
        );
      }
      return result;
    },
    leave: async (share: ShareRecord) => {
      const result = await service?.leave(share);
      if (result?.ok) {
        queryClient.setQueryData<SharedWithMe[]>(withMeKey, (list) =>
          list?.filter((m) => m.share.id !== share.id),
        );
        void queryClient.invalidateQueries({ queryKey: withMeKey });
      }
      return result;
    },
  };
}
