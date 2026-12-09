import { usePwaStore } from "../stores/pwa-store.ts";

/** What the service worker and the browser say: a waiting update, offline readiness, and the install offer. */
export function usePwa() {
  const { needRefresh, offlineReady, installOffer, applyUpdate, set } = usePwaStore();
  return {
    needRefresh,
    offlineReady,
    canInstall: installOffer !== null,
    update: () => applyUpdate(),
    dismiss: () => set({ needRefresh: false, offlineReady: false }),
    install: () => {
      return installOffer?.prompt().then(() => set({ installOffer: null }));
    },
  };
}
