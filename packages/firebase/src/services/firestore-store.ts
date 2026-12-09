import { initializeApp } from "firebase/app";
import {
  deleteField,
  doc,
  getDocFromCache,
  getDocFromServer,
  increment,
  initializeFirestore,
  onSnapshot,
  persistentLocalCache,
  persistentMultipleTabManager,
  writeBatch,
  type DocumentData,
} from "firebase/firestore";

import { APP_NAME } from "../constants/app-name.ts";
import type { DocData, DocStore, DocValue } from "../types/doc-store.ts";
import type { FirebaseConfig } from "../types/firebase-config.ts";
import { isList, isMap } from "../utils/doc-value.ts";
import { isFieldOp } from "../utils/field-op.ts";

/** Our field changes become the SDK's, and maps and lists are walked. Plain values go through as they are. */
function toFirestore(value: DocValue): unknown {
  if (isFieldOp(value)) return value.fieldOp === "increment" ? increment(value.by) : deleteField();
  if (isList(value)) return value.map((item) => toFirestore(item));
  if (isMap(value)) return toFirestoreMap(value);
  return value;
}

function toFirestoreMap(data: DocData): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(data).map(([field, inner]) => [field, toFirestore(inner)]),
  );
}

function plain(data: DocumentData | undefined): DocData | null {
  return data ?? null;
}

/**
 * The owner's documents in Firestore, with the device cache kept in IndexedDB and shared by every tab, so a
 * returning person reads and edits offline. This is the only file that touches the Firestore SDK. It uses the same
 * named app as sign-in, so the signed-in person's identity goes with every request.
 */
export function createFirestoreStore(config: FirebaseConfig): DocStore {
  const db = initializeFirestore(initializeApp(config, APP_NAME), {
    localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
  });
  const ref = (path: string) => doc(db, path);

  return {
    read: async (path, source) => {
      if (source === "server") return plain((await getDocFromServer(ref(path))).data());
      try {
        return plain((await getDocFromCache(ref(path))).data());
      } catch {
        // The SDK throws when the document is not in the cache. That means "not here", not a failure.
        return null;
      }
    },
    commit: (writes) => {
      const batch = writeBatch(db);
      for (const { path, data } of writes) {
        batch.set(ref(path), toFirestoreMap(data), { merge: true });
      }
      return batch.commit();
    },
    watch: (path, onData, onError) =>
      onSnapshot(
        ref(path),
        (snapshot) => onData(plain(snapshot.data())),
        (error) => onError(error),
      ),
  };
}
