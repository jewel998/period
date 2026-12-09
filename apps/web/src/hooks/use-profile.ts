import { useProfileStore } from "../stores/profile-store.ts";

/**
 * The person's profile and the ways to change it. Every screen reads the profile through this hook, so
 * moving it to the account later changes the store behind it and nothing here.
 */
export function useProfile() {
  const profile = useProfileStore((s) => s.profile);
  const save = useProfileStore((s) => s.save);
  const clear = useProfileStore((s) => s.clear);
  return { profile, save, clear };
}
