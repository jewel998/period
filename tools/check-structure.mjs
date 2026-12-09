// Folder and file-name conventions that import rules cannot express. See docs/architecture.md.
// Pure functions are exported for tests; running the file checks every package and app.
import { readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

export const LAYER_DIRS = [
  "constants",
  "types",
  "schemas",
  "utils",
  "services",
  "stores",
  "hooks",
  "components",
];
/** Allowed first-level folders in a package or app src/. */
export const SRC_DIRS = [...LAYER_DIRS, "app", "assets", "features", "node", "styles"];
export const SRC_ROOT_FILES = ["main.tsx", "env.d.ts"];
/** Folder names that mean "I did not decide where this belongs". */
const VAGUE_DIRS = ["helpers", "helper", "common", "shared", "misc", "lib", "__tests__"];
const VAGUE_FILES = /^(types|utils|helpers?|common|misc|shared|constants|index)\.tsx?$/;
const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*(\.(test|stories))?\.(ts|tsx|css)$|^[a-z0-9-]+\.d\.ts$/;
const IS_TEST = /\.(test|stories)\.tsx?$/;
const REEXPORT = /^\s*export\s+(type\s+)?(\*(\s+as\s+\w+)?|\{[^}]*\})\s*from\s+["']/m;
const RUNTIME_EXPORT = /^\s*export\s+(default|const|let|var|function|async|class|enum)\b/m;
const VALUE_IMPORT = /^\s*import\s+(?!type\b)/m;
const RELATIVE_IMPORT = /(?:\bfrom|\bimport)\s*\(?\s*["'](\.{1,2}\/[^"']+)["']/g;

/**
 * @param {string} path  path relative to a src/ folder, using "/"
 * @param {string} content
 * @returns {string[]} problems
 */
export function checkFile(path, content) {
  const problems = [];
  const parts = path.split("/");
  const name = parts.at(-1) ?? "";
  const dirs = parts.slice(0, -1);
  const fail = (msg) => problems.push(`${path}: ${msg}`);

  if (dirs.length === 0) {
    if (!SRC_ROOT_FILES.includes(name)) {
      fail(
        `not allowed at the src root. Allowed: ${SRC_ROOT_FILES.join(", ")}. Put it in a layer folder.`,
      );
    }
  } else if (!SRC_DIRS.includes(dirs[0])) {
    fail(`"${dirs[0]}/" is not an allowed folder. Allowed: ${SRC_DIRS.join(", ")}.`);
  }

  // Inside a feature, only layer folders are allowed.
  if (dirs[0] === "features") {
    if (dirs.length < 3) fail("features/<name>/ must contain layer folders, not files");
    else if (!LAYER_DIRS.includes(dirs[2]))
      fail(`features/${dirs[1]}/${dirs[2]}/ is not a layer folder`);
  }

  for (const dir of dirs) {
    if (VAGUE_DIRS.includes(dir))
      fail(`folder name "${dir}" is too vague. Name it for what it holds.`);
  }

  if (!KEBAB.test(name)) fail("file names are kebab-case, e.g. day-cell.tsx or use-today.ts");
  if (VAGUE_FILES.test(name))
    fail(`"${name}" says nothing about its content (and index files are barrels)`);

  const layer = dirs[0] === "features" ? dirs[2] : dirs[0];
  const isTest = IS_TEST.test(name);

  if (layer === "hooks" && !isTest && !/^use-[a-z0-9-]+\.ts$/.test(name)) {
    fail("hook files are named use-<thing>.ts (no JSX; a hook that returns JSX is a component)");
  }
  if (layer === "components" && !isTest && !name.endsWith(".tsx")) {
    fail("component files are .tsx");
  }
  if (
    ["constants", "types", "schemas", "utils", "services", "stores"].includes(layer ?? "") &&
    name.endsWith(".tsx") &&
    !isTest
  ) {
    fail(`${layer}/ holds no JSX, so use .ts`);
  }

  if (REEXPORT.test(content))
    fail("re-exports are not allowed. Import from the real file instead.");

  // A relative path that names src/, packages/ or apps/ is reaching into another package.
  for (const match of content.matchAll(RELATIVE_IMPORT)) {
    if (/(^|\/)(src|packages|apps|node_modules)(\/|$)/.test(match[1])) {
      fail(`"${match[1]}" reaches into another package. Import it by its package name instead.`);
    }
  }

  if (layer === "types" && !isTest) {
    if (RUNTIME_EXPORT.test(content))
      fail("types/ holds types only. Runtime values go in constants/ or utils/.");
    if (VALUE_IMPORT.test(content)) fail("types/ may only use `import type`");
  }
  return problems;
}

/** @param {{path: string, content: string}[]} files paths relative to a src/ folder */
export function checkFiles(files) {
  return files.flatMap((f) => checkFile(f.path, f.content));
}

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === "node_modules" ? [] : walk(full);
    return [full];
  });
}

function main() {
  const root = join(fileURLToPath(new URL("..", import.meta.url)));
  const srcDirs = ["packages", "apps"].flatMap((group) =>
    readdirSync(join(root, group), { withFileTypes: true })
      .filter((e) => e.isDirectory())
      // packages/components holds copied Untitled UI source and follows its own layout (UPSTREAM.md)
      .filter((e) => !(group === "packages" && e.name === "components"))
      .map((e) => join(root, group, e.name, "src")),
  );
  const problems = [];
  for (const src of srcDirs) {
    let files;
    try {
      files = walk(src);
    } catch {
      continue; // package without a src folder yet
    }
    for (const file of files) {
      const rel = relative(src, file).split(sep).join("/");
      const where = relative(root, src);
      problems.push(...checkFile(rel, readFileSync(file, "utf8")).map((p) => `${where}/${p}`));
    }
  }
  if (problems.length > 0) {
    console.error(problems.join("\n"));
    console.error(`\n${problems.length} structure problem(s). See docs/architecture.md.`);
    process.exit(1);
  }
  console.log("structure ok");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
