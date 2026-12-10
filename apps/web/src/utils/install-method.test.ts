import { describe, expect, it } from "vitest";

import { installMethod, type InstallEnvironment } from "./install-method.ts";

const AGENTS = {
  iphoneSafari:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1",
  iphoneChrome:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/126.0.6478.108 Mobile/15E148 Safari/604.1",
  iphoneFirefox:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) FxiOS/127.0 Mobile/15E148 Safari/605.1.15",
  iphoneEdge:
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) EdgiOS/126.2592.87 Version/17.0 Mobile/15E148 Safari/605.1.15",
  ipadSafari:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15",
  macSafari:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15",
  macChrome:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
  macFirefox:
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:127.0) Gecko/20100101 Firefox/127.0",
  windowsEdge:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36 Edg/126.0.0.0",
  windowsFirefox:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:127.0) Gecko/20100101 Firefox/127.0",
  androidChrome:
    "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36",
  androidSamsung:
    "Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/25.0 Chrome/121.0.0.0 Mobile Safari/537.36",
  androidFirefox: "Mozilla/5.0 (Android 14; Mobile; rv:127.0) Gecko/127.0 Firefox/127.0",
  linuxChrome:
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
};

const env = (userAgent: string, patch: Partial<InstallEnvironment> = {}): InstallEnvironment => ({
  userAgent,
  maxTouchPoints: 0,
  standalone: false,
  canPrompt: false,
  ...patch,
});

describe("how the app can be installed", () => {
  it("offers nothing once the app is installed, and a button when the browser offers an install", () => {
    expect(installMethod(env(AGENTS.iphoneSafari, { standalone: true }))).toBe("none");
    expect(installMethod(env(AGENTS.androidChrome, { standalone: true, canPrompt: true }))).toBe(
      "none",
    );
    expect(installMethod(env(AGENTS.windowsEdge, { canPrompt: true }))).toBe("prompt");
    expect(installMethod(env(AGENTS.androidChrome, { canPrompt: true }))).toBe("prompt");
  });

  it("tells iPhone Safari and the other browsers on an iPhone apart", () => {
    expect(installMethod(env(AGENTS.iphoneSafari, { maxTouchPoints: 5 }))).toBe("ios-safari");
    expect(installMethod(env(AGENTS.iphoneChrome, { maxTouchPoints: 5 }))).toBe("ios-other");
    expect(installMethod(env(AGENTS.iphoneFirefox, { maxTouchPoints: 5 }))).toBe("ios-other");
    expect(installMethod(env(AGENTS.iphoneEdge, { maxTouchPoints: 5 }))).toBe("ios-other");
  });

  it("knows an iPad that says it is a Mac, and does not take a real Mac for one", () => {
    expect(installMethod(env(AGENTS.ipadSafari, { maxTouchPoints: 5 }))).toBe("ios-safari");
    expect(installMethod(env(AGENTS.macSafari, { maxTouchPoints: 0 }))).toBe("mac-safari");
  });

  it("gives Android browsers the menu steps, and a computer's Chrome or Edge the address bar", () => {
    expect(installMethod(env(AGENTS.androidChrome))).toBe("android");
    expect(installMethod(env(AGENTS.androidSamsung))).toBe("android");
    expect(installMethod(env(AGENTS.androidFirefox))).toBe("android");
    expect(installMethod(env(AGENTS.windowsEdge))).toBe("desktop-chromium");
    expect(installMethod(env(AGENTS.macChrome))).toBe("desktop-chromium");
    expect(installMethod(env(AGENTS.linuxChrome))).toBe("desktop-chromium");
  });

  it("says Firefox on a computer, and a browser it does not know, cannot install it", () => {
    expect(installMethod(env(AGENTS.windowsFirefox))).toBe("unsupported");
    expect(installMethod(env(AGENTS.macFirefox))).toBe("unsupported");
    expect(installMethod(env("SomeNewBrowser/1.0"))).toBe("unsupported");
    expect(installMethod(env(""))).toBe("unsupported");
  });
});
