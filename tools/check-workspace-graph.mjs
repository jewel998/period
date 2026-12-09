// Package-level layering: which workspace packages may depend on which, and no cycles.
// Adding a package means adding it to ALLOWED, which is the point: layering is a decision.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ALL_APP_PACKAGES = [
  "@period/ui",
  "@period/components",
  "@period/i18n",
  "@period/tokens",
  "@period/core",
  "@period/avatars",
];

/** Package name -> workspace packages it may depend on. */
export const ALLOWED = {
  "@period/tokens": [],
  "@period/i18n": [],
  "@period/core": [],
  "@period/avatars": ["@period/core"],
  "@period/components": [],
  "@period/firebase": ["@period/core"],
  "@period/data": ["@period/core", "@period/firebase"],
  "@period/ui": [
    "@period/components",
    "@period/i18n",
    "@period/tokens",
    "@period/core",
    "@period/avatars",
  ],
  "@period/storybook": ALL_APP_PACKAGES,
  "@period/web": [...ALL_APP_PACKAGES, "@period/data", "@period/firebase"],
};

const DEP_FIELDS = ["dependencies", "devDependencies", "peerDependencies", "optionalDependencies"];

/** @param {{name: string, [k: string]: unknown}[]} manifests parsed package.json files */
export function checkWorkspaceGraph(manifests, allowed = ALLOWED) {
  const problems = [];
  const names = new Set(manifests.map((m) => m.name));
  const edges = new Map();

  for (const m of manifests) {
    if (!(m.name in allowed)) {
      problems.push(
        `${m.name}: not in the layer table (tools/check-workspace-graph.mjs). Decide what it may depend on.`,
      );
    }
    const deps = new Set();
    for (const field of DEP_FIELDS) {
      for (const [dep, range] of Object.entries(m[field] ?? {})) {
        if (!names.has(dep)) continue;
        deps.add(dep);
        if (typeof range === "string" && !range.startsWith("workspace:")) {
          problems.push(`${m.name}: ${dep} must use a workspace: range, found "${range}"`);
        }
        if (m.name in allowed && !allowed[m.name].includes(dep)) {
          problems.push(
            `${m.name} -> ${dep} is not allowed. ${m.name} may depend on: ${allowed[m.name].join(", ") || "no workspace packages"}.`,
          );
        }
      }
    }
    edges.set(m.name, [...deps]);
  }

  // Cycle search (depth-first), reported once per cycle.
  const seen = new Set();
  const stack = [];
  const visit = (name) => {
    const at = stack.indexOf(name);
    if (at !== -1) {
      const cycle = [...stack.slice(at), name];
      const key = cycle.slice(0, -1).toSorted().join(",");
      if (!seen.has(key)) {
        seen.add(key);
        problems.push(`dependency cycle: ${cycle.join(" -> ")}`);
      }
      return;
    }
    stack.push(name);
    for (const next of edges.get(name) ?? []) visit(next);
    stack.pop();
  };
  for (const name of edges.keys()) visit(name);

  return problems;
}

/**
 * The package.json of every package under `packages` and `apps`. A folder with none is not a package, and is skipped:
 * switching branches leaves folders behind that hold only ignored files, such as `node_modules` or `dist`.
 */
export function readManifests(root) {
  return ["packages", "apps"].flatMap((group) =>
    readdirSync(join(root, group), { withFileTypes: true })
      .filter((e) => e.isDirectory() && existsSync(join(root, group, e.name, "package.json")))
      .map((e) => JSON.parse(readFileSync(join(root, group, e.name, "package.json"), "utf8"))),
  );
}

function main() {
  const root = fileURLToPath(new URL("..", import.meta.url));
  const problems = checkWorkspaceGraph(readManifests(root));
  if (problems.length > 0) {
    console.error(problems.join("\n"));
    process.exit(1);
  }
  console.log("workspace graph ok");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
