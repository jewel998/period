import type { AdaptiveMode } from "@period/core/types/theme";

/** The settings the tools read and change. The app's preferences have all of these, and more that no tool can reach. */
export interface WebMcpPrefs {
  mode: (typeof MODES)[number];
  theme: string | null;
  adaptive: AdaptiveMode;
  lang: string | null;
  units: (typeof UNITS)[number];
  textWeight: (typeof WEIGHTS)[number];
  weekStart: number | null;
  insightsTable: boolean;
  discreet: boolean;
  friendsSeeMood: boolean;
  appearOffline: boolean;
}
type Prefs = WebMcpPrefs;

/** The screens an assistant may open. */
export const WEBMCP_SCREENS = ["today", "calendar", "insights", "people", "settings"] as const;
export type WebMcpScreen = (typeof WEBMCP_SCREENS)[number];

/** What the tools need from the app. They know nothing else, so none of her days, moods or friends can reach them. */
export interface WebMcpDeps {
  prefs: { get: () => Prefs; set: (patch: Partial<Prefs>) => void };
  /** The palettes she can choose from. */
  themes: readonly { id: string; name: string }[];
  /** The languages that are released, as ids. */
  languages: readonly string[];
  /** Changes the language of the words now, and `null` follows the device. */
  setLanguage: (lang: string | null) => void;
  open: (screen: WebMcpScreen) => void;
}

const MODES = ["system", "light", "dark"] as const;
const UNITS = ["metric", "imperial"] as const;
const WEIGHTS = ["regular", "heavy"] as const;
const ADAPTIVE: readonly AdaptiveMode[] = ["off", "logged", "logged+predicted"];

/** The settings an assistant may read: how the app looks and reads, and what it shows to other people. */
function visible(p: Prefs) {
  return {
    mode: p.mode,
    theme: p.theme ?? "default",
    adaptive: p.adaptive,
    language: p.lang ?? "device",
    units: p.units,
    textWeight: p.textWeight,
    weekStart: p.weekStart ?? "language",
    insightsTable: p.insightsTable,
    discreet: p.discreet,
    friendsSeeMood: p.friendsSeeMood,
    appearOffline: p.appearOffline,
  };
}

const isOneOf = <T extends string>(options: readonly T[], value: unknown): value is T =>
  typeof value === "string" && (options as readonly string[]).includes(value);

/** Why a change that would show more to other people is not made by an assistant. */
const LOOSER =
  "This would show more to other people or to anyone looking at the screen, so only the person can change it, in Settings or People.";

/**
 * The tools an AI assistant in the browser can use to help set up the app, through WebMCP. They change how the app looks
 * and reads, and nothing else: they cannot read or write her days, moods, cycle, profile, friends or shares, cannot sign in
 * or out, and cannot delete or export anything. The privacy switches can be tightened by an assistant and never loosened.
 * Every answer is a plain value, and a refusal says why, because a thrown error is not passed on to the assistant.
 */
export function createWebMcpTools(deps: WebMcpDeps): WebMCP.ModelContextTool[] {
  const options = () => ({
    mode: MODES,
    theme: deps.themes.map((t) => ({ id: t.id, name: t.name })),
    adaptive: ADAPTIVE,
    language: deps.languages,
    units: UNITS,
    textWeight: WEIGHTS,
  });

  return [
    {
      name: "get_settings",
      title: "Read the settings",
      description:
        "Reads how the app looks and reads now, and the choices each setting accepts. Use before changing a setting.",
      inputSchema: { type: "object", properties: {} },
      annotations: { readOnlyHint: true },
      execute: () => ({ settings: visible(deps.prefs.get()), options: options() }),
    },
    {
      name: "update_settings",
      title: "Change settings",
      description:
        "Changes how the app looks and reads. Pass only what should change. The three privacy settings can only be made more private.",
      inputSchema: {
        type: "object",
        properties: {
          mode: { type: "string", enum: MODES, description: "Light, dark, or follow the device." },
          theme: {
            type: "string",
            description: "A palette id from get_settings, or default for the standard one.",
          },
          adaptive: {
            type: "string",
            enum: ADAPTIVE,
            description: "Whether the colour follows the mood she logged, and a prediction.",
          },
          language: {
            type: "string",
            description: "A language id from get_settings, or device to follow the device.",
          },
          units: { type: "string", enum: UNITS },
          textWeight: {
            type: "string",
            enum: WEIGHTS,
            description: "Heavier text is easier to read.",
          },
          weekStart: {
            anyOf: [{ type: "integer", minimum: 1, maximum: 7 }, { const: "language" }],
            description: "The first day of the calendar week, 1 for Monday to 7 for Sunday.",
          },
          insightsTable: {
            type: "boolean",
            description: "Show insights as a table instead of a chart.",
          },
          discreet: {
            type: "boolean",
            description: "A grey look that shows nothing about her mood. Only true is accepted.",
          },
          friendsSeeMood: {
            type: "boolean",
            description: "Friends see today's mood. Only false is accepted.",
          },
          appearOffline: {
            type: "boolean",
            description: "Friends see her as offline. Only true is accepted.",
          },
        },
      },
      annotations: { readOnlyHint: false },
      execute: (input) => {
        if (typeof input !== "object" || input === null || Array.isArray(input)) {
          return { error: "Pass an object with the settings to change." };
        }
        const patch: Partial<Prefs> = {};
        let language: string | null | undefined;
        const refused: { setting: string; reason: string }[] = [];
        const known = new Set(Object.keys(visible(deps.prefs.get())));
        const bad = (setting: string, reason: string) => refused.push({ setting, reason });

        for (const [key, value] of Object.entries(input)) {
          if (!known.has(key)) {
            bad(key, `Not a setting. Use one of: ${[...known].join(", ")}.`);
          } else if (key === "mode") {
            if (isOneOf(MODES, value)) patch.mode = value;
            else bad(key, `Use one of: ${MODES.join(", ")}.`);
          } else if (key === "theme") {
            if (value === "default") patch.theme = null;
            else if (typeof value === "string" && deps.themes.some((t) => t.id === value)) {
              patch.theme = value;
            } else bad(key, "Use a palette id from get_settings, or default.");
          } else if (key === "adaptive") {
            if (isOneOf(ADAPTIVE, value)) patch.adaptive = value;
            else bad(key, `Use one of: ${ADAPTIVE.join(", ")}.`);
          } else if (key === "language") {
            if (value === "device") language = null;
            else if (typeof value === "string" && deps.languages.includes(value)) language = value;
            else bad(key, "Use a language id from get_settings, or device.");
          } else if (key === "units") {
            if (isOneOf(UNITS, value)) patch.units = value;
            else bad(key, `Use one of: ${UNITS.join(", ")}.`);
          } else if (key === "textWeight") {
            if (isOneOf(WEIGHTS, value)) patch.textWeight = value;
            else bad(key, `Use one of: ${WEIGHTS.join(", ")}.`);
          } else if (key === "weekStart") {
            if (value === "language") patch.weekStart = null;
            else if (
              typeof value === "number" &&
              Number.isInteger(value) &&
              value >= 1 &&
              value <= 7
            ) {
              patch.weekStart = value;
            } else bad(key, "Use a whole number from 1 to 7, or language.");
          } else if (key === "insightsTable") {
            if (typeof value === "boolean") patch.insightsTable = value;
            else bad(key, "Use true or false.");
          } else if (key === "discreet") {
            if (value === true) patch.discreet = true;
            else bad(key, value === false ? LOOSER : "Use true.");
          } else if (key === "friendsSeeMood") {
            if (value === false) patch.friendsSeeMood = false;
            else bad(key, value === true ? LOOSER : "Use false.");
          } else if (key === "appearOffline") {
            if (value === true) patch.appearOffline = true;
            else bad(key, value === false ? LOOSER : "Use true.");
          }
        }

        if (language !== undefined) {
          patch.lang = language;
          deps.setLanguage(language);
        }
        const changed = Object.keys(patch).length > 0;
        if (changed) deps.prefs.set(patch);
        return { changed, refused, settings: visible(deps.prefs.get()) };
      },
    },
    {
      name: "open_screen",
      title: "Open a screen",
      description:
        "Opens one of the app's screens, for example Settings, so the person can see a change.",
      inputSchema: {
        type: "object",
        properties: { screen: { type: "string", enum: WEBMCP_SCREENS } },
        required: ["screen"],
      },
      annotations: { readOnlyHint: false },
      execute: (input) => {
        const screen = input.screen;
        if (!isOneOf(WEBMCP_SCREENS, screen)) {
          return { error: `Use one of: ${WEBMCP_SCREENS.join(", ")}.` };
        }
        deps.open(screen);
        return { opened: screen };
      },
    },
  ];
}
