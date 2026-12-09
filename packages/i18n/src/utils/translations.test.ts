import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { LOCALES } from "../constants/locales.ts";

/** The text of a quoted, possibly multi-line, string in a catalogue. */
const join = (quoted: string) => [...quoted.matchAll(/"(.*)"/g)].map((m) => m[1]).join("");

/** The messages of a catalogue as `[source text, translation]`. The catalogue is read as plain text. */
function messages(locale: string): [string, string][] {
  const file = fileURLToPath(new URL(`../../locales/${locale}/messages.po`, import.meta.url));
  const text = readFileSync(file, "utf8");
  const pairs: [string, string][] = [];
  for (const block of text.split(/\n\n+/)) {
    const id = /^msgid ((?:".*"\n?)+)/m.exec(block)?.[1];
    const str = /^msgstr ((?:".*"\n?)+)/m.exec(block)?.[1];
    if (id === undefined || str === undefined) continue;
    if (join(id) !== "") pairs.push([join(id), join(str)]);
  }
  return pairs;
}

/** What has to survive a translation: the placeholders and how many `#` and braces there are. */
const shape = (text: string) => ({
  names: [...text.matchAll(/\{([A-Za-z_0-9]+)\}/g)].map((m) => m[1]).toSorted(),
  hashes: text.split("#").length,
  braces: text.split("{").length,
});

describe("the catalogues of released languages", () => {
  const released = LOCALES.filter((l) => l.status === "released" && l.id !== "en");

  it.each(released.map((l) => l.id))("%s has every message translated", (locale) => {
    const empty = messages(locale).filter(([, translation]) => translation === "");
    expect(empty.map(([source]) => source)).toEqual([]);
  });

  it.each(released.map((l) => l.id))("%s keeps every placeholder of the English", (locale) => {
    const broken = messages(locale).filter(
      ([source, translation]) =>
        JSON.stringify(shape(source)) !== JSON.stringify(shape(translation)),
    );
    expect(broken.map(([source]) => source)).toEqual([]);
  });

  it("has at least the three languages added with translations", () => {
    expect(released.map((l) => l.id)).toEqual(expect.arrayContaining(["hi", "bn", "es"]));
  });
});
