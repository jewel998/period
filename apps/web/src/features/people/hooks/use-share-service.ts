import type { ShareServicePorts } from "@period/data/services/share-service";
import { useQuery } from "@tanstack/react-query";

import { useSessionStore } from "../../../stores/session-store.ts";
import { readAppFirebaseConfig } from "../../../utils/app-firebase-config.ts";
import { randomId } from "../../../utils/random-id.ts";

type ShareService = ReturnType<
  typeof import("@period/data/services/share-service").createShareService
>;

/**
 * The share service for the signed-in person, made when it is first needed. The Firestore code and the sharing code
 * are loaded then, so a person who never opens People never downloads them. It is `null` while signed out or when this
 * copy of the app has no Firebase project.
 */
export function useShareService(): ShareService | null {
  const uid = useSessionStore((s) => s.user?.uid ?? null);
  const email = useSessionStore((s) => s.user?.email ?? null);
  const config = readAppFirebaseConfig();
  const { data } = useQuery({
    queryKey: ["share-service", uid],
    enabled: uid !== null && config !== null,
    staleTime: Infinity,
    gcTime: Infinity,
    queryFn: async () => {
      if (!uid || !config) throw new Error("not signed in");
      const [{ createShareService }, { createFirestoreStore }] = await Promise.all([
        import("@period/data/services/share-service"),
        import("@period/firebase/services/firestore-store"),
      ]);
      const ports: ShareServicePorts = {
        store: createFirestoreStore(config),
        uid,
        email,
        signedInAtMs: () => useSessionStore.getState().signedInAtMs,
        randomId,
        now: () => Date.now(),
      };
      return createShareService(ports);
    },
  });
  return data ?? null;
}
