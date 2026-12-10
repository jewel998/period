import type { DayEntry, Flow } from "@period/core/types/day-entry";
import type { LocalDate } from "@period/core/types/local-date";
import type { MoodLog } from "@period/core/types/mood";
import { isLocalDate } from "@period/core/utils/date/local-date";

import { parseStoredDays } from "../../../utils/parse-stored-cycle.ts";
import { parseStoredMoods } from "../../../utils/parse-stored-moods.ts";

/** A file larger than this is refused, so a wrong file cannot freeze the page. */
export const MAX_IMPORT_BYTES = 5_000_000;
/** The most days one import may add. Twenty thousand days is more than fifty years. */
export const MAX_IMPORT_DAYS = 20_000;
/** The longest run of days a "from, to" pair may stand for. Anything longer is not a period. */
const MAX_RANGE_DAYS = 14;
/** Nothing is read from deeper than this in a nested file. */
const MAX_DEPTH = 12;
const EARLIEST: LocalDate = "1990-01-01";

export type ImportRead =
  | {
      ok: true;
      /** `backup` is this app's own file. `other` is another app's file, or a spreadsheet. */
      source: "backup" | "other";
      days: DayEntry[];
      moods: MoodLog[];
      /** Dates that were left out because they are in the future, before 1990 or not a date. */
      leftOut: number;
    }
  | { ok: false; reason: "empty" | "too-big" | "unrecognised" };

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** `2026-12-09`, `2026-12-09T08:00:00Z` and `2026/12/09` are dates. Anything else is not read as one. */
function toDate(value: unknown): LocalDate | null {
  if (typeof value !== "string") return null;
  const found = /^(\d{4})[-/](\d{2})[-/](\d{2})(?!\d)/.exec(value.trim());
  if (!found) return null;
  const date = `${found[1]}-${found[2]}-${found[3]}`;
  return isLocalDate(date) ? date : null;
}

const FLOW_BY_NUMBER: readonly Flow[] = ["spotting", "light", "medium", "heavy"];

/** A flow from the words other apps use. `null` when the word says nothing about flow. */
function toFlow(value: unknown): Flow | null {
  if (typeof value === "number") return FLOW_BY_NUMBER[value - 1] ?? null;
  if (typeof value !== "string") return null;
  const word = value.toLowerCase();
  if (/\bspot/.test(word)) return "spotting";
  if (/\b(heavy|high|very)\b/.test(word)) return "heavy";
  if (/\b(medium|moderate|normal)\b/.test(word)) return "medium";
  if (/\b(light|low)\b/.test(word)) return "light";
  return null;
}

function addDaysTo(date: LocalDate, days: number): LocalDate {
  const at = new Date(`${date}T00:00:00Z`);
  at.setUTCDate(at.getUTCDate() + days);
  return at.toISOString().slice(0, 10);
}

/** The days from `from` to `to`, or none when the span is longer than a period can be or runs backwards. */
function daysBetween(from: LocalDate, to: LocalDate): LocalDate[] {
  const days: LocalDate[] = [];
  if (to < from) return days;
  for (let at = from; at <= to; at = addDaysTo(at, 1)) {
    days.push(at);
    if (days.length > MAX_RANGE_DAYS) return [];
  }
  return days;
}

const DATE_KEYS = ["date", "day", "datetime", "timestamp"];
const START_KEYS = ["start", "start_date", "startdate", "from", "begin", "period_start"];
const END_KEYS = ["end", "end_date", "enddate", "to", "until", "period_end"];
const LABEL_KEYS = ["type", "name", "category", "measurement", "kind", "key", "tag"];
const FLOW_KEYS = ["option", "flow", "intensity", "level", "volume", "amount", "value"];
const PERIOD_WORDS = /period|bleed|menstru|spotting/i;

const firstDate = (node: Record<string, unknown>, keys: readonly string[]): LocalDate | null => {
  for (const key of keys) {
    const found = toDate(node[key]);
    if (found) return found;
  }
  return null;
};

/** The flow an entry names, looking one level into a `value` that is itself an object. */
function flowOf(node: Record<string, unknown>): Flow | null {
  for (const key of FLOW_KEYS) {
    const value = node[key];
    const direct = toFlow(value);
    if (direct) return direct;
    if (isRecord(value)) {
      for (const inner of FLOW_KEYS) {
        const nested = toFlow(value[inner]);
        if (nested) return nested;
      }
    }
  }
  return null;
}

function labelOf(node: Record<string, unknown>): string {
  return LABEL_KEYS.flatMap((key) => (typeof node[key] === "string" ? [node[key]] : [])).join(" ");
}

/**
 * Walks a JSON file of any shape and picks out the days of bleeding it names. A day counts when its entry has a date and
 * is about a period (its type or name says so, or it sits under a key that does), and a pair of "start" and "end" dates
 * under such a key counts as every day between them. Entries about anything else are ignored. This is how Clue's and
 * Flo's files are read: the apps do not publish their formats, so the shape is matched and not assumed, and she is shown
 * what was found before anything is saved.
 */
function collectBleeding(root: unknown): Map<LocalDate, Flow> {
  const found = new Map<LocalDate, Flow>();
  let visited = 0;
  const add = (date: LocalDate, flow: Flow) => {
    if (!found.has(date)) found.set(date, flow);
  };

  const walk = (node: unknown, aboutPeriod: boolean, depth: number) => {
    visited += 1;
    if (depth > MAX_DEPTH || visited > 500_000) return;
    if (Array.isArray(node)) {
      for (const item of node) walk(item, aboutPeriod, depth + 1);
      return;
    }
    if (!isRecord(node)) return;

    const about = aboutPeriod || PERIOD_WORDS.test(labelOf(node));
    const date = firstDate(node, DATE_KEYS);
    const named = flowOf(node) ?? toFlow(labelOf(node)) ?? "medium";
    if (about && date) {
      add(date, named);
      return;
    }
    const from = firstDate(node, START_KEYS);
    const to = firstDate(node, END_KEYS);
    if (about && from && to) {
      for (const day of daysBetween(from, to)) add(day, named);
      return;
    }
    for (const [key, child] of Object.entries(node)) {
      walk(child, about || PERIOD_WORDS.test(key), depth + 1);
    }
  };

  walk(root, false, 0);
  return found;
}

/** Splits a text of comma, semicolon or tab separated values, with quotes and doubled quotes, into rows of cells. */
export function splitRows(text: string): string[][] {
  const first = text.split(/\r?\n/, 1)[0] ?? "";
  const delimiter = [";", "\t", ","]
    .map((d) => [d, first.split(d).length] as const)
    .toSorted((a, b) => b[1] - a[1])[0]![0];
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i]!;
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (char === '"') quoted = false;
      else cell += char;
    } else if (char === '"') quoted = true;
    else if (char === delimiter) {
      row.push(cell);
      cell = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[i + 1] === "\n") i += 1;
      row.push(cell);
      cell = "";
      if (row.some((c) => c.trim() !== "")) rows.push(row);
      row = [];
    } else cell += char;
  }
  row.push(cell);
  if (row.some((c) => c.trim() !== "")) rows.push(row);
  return rows;
}

/** The days and moods in a spreadsheet: a date column, and optionally flow and mood columns or start and end columns. */
function readTable(text: string): { bleeding: Map<LocalDate, Flow>; moods: MoodLog[] } | null {
  const [header, ...rows] = splitRows(text);
  if (!header) return null;
  const names = header.map((h) =>
    h
      .trim()
      .toLowerCase()
      .replace(/^\uFEFF/, ""),
  );
  const at = (test: (name: string) => boolean) => names.findIndex(test);
  const dateCol = at((n) => n === "date" || n === "day" || n === "datetime" || n === "timestamp");
  const startCol = at((n) => /^(period[ _-]?)?(start|begin|from)/.test(n) && !n.includes("flag"));
  const endCol = at((n) => /^(period[ _-]?)?(end|until|to)\b/.test(n));
  const flowCol = at((n) => /flow|bleed|intensity/.test(n));
  const moodCol = at((n) => n === "mood" || n === "mood_score");

  const bleeding = new Map<LocalDate, Flow>();
  const moods: MoodLog[] = [];
  const byRange = startCol >= 0 && endCol >= 0 && dateCol < 0;
  if (dateCol < 0 && !byRange) return null;

  for (const row of rows) {
    if (byRange) {
      const from = toDate(row[startCol]);
      const to = toDate(row[endCol]);
      if (!from || !to) continue;
      for (const day of daysBetween(from, to)) if (!bleeding.has(day)) bleeding.set(day, "medium");
      continue;
    }
    const date = toDate(row[dateCol]);
    if (!date) continue;
    if (flowCol >= 0) {
      const flow = toFlow((row[flowCol] ?? "").trim());
      if (flow && !bleeding.has(date)) bleeding.set(date, flow);
    } else if (!bleeding.has(date)) {
      // A list of dates with nothing about flow is a list of days of bleeding.
      bleeding.set(date, "medium");
    }
    if (moodCol >= 0) {
      const score = Number(row[moodCol]);
      if (Number.isInteger(score) && score >= 1 && score <= 5) moods.push({ date, score });
    }
  }
  return { bleeding, moods };
}

/**
 * Reads a file she chose into days of bleeding and moods, without saving anything. It understands this app's own
 * download, other apps' JSON files such as Clue's `measurements.json` and Flo's export, and a spreadsheet (CSV) of dates.
 * `today` keeps out dates that cannot have happened yet.
 */
export function readImport(text: string, today: LocalDate): ImportRead {
  if (text.length > MAX_IMPORT_BYTES) return { ok: false, reason: "too-big" };
  const body = text.replace(/^\uFEFF/, "").trim();
  if (body === "") return { ok: false, reason: "empty" };

  let days: DayEntry[] = [];
  let moods: MoodLog[] = [];
  let source: "backup" | "other" = "other";

  if (body.startsWith("{") || body.startsWith("[")) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(body);
    } catch {
      return { ok: false, reason: "unrecognised" };
    }
    if (isRecord(parsed) && parsed.app === "period" && Array.isArray(parsed.days)) {
      source = "backup";
      days = parseStoredDays(parsed.days);
      moods = parseStoredMoods(parsed.moods);
    } else {
      days = [...collectBleeding(parsed)].map(([date, flow]) => ({ date, flow }));
    }
  } else {
    const table = readTable(body);
    if (!table) return { ok: false, reason: "unrecognised" };
    days = [...table.bleeding].map(([date, flow]) => ({ date, flow }));
    moods = table.moods;
  }

  const inRange = (date: LocalDate) => date >= EARLIEST && date <= today;
  const keptDays = days.filter((d) => inRange(d.date));
  const keptMoods = moods.filter((m) => inRange(m.date));
  const leftOut = days.length - keptDays.length + (moods.length - keptMoods.length);
  if (keptDays.length === 0 && keptMoods.length === 0) return { ok: false, reason: "unrecognised" };
  return {
    ok: true,
    source,
    days: keptDays.toSorted((a, b) => a.date.localeCompare(b.date)).slice(0, MAX_IMPORT_DAYS),
    moods: keptMoods.toSorted((a, b) => a.date.localeCompare(b.date)).slice(0, MAX_IMPORT_DAYS),
    leftOut,
  };
}
