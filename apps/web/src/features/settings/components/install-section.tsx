import { Trans } from "@lingui/react/macro";
import { AsyncButton } from "@period/components/base/buttons/async-button";
import { Surface } from "@period/ui/components/surface";

type InstallSectionProps = {
  /**
   * `prompt`: the browser can install the app now. `ios`: iPhone and iPad have no install button, so she is
   * told the steps. `none`: already installed, or the browser cannot, so nothing is shown.
   */
  how: "prompt" | "ios" | "none";
  /** The browser's install prompt may take a moment, and the button shows a spinner until it is answered. */
  onInstall: () => unknown;
};

/** Put the app on the home screen, so it opens like any other app and keeps its storage. */
export function InstallSection({ how, onInstall }: InstallSectionProps) {
  if (how === "none") return null;
  return (
    <Surface aria-labelledby="settings-install" className="flex flex-col gap-3">
      <h2 id="settings-install" className="font-display text-display-xs text-primary">
        <Trans>Install the app</Trans>
      </h2>
      {how === "prompt" ? (
        <>
          <p className="text-md text-tertiary">
            <Trans>Add the app to your home screen. It opens on its own and works offline.</Trans>
          </p>
          <AsyncButton size="lg" onPress={onInstall}>
            <Trans>Install</Trans>
          </AsyncButton>
        </>
      ) : (
        <ol className="list-decimal pl-5 text-md text-tertiary">
          <li>
            <Trans>Tap the Share button in Safari.</Trans>
          </li>
          <li>
            <Trans>Choose Add to Home Screen.</Trans>
          </li>
        </ol>
      )}
    </Surface>
  );
}
