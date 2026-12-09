/** Every key this app writes starts with this. */
const PREFIX = "period:";

type KeyedStorage = Pick<Storage, "length" | "key" | "removeItem">;

/**
 * Removes everything this app has saved on this device: the profile, the cycle profile, the logged days, the
 * learned history, the age check and the look. Other sites' data is never touched. Returns how many keys were
 * removed.
 */
export function deleteLocalData(storage: KeyedStorage): number {
  const keys: string[] = [];
  for (let i = 0; i < storage.length; i += 1) {
    const key = storage.key(i);
    if (key?.startsWith(PREFIX)) keys.push(key);
  }
  for (const key of keys) storage.removeItem(key);
  return keys.length;
}
