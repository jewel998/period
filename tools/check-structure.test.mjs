import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { checkFile } from "./check-structure.mjs";

const ok = (path, content = "export const x = 1;\n") =>
  assert.deepEqual(checkFile(path, content), []);
const bad = (path, content, fragment) => {
  const problems = checkFile(path, content);
  assert.ok(
    problems.some((p) => p.includes(fragment)),
    `expected a problem containing "${fragment}" for ${path}, got: ${JSON.stringify(problems)}`,
  );
};

describe("allowed layout", () => {
  it("accepts files in layer folders", () => {
    ok("utils/negotiate.ts");
    ok("utils/negotiate.test.ts");
    ok("components/day-cell.tsx", "export function DayCell() {}\n");
    ok("components/day-cell.stories.tsx");
    ok("hooks/use-today.ts");
    ok("types/locale.ts", "export type A = string;\n");
    ok("styles/brand.css", "");
    ok("main.tsx");
    ok("env.d.ts", "declare module '*.po';\n");
    ok("features/calendar/components/month-grid.tsx");
    ok("features/calendar/hooks/use-month.ts");
  });
});

describe("folders", () => {
  it("rejects unknown top-level folders", () =>
    bad("misc-stuff/a.ts", "", "not an allowed folder"));
  it("rejects loose files at the src root", () =>
    bad("app.tsx", "", "not allowed at the src root"));
  it("rejects vague folder names", () => bad("utils/helpers/a.ts", "", "too vague"));
  it("rejects files directly inside a feature", () =>
    bad("features/calendar/a.ts", "", "layer folders"));
  it("rejects non-layer folders inside a feature", () =>
    bad("features/calendar/misc/a.ts", "", "not a layer folder"));
});

describe("file names", () => {
  it("rejects barrels", () => bad("utils/index.ts", "", "barrels"));
  it("rejects catch-all names", () => {
    bad("types/types.ts", "", "says nothing");
    bad("utils/utils.ts", "", "says nothing");
    bad("constants/constants.ts", "", "says nothing");
  });
  it("rejects non-kebab-case names", () => {
    bad("utils/dayCell.ts", "", "kebab-case");
    bad("components/DayCell.tsx", "", "kebab-case");
  });
  it("requires use-*.ts for hooks", () => {
    bad("hooks/today.ts", "", "use-<thing>.ts");
    bad("hooks/use-today.tsx", "", "use-<thing>.ts");
  });
  it("requires .tsx for components and forbids JSX files in logic layers", () => {
    bad("components/day-cell.ts", "", "are .tsx");
    bad("utils/format.tsx", "", "no JSX");
  });
});

describe("package boundaries", () => {
  it("rejects relative imports into another package", () => {
    bad(
      "utils/a.ts",
      'import { x } from "../../../tokens/src/utils/color.ts";\n',
      "reaches into another package",
    );
    bad(
      "utils/a.ts",
      'const m = await import("../../../../packages/ui/src/a.ts");\n',
      "reaches into another package",
    );
  });
  it("allows relative imports inside the package and into its root files", () => {
    ok("utils/a.ts", 'import { x } from "../constants/locales.ts";\nexport const y = x;\n');
    ok(
      "services/a.ts",
      "export async function f(l) { return import(`../../locales/${l}/messages.po`); }\n",
    );
  });
});

describe("contents", () => {
  it("rejects re-exports", () => {
    bad("utils/a.ts", 'export * from "./b.ts";\n', "re-exports");
    bad("utils/a.ts", 'export { b } from "./b.ts";\n', "re-exports");
    bad("utils/a.ts", 'export type { B } from "./b.ts";\n', "re-exports");
  });
  it("allows ordinary exports and imports", () => {
    ok("utils/a.ts", 'import { b } from "./b.ts";\nexport const a = b;\nexport { a as c };\n');
  });
  it("keeps runtime code out of types/", () => {
    bad("types/theme.ts", "export const A = 1;\n", "types only");
    bad("types/theme.ts", "export function f() {}\n", "types only");
    bad(
      "types/theme.ts",
      'import { a } from "./a.ts";\nexport type T = typeof a;\n',
      "import type",
    );
    ok("types/theme.ts", 'import type { A } from "./a.ts";\nexport type T = A;\n');
  });
});
