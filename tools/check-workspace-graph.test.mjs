import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";

import { checkWorkspaceGraph, readManifests } from "./check-workspace-graph.mjs";

const pkg = (name, deps = []) => ({
  name,
  dependencies: Object.fromEntries(deps.map((d) => [d, "workspace:*"])),
});

const ALLOWED = { a: [], b: ["a"], c: ["b", "a"], d: ["a"] };

describe("workspace graph", () => {
  it("accepts a layered graph", () => {
    assert.deepEqual(
      checkWorkspaceGraph([pkg("a"), pkg("b", ["a"]), pkg("c", ["b"])], ALLOWED),
      [],
    );
  });

  it("rejects a dependency the table does not allow", () => {
    const problems = checkWorkspaceGraph(
      [pkg("a"), pkg("d", ["a"]), pkg("b", ["a", "d"])],
      ALLOWED,
    );
    assert.ok(
      problems.some((p) => p.includes("b -> d is not allowed")),
      JSON.stringify(problems),
    );
  });

  it("rejects a cycle even when every edge is individually allowed", () => {
    const loose = { a: ["b"], b: ["a"] };
    const problems = checkWorkspaceGraph([pkg("a", ["b"]), pkg("b", ["a"])], loose);
    assert.ok(
      problems.some((p) => p.startsWith("dependency cycle: ")),
      JSON.stringify(problems),
    );
  });

  it("reports a three-package cycle once", () => {
    const loose = { a: ["b"], b: ["c"], c: ["a"] };
    const problems = checkWorkspaceGraph(
      [pkg("a", ["b"]), pkg("b", ["c"]), pkg("c", ["a"])],
      loose,
    );
    assert.equal(problems.filter((p) => p.startsWith("dependency cycle")).length, 1);
  });

  it("rejects packages missing from the layer table", () => {
    const problems = checkWorkspaceGraph([pkg("a"), pkg("zzz")], ALLOWED);
    assert.ok(problems.some((p) => p.includes("zzz: not in the layer table")));
  });

  it("requires workspace: ranges between packages", () => {
    const problems = checkWorkspaceGraph(
      [pkg("a"), { name: "b", dependencies: { a: "^1.0.0" } }],
      ALLOWED,
    );
    assert.ok(problems.some((p) => p.includes("must use a workspace: range")));
  });

  it("ignores third-party dependencies", () => {
    assert.deepEqual(
      checkWorkspaceGraph([{ name: "a", dependencies: { react: "^19.0.0" } }], ALLOWED),
      [],
    );
  });
});

describe("reading the manifests", () => {
  it("skips a folder with no package.json, such as one left behind by a branch switch", () => {
    const root = mkdtempSync(join(tmpdir(), "graph-"));
    try {
      mkdirSync(join(root, "packages", "real"), { recursive: true });
      writeFileSync(
        join(root, "packages", "real", "package.json"),
        JSON.stringify({ name: "real" }),
      );
      mkdirSync(join(root, "packages", "left-over", "node_modules"), { recursive: true });
      mkdirSync(join(root, "apps"), { recursive: true });
      assert.deepEqual(
        readManifests(root).map((m) => m.name),
        ["real"],
      );
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
