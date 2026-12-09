/**
 * Guard for firestore.rules. There is no emulator test (it needs Java), so this cannot say the rules are right. It
 * catches the mistakes that are cheap to catch and expensive to ship: a rule that allows everything, a missing
 * default-deny, a typo that unbalances the file, and an allow rule that does not check who is asking.
 * The real check is docs/RULES-CHECKLIST.md, by hand, after every change.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const RULES = "firestore.rules";

/** The text with comments and string contents removed, so a bracket inside a string or a comment is not counted. */
function stripped(text) {
  return text
    .replace(/\/\/.*$/gm, "")
    .replace(/'(?:\\.|[^'\\])*'/g, "''")
    .replace(/"(?:\\.|[^"\\])*"/g, '""');
}

/** @returns {string[]} problems found in the rules text. */
export function checkRules(text) {
  const problems = [];
  const code = stripped(text);

  if (!/rules_version\s*=\s*'2'\s*;/.test(text))
    problems.push(`${RULES}: it must declare rules_version = '2';`);

  const pairs = { "{": "}", "(": ")", "[": "]" };
  const stack = [];
  for (const ch of code) {
    if (pairs[ch]) stack.push(pairs[ch]);
    else if (ch === "}" || ch === ")" || ch === "]") {
      if (stack.pop() !== ch) {
        problems.push(`${RULES}: brackets are not balanced (unexpected "${ch}")`);
        break;
      }
    }
  }
  if (stack.length > 0)
    problems.push(`${RULES}: brackets are not balanced (${stack.length} left open)`);

  const allows = [...code.matchAll(/allow\s+[a-z, ]+\s*:\s*if\s+([^;]*);/g)];
  if (allows.length === 0) problems.push(`${RULES}: it has no allow rules at all`);
  for (const [whole, condition] of allows) {
    const cond = condition.trim();
    if (cond === "true") problems.push(`${RULES}: "${whole.trim()}" allows everyone`);
    if (
      cond !== "false" &&
      !/isOwner\(|isUser\(|signedIn\(\)|shareOwner\(|activeViewer\(|request\.auth/.test(cond)
    ) {
      problems.push(`${RULES}: "${whole.trim().slice(0, 70)}" never checks who is asking`);
    }
  }

  const last = code.trimEnd();
  if (
    !/match\s*\/\{document=\*\*\}\s*\{\s*allow\s+read,\s*write\s*:\s*if\s+false\s*;\s*\}\s*\}\s*\}$/.test(
      last,
    )
  ) {
    problems.push(
      `${RULES}: the last rule must be the default deny: match /{document=**} { allow read, write: if false; }`,
    );
  }
  return problems;
}

const isMain = process.argv[1] === fileURLToPath(import.meta.url);
if (isMain) {
  const problems = checkRules(readFileSync(new URL(`../${RULES}`, import.meta.url), "utf8"));
  if (problems.length > 0) {
    console.error(problems.join("\n"));
    process.exit(1);
  }
  console.log("rules ok");
}
