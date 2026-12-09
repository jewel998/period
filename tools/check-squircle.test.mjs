import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { checkBaseRule, checkCornerShapes, run } from "./check-squircle.mjs";

describe("squircle gate", () => {
  it("accepts the base rule", () => {
    const css =
      "@layer base {\n  *,\n  ::before,\n  ::after,\n  ::backdrop {\n    corner-shape: squircle;\n  }\n}";
    assert.deepEqual(checkBaseRule(css), []);
  });

  it("reports a missing base rule", () => {
    assert.equal(checkBaseRule("html { color: red; }").length, 1);
    assert.equal(checkBaseRule("*, ::before, ::after { corner-shape: round; }").length, 1);
  });

  it("allows squircle and a custom property, in any corner form", () => {
    for (const text of [
      "a { corner-shape: squircle; }",
      "a { corner-top-left-shape: squircle; }",
      "a { corner-shape: var(--shape); }",
      "a { corner-shape: squircle !important; }",
    ]) {
      assert.deepEqual(checkCornerShapes("a.css", text), [], text);
    }
  });

  it("rejects every other shape, including round and bevel", () => {
    for (const shape of ["round", "bevel", "scoop", "notch", "square", "superellipse(4)", "none"]) {
      assert.equal(checkCornerShapes("a.css", `a { corner-shape: ${shape}; }`).length, 1, shape);
    }
  });

  it("holds for the whole repository right now", () => {
    assert.deepEqual(run(), []);
  });
});
