import { Trans } from "@lingui/react/macro";
import { AsyncButton } from "@period/components/base/buttons/async-button";
import { Surface } from "@period/ui/components/surface";
import { useId, type ReactNode } from "react";

import type { InstallMethod } from "../../../utils/install-method.ts";

type InstallSectionProps = {
  /**
   * How this browser can install the app. `prompt` is a button. The others are steps written out for that browser and
   * device, and `unsupported` says the browser cannot. `none` is already installed, so nothing is shown.
   */
  how: InstallMethod;
  /** The browser's install prompt may take a moment, and the button shows a spinner until it is answered. */
  onInstall: () => unknown;
};

/** The steps for each browser and device that has no install button. */
const STEPS: Record<
  "ios-safari" | "ios-other" | "mac-safari" | "android" | "desktop-chromium",
  readonly ReactNode[]
> = {
  "ios-safari": [
    <Trans key="a">Tap the Share button in Safari.</Trans>,
    <Trans key="b">Choose Add to Home Screen.</Trans>,
  ],
  "ios-other": [
    <Trans key="a">Tap the Share button in your browser.</Trans>,
    <Trans key="b">Choose Add to Home Screen.</Trans>,
    <Trans key="c">If you do not see it, open this page in Safari and try there.</Trans>,
  ],
  "mac-safari": [
    <Trans key="a">In the menu bar, open the File menu.</Trans>,
    <Trans key="b">Choose Add to Dock. This needs Safari 17 or newer.</Trans>,
  ],
  android: [
    <Trans key="a">Open your browser's menu.</Trans>,
    <Trans key="b">Choose Install app, or Add to Home screen.</Trans>,
  ],
  "desktop-chromium": [
    <Trans key="a">
      Click the install icon at the right of the address bar, or open the browser's menu.
    </Trans>,
    <Trans key="b">Choose Install.</Trans>,
  ],
};

/** Put the app on the device, so it opens like any other app and keeps its storage. It says how for this browser. */
export function InstallSection({ how, onInstall }: InstallSectionProps) {
  const headingId = useId();
  if (how === "none") return null;
  return (
    <Surface aria-labelledby={headingId} className="flex flex-col gap-3">
      <h2 id={headingId} className="font-display text-display-xs text-primary">
        <Trans>Install the app</Trans>
      </h2>
      {how === "prompt" ? (
        <>
          <p className="text-md text-tertiary">
            <Trans>Install the app on this device. It opens on its own and works offline.</Trans>
          </p>
          <AsyncButton size="lg" onPress={onInstall}>
            <Trans>Install</Trans>
          </AsyncButton>
        </>
      ) : how === "unsupported" ? (
        <p className="text-md text-tertiary">
          <Trans>
            This browser cannot install the app. Open this page in Chrome, Edge or Safari to install
            it.
          </Trans>
        </p>
      ) : (
        <>
          <p className="text-md text-tertiary">
            <Trans>Install the app on this device. It opens on its own and works offline.</Trans>
          </p>
          <ol className="list-decimal pl-5 text-md text-tertiary">
            {STEPS[how].map((step, index) => (
              <li key={index}>{step}</li>
            ))}
          </ol>
        </>
      )}
    </Surface>
  );
}
