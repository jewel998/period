import type { Plugin } from "vite";

import { themeToCss } from "../utils/to-css.ts";
import { THEMES_DIR, loadThemes } from "./load-themes.ts";

const CSS_ID = "virtual:period-themes.css";
const MANIFEST_ID = "virtual:period-themes";
const resolved = (id: string) => `\0${id}`;

/**
 * Serves the built-in themes as two virtual modules, so adding themes/<id>.json is the whole job:
 * `virtual:period-themes.css` holds the CSS, `virtual:period-themes` the list for pickers.
 */
export function periodThemes(): Plugin {
  return {
    name: "period-themes",
    resolveId(id) {
      return id === CSS_ID || id === MANIFEST_ID ? resolved(id) : null;
    },
    load(id) {
      if (id === resolved(CSS_ID)) {
        return loadThemes().map(themeToCss).join("\n\n");
      }
      if (id === resolved(MANIFEST_ID)) {
        const list = loadThemes().map((t) => ({ id: t.id, name: t.name, swatch: t.scale["600"] }));
        return `export const themes = ${JSON.stringify(list)};`;
      }
      return null;
    },
    configureServer(server) {
      server.watcher.add(THEMES_DIR);
      server.watcher.on("change", (file) => {
        if (!file.startsWith(THEMES_DIR)) return;
        for (const id of [CSS_ID, MANIFEST_ID]) {
          const mod = server.moduleGraph.getModuleById(resolved(id));
          if (mod) server.moduleGraph.invalidateModule(mod);
        }
        server.ws.send({ type: "full-reload" });
      });
    },
  };
}
