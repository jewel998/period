import type { DocData, DocValue } from "../types/doc-store.ts";
import { isMap } from "./doc-value.ts";
import { isFieldOp } from "./field-op.ts";

/**
 * What a document holds after a change is merged into it, the way Firestore does it: a named field replaces the
 * old one, a map is merged field by field, a list is replaced whole, `increment` adds to the number already
 * there, and `remove` takes the field away. Neither input is changed. The in-memory store and the tests use it.
 */
export function mergeDoc(existing: DocData | null, patch: DocData): DocData {
  const result: Record<string, DocValue> = { ...existing };
  for (const [field, value] of Object.entries(patch)) {
    const current = result[field];
    if (isFieldOp(value)) {
      if (value.fieldOp === "remove") delete result[field];
      else result[field] = (typeof current === "number" ? current : 0) + value.by;
    } else if (isMap(value)) {
      result[field] = mergeDoc(isMap(current) ? current : null, value);
    } else {
      result[field] = value;
    }
  }
  return result;
}

/**
 * Two changes to the same document, joined into one that does what both would do in order. Used to hold changes
 * for a moment before writing them, so a burst of taps is one write. A field removed and then set again in the
 * same burst is written as the new value, merged into whatever is stored, so a caller that removes a map and
 * sets it again should send the whole map.
 */
export function joinPatches(first: DocData, second: DocData): DocData {
  const result: Record<string, DocValue> = { ...first };
  for (const [field, value] of Object.entries(second)) {
    const current = result[field];
    result[field] = isMap(value) && isMap(current) ? joinPatches(current, value) : value;
  }
  return result;
}
