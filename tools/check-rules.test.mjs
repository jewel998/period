import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import { checkRules } from "./check-rules.mjs";

const good = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isOwner(uid) { return request.auth != null && request.auth.uid == uid; }
    match /users/{uid}/settings/{docId} {
      allow read: if isOwner(uid);
    }
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
`;

test("the real rules file passes", () => {
  const text = readFileSync(new URL("../firestore.rules", import.meta.url), "utf8");
  assert.deepEqual(checkRules(text), []);
});

test("a small good file passes", () => {
  assert.deepEqual(checkRules(good), []);
});

test("it refuses an allow-everything rule", () => {
  const bad = good.replace("allow read: if isOwner(uid);", "allow read: if true;");
  assert.ok(checkRules(bad).some((p) => p.includes("allows everyone")));
});

test("it refuses an allow rule that never checks who is asking", () => {
  const bad = good.replace("allow read: if isOwner(uid);", "allow read: if request.time != null;");
  assert.ok(checkRules(bad).some((p) => p.includes("never checks who is asking")));
});

test("it refuses a file with no default deny at the end", () => {
  const bad = good.replace("allow read, write: if false;", "allow read: if false;");
  assert.ok(checkRules(bad).some((p) => p.includes("default deny")));
});

test("it refuses unbalanced brackets, and ignores brackets in strings and comments", () => {
  assert.ok(
    checkRules(good.replace("documents {", "documents")).some((p) => p.includes("balanced")),
  );
  const tricky = good
    .replace("function isOwner", "// a ) in a comment\n    function isOwner")
    .replace("uid; }", "uid && ')' == ')'; }");
  assert.deepEqual(checkRules(tricky), []);
});

test("it refuses a file without the rules version", () => {
  assert.ok(
    checkRules(good.replace("rules_version = '2';", "")).some((p) => p.includes("rules_version")),
  );
});
