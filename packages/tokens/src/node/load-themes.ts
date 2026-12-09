import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import * as v from "valibot";

import { ThemeDefinitionSchema } from "../schemas/theme-definition.ts";
import type { ResolvedTheme } from "../types/theme.ts";
import { resolveTheme } from "../utils/resolve.ts";

export const THEMES_DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "themes");

/** Reads, validates and resolves every themes/*.json. Node only (build time). */
export function loadThemes(dir: string = THEMES_DIR): ResolvedTheme[] {
  return readdirSync(dir)
    .filter((file) => file.endsWith(".json"))
    .toSorted()
    .map((file) => {
      const raw: unknown = JSON.parse(readFileSync(join(dir, file), "utf8"));
      const def = v.parse(ThemeDefinitionSchema, raw);
      if (`${def.id}.json` !== file) {
        throw new Error(`themes/${file}: id "${def.id}" must match the file name`);
      }
      return resolveTheme(def);
    });
}
