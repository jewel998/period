/**
 * How this browser, on this device, can put the app on the device:
 * - `prompt`: the browser offers an install now, so there is a button.
 * - `ios-safari`, `ios-other`: iPhone and iPad have no button. Safari has Add to Home Screen in its Share sheet, and the
 *   other browsers on an iPhone have it in theirs from iOS 16.4.
 * - `mac-safari`: Safari on a Mac has Add to Dock, from Safari 17.
 * - `android`: Chrome, Samsung Internet, Firefox and others have it in the menu, as Install app or Add to Home screen.
 * - `desktop-chromium`: Chrome, Edge and others show an install icon in the address bar, and have Install in the menu.
 * - `unsupported`: a browser that cannot install apps, such as Firefox on a computer.
 * - `none`: already installed, so there is nothing to offer.
 */
export type InstallMethod =
  | "prompt"
  | "ios-safari"
  | "ios-other"
  | "mac-safari"
  | "android"
  | "desktop-chromium"
  | "unsupported"
  | "none";

export interface InstallEnvironment {
  userAgent: string;
  /** How many fingers the screen can feel. An iPad that says it is a Mac is told apart by this. */
  maxTouchPoints: number;
  /** Running as an installed app already. */
  standalone: boolean;
  /** The browser has offered an install that she can accept now. */
  canPrompt: boolean;
}

/** Works out how to install from what the browser says about itself. A browser that is not known is treated as unsupported. */
export function installMethod(env: InstallEnvironment): InstallMethod {
  if (env.standalone) return "none";
  if (env.canPrompt) return "prompt";

  const ua = env.userAgent;
  // iPadOS 13 and later says it is a Mac, with a touch screen.
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && env.maxTouchPoints > 1);
  if (ios) {
    return /CriOS|FxiOS|EdgiOS|OPiOS|GSA\//.test(ua) ? "ios-other" : "ios-safari";
  }
  if (/Android/.test(ua))
    return /Firefox|Chrome|SamsungBrowser|OPR|Edg/.test(ua) ? "android" : "unsupported";
  if (/Macintosh/.test(ua) && /Safari\//.test(ua) && !/Chrome|Chromium|Edg|OPR|Firefox/.test(ua)) {
    return "mac-safari";
  }
  if (/Firefox/.test(ua)) return "unsupported";
  if (/Chrome|Chromium|Edg|OPR/.test(ua)) return "desktop-chromium";
  return "unsupported";
}
