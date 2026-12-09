import { usePwa } from "../hooks/use-pwa.ts";
import { UpdateToast } from "./update-toast.tsx";

/** The update toast wired to what the service worker reports. */
export function UpdateNotice() {
  const { needRefresh, offlineReady, update, dismiss } = usePwa();
  return (
    <UpdateToast
      needRefresh={needRefresh}
      offlineReady={offlineReady}
      onUpdate={update}
      onDismiss={dismiss}
    />
  );
}
