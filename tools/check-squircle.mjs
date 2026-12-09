/**
 * Squircle gate. Every rounded corner in the app is a squircle, set once for every box in
 * packages/ui/src/styles/brand.css. This check fails if that rule is missing, or if any source file
 * sets a different corner shape, which would leave a corner that is not a squircle.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const BRAND = "packages/ui/src/styles/brand.css";
const SKIP = new Set(["node_modules", "dist", "storybook-static", ".turbo", ".git", "docs"]);
const EXTENSIONS = /\.(css|tsx?|html)$/;

/** @returns {string[]} problems found in one file's text. */
export function checkCornerShapes(path, text) {
  const problems = [];
  const re = /corner(?:-[a-z]+){0,2}-shape\s*:\s*([^;}\n]+)/gi;
  for (const match of text.matchAll(re)) {
    const value = match[1].trim().replace(/\s*!important$/, "");
    if (value !== "squircle" && !value.startsWith("var(")) {
      problems.push(`${path}: corner shape "${value}" is not squircle`);
    }
  }
  return problems;
}

/** The base rule must select every box and say squircle. */
export function checkBaseRule(brandCss) {
  const rule = /\*\s*,\s*::before\s*,\s*::after[^{]*\{[^}]*corner-shape\s*:\s*squircle\s*;/;
  return rule.test(brandCss)
    ? []
    : [
        `${BRAND}: the rule that sets corner-shape: squircle on every box (*, ::before, ::after) is missing`,
      ];
}

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) yield* walk(full);
    else if (EXTENSIONS.test(name)) yield full;
  }
}

export function run(root = ROOT) {
  const problems = checkBaseRule(readFileSync(join(root, BRAND), "utf8"));
  for (const base of ["packages", "apps"]) {
    for (const file of walk(join(root, base))) {
      if (file.endsWith(".test.mjs")) continue;
      problems.push(...checkCornerShapes(relative(root, file), readFileSync(file, "utf8")));
    }
  }
  return problems;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const problems = run();
  if (problems.length > 0) {
    console.error(problems.join("\n"));
    process.exit(1);
  }
  console.log("squircle ok");
}
