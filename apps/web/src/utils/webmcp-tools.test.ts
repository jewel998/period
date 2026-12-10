import { describe, expect, it } from "vitest";

import { DEFAULT_PREFS, type Prefs } from "../stores/create-prefs-store.ts";
import { createWebMcpTools, type WebMcpScreen } from "./webmcp-tools.ts";

function setup(initial: Partial<Prefs> = {}) {
  let prefs: Prefs = { ...DEFAULT_PREFS, ...initial };
  const calls = { language: [] as (string | null)[], opened: [] as WebMcpScreen[] };
  const tools = createWebMcpTools({
    prefs: {
      get: () => prefs,
      set: (patch) => {
        prefs = { ...prefs, ...patch };
      },
    },
    themes: [
      { id: "ocean", name: "Ocean" },
      { id: "rose", name: "Rose" },
    ],
    languages: ["en", "hi"],
    setLanguage: (lang) => calls.language.push(lang),
    open: (screen) => calls.opened.push(screen),
  });
  const run = async (name: string, input: Record<string, unknown> = {}) => {
    const tool = tools.find((t) => t.name === name);
    if (!tool) throw new Error(`no tool ${name}`);
    return tool.execute(input, { signal: new AbortController().signal });
  };
  return { run, calls, prefs: () => prefs, tools };
}

describe("the tools an assistant can use", () => {
  it("offers three tools, and every one has a name a browser accepts and a schema", () => {
    const { tools } = setup();
    expect(tools.map((t) => t.name)).toEqual(["get_settings", "update_settings", "open_screen"]);
    for (const tool of tools) {
      expect(tool.name).toMatch(/^[A-Za-z0-9_.-]{1,128}$/);
      expect(tool.inputSchema).toBeDefined();
    }
  });

  it("reads the settings with the choices each accepts, and nothing else of hers", async () => {
    const { run } = setup({ theme: "ocean", lang: null });
    const result = (await run("get_settings")) as {
      settings: Record<string, unknown>;
      options: { theme: unknown[]; language: string[] };
    };
    expect(result.settings).toMatchObject({ theme: "ocean", language: "device", mode: "system" });
    expect(Object.keys(result.settings).toSorted()).toEqual(
      [
        "adaptive",
        "appearOffline",
        "discreet",
        "friendsSeeMood",
        "insightsTable",
        "language",
        "mode",
        "textWeight",
        "theme",
        "units",
        "weekStart",
      ].toSorted(),
    );
    expect(result.options.language).toEqual(["en", "hi"]);
    expect(result.options.theme).toEqual([
      { id: "ocean", name: "Ocean" },
      { id: "rose", name: "Rose" },
    ]);
  });
});

describe("changing settings", () => {
  it("changes only what is passed, and says what the settings are now", async () => {
    const { run, prefs } = setup();
    const result = await run("update_settings", {
      mode: "dark",
      theme: "rose",
      units: "imperial",
      textWeight: "heavy",
      weekStart: 1,
      insightsTable: true,
      adaptive: "off",
    });
    expect(result).toMatchObject({ changed: true, refused: [] });
    expect(prefs()).toMatchObject({
      mode: "dark",
      theme: "rose",
      units: "imperial",
      textWeight: "heavy",
      weekStart: 1,
      insightsTable: true,
      adaptive: "off",
    });
    expect(prefs().friendsSeeMood).toBe(true);
  });

  it("takes default and device to mean the standard palette and the device's language and week", async () => {
    const { run, prefs, calls } = setup({ theme: "ocean", lang: "hi", weekStart: 3 });
    await run("update_settings", { theme: "default", language: "device", weekStart: "language" });
    expect(prefs()).toMatchObject({ theme: null, lang: null, weekStart: null });
    expect(calls.language).toEqual([null]);
  });

  it("changes the words at once when the language changes", async () => {
    const { run, prefs, calls } = setup();
    await run("update_settings", { language: "hi" });
    expect(prefs().lang).toBe("hi");
    expect(calls.language).toEqual(["hi"]);
  });

  it("refuses a value that is not offered, says what is, and changes nothing else wrongly", async () => {
    const { run, prefs } = setup();
    const result = (await run("update_settings", {
      theme: "neon",
      language: "xx",
      weekStart: 9,
      mode: "dark",
      colour: "red",
    })) as { changed: boolean; refused: { setting: string; reason: string }[] };
    expect(result.changed).toBe(true);
    expect(result.refused.map((r) => r.setting).toSorted()).toEqual([
      "colour",
      "language",
      "theme",
      "weekStart",
    ]);
    expect(prefs()).toMatchObject({ mode: "dark", theme: null, lang: null, weekStart: null });
  });

  it("answers a bad input with a message and not a thrown error", async () => {
    const { run } = setup();
    expect(await run("update_settings", [] as unknown as Record<string, unknown>)).toEqual({
      error: "Pass an object with the settings to change.",
    });
    expect(await run("update_settings", {})).toMatchObject({ changed: false, refused: [] });
  });
});

describe("what an assistant may not do to privacy", () => {
  it("can turn the privacy settings up, and never down", async () => {
    const { run, prefs } = setup();
    await run("update_settings", { discreet: true, friendsSeeMood: false, appearOffline: true });
    expect(prefs()).toMatchObject({ discreet: true, friendsSeeMood: false, appearOffline: true });

    const result = (await run("update_settings", {
      discreet: false,
      friendsSeeMood: true,
      appearOffline: false,
    })) as { changed: boolean; refused: { setting: string; reason: string }[] };
    expect(result.changed).toBe(false);
    expect(result.refused.map((r) => r.setting).toSorted()).toEqual([
      "appearOffline",
      "discreet",
      "friendsSeeMood",
    ]);
    expect(result.refused[0]?.reason).toContain("only the person can change it");
    expect(prefs()).toMatchObject({ discreet: true, friendsSeeMood: false, appearOffline: true });
  });

  it("has no tool, and no setting, that touches her days, moods, cycle, profile or friends", () => {
    const { tools } = setup();
    const text = JSON.stringify(tools.map((t) => [t.name, t.description, t.inputSchema]));
    for (const word of [
      "day",
      "flow",
      "cycle",
      "birthday",
      "profile",
      "friend list",
      "share",
      "delete",
    ]) {
      expect(text.toLowerCase()).not.toContain(`"${word}"`);
    }
    expect(tools.map((t) => t.name).join(" ")).not.toMatch(
      /log|delete|export|import|sign|friend|share/,
    );
  });
});

describe("opening a screen", () => {
  it("opens a screen it knows and says so, and refuses one it does not", async () => {
    const { run, calls } = setup();
    expect(await run("open_screen", { screen: "settings" })).toEqual({ opened: "settings" });
    expect(calls.opened).toEqual(["settings"]);
    expect(await run("open_screen", { screen: "admin" })).toMatchObject({
      error: expect.stringContaining("Use one of"),
    });
    expect(calls.opened).toEqual(["settings"]);
  });
});
