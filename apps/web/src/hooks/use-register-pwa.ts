import { useEffect } from "react";

import { type InstallOffer, usePwaStore } from "../stores/pwa-store.ts";
import { isStandalone } from "../utils/is-standalone.ts";

function isInstallOffer(event: Event): event is Event & InstallOffer {
  return (
    "prompt" in event &&
    typeof event.prompt === "function" &&
    "userChoice" in event &&
    event.userChoice instanceof Promise
  );
}

/**
 * Starts the service worker and listens for the install offer. A new version is never applied by itself: the
 * store says one is waiting, and `applyUpdate` runs only when she accepts. Once the app is installed it asks
 * the browser to keep its storage, so her logs are not cleared when the device is short of space. The worker
 * is only built for the production site, so there is nothing to start in development.
 */
export function useRegisterPwa(): void {
  useEffect(() => {
    const set = usePwaStore.getState().set;
    const offer = (event: Event) => {
      event.preventDefault();
      if (isInstallOffer(event)) set({ installOffer: event });
    };
    const installed = () => {
      set({ installOffer: null });
      void navigator.storage?.persist?.();
    };
    window.addEventListener("beforeinstallprompt", offer);
    window.addEventListener("appinstalled", installed);
    if (isStandalone()) void navigator.storage?.persist?.();

    if (import.meta.env.PROD) {
      void import("virtual:pwa-register").then(({ registerSW }) => {
        const update = registerSW({
          onNeedRefresh: () => set({ needRefresh: true }),
          onOfflineReady: () => set({ offlineReady: true }),
        });
        set({ applyUpdate: () => update(true) });
      });
    }
    return () => {
      window.removeEventListener("beforeinstallprompt", offer);
      window.removeEventListener("appinstalled", installed);
    };
  }, []);
}
