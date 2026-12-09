import { Trans } from "@lingui/react/macro";
import { AsyncButton } from "@period/components/base/buttons/async-button";
import { Button } from "@period/components/base/buttons/button";

type UpdateToastProps = {
  /** A new version is downloaded and waiting. */
  needRefresh: boolean;
  /** The app is saved on this device and works offline. */
  offlineReady: boolean;
  /** Reloading with the new version may take a moment, and the button shows a spinner until it does. */
  onUpdate: () => unknown;
  /** Hides the notice. For an update, the new version waits for the next time she opens the app. */
  onDismiss: () => void;
};

/**
 * Tells her when a new version is ready, and asks before using it, so the screen never changes under her.
 * It floats over the top of every screen, the setup screens and sign-in included, so it is never hidden.
 * The first time the app is saved for offline use it says so once. It is a polite announcement, so a screen
 * reader hears it without losing its place.
 */
export function UpdateToast({ needRefresh, offlineReady, onUpdate, onDismiss }: UpdateToastProps) {
  if (!needRefresh && !offlineReady) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[60] mx-auto w-full max-w-md px-4 pt-[max(0.5rem,env(safe-area-inset-top))]">
      <div className="pointer-events-auto flex flex-col gap-3 surface p-3">
        <output className="block text-md text-primary">
          {needRefresh ? (
            <Trans>A new version is ready. Update when you are ready to reload.</Trans>
          ) : (
            <Trans>The app is saved on this device and works without a connection.</Trans>
          )}
        </output>
        <div className="flex gap-2">
          {needRefresh && (
            <AsyncButton size="md" onPress={onUpdate}>
              <Trans>Update now</Trans>
            </AsyncButton>
          )}
          <Button size="md" color="secondary" onPress={onDismiss}>
            {needRefresh ? <Trans>Later</Trans> : <Trans>OK</Trans>}
          </Button>
        </div>
      </div>
    </div>
  );
}
