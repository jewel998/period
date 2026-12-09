import type { FriendServicePorts } from "@period/data/services/friend-service";
import { useQuery } from "@tanstack/react-query";

import { useSessionStore } from "../../../stores/session-store.ts";
import { readAppFirebaseConfig } from "../../../utils/app-firebase-config.ts";
import { hashText } from "../../../utils/hash-text.ts";

type FriendService = ReturnType<
  typeof import("@period/data/services/friend-service").createFriendService
>;

/**
 * The friend service for the signed-in person, made when it is first needed so the Firestore code is only downloaded
 * then. It is `null` while signed out or when this copy of the app has no Firebase project.
 */
export function useFriendService(): FriendService | null {
  const uid = useSessionStore((s) => s.user?.uid ?? null);
  const email = useSessionStore((s) => s.user?.email ?? null);
  const config = readAppFirebaseConfig();
  const { data } = useQuery({
    queryKey: ["friend-service", uid],
    enabled: uid !== null && config !== null,
    staleTime: Infinity,
    gcTime: Infinity,
    queryFn: async () => {
      if (!uid || !config) throw new Error("not signed in");
      const [{ createFriendService }, { createFirestoreStore }] = await Promise.all([
        import("@period/data/services/friend-service"),
        import("@period/firebase/services/firestore-store"),
      ]);
      const ports: FriendServicePorts = {
        store: createFirestoreStore(config),
        uid,
        email,
        hash: hashText,
        now: () => Date.now(),
      };
      return createFriendService(ports);
    },
  });
  return data ?? null;
}
