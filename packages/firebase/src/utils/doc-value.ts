import type { DocData, DocValue } from "../types/doc-store.ts";
import { isFieldOp } from "./field-op.ts";

/** `Array.isArray` does not narrow a read-only list, so this does. */
export function isList(value: DocValue | undefined): value is readonly DocValue[] {
  return Array.isArray(value);
}

/** A map of named fields, as opposed to a list, a plain value or a field change. */
export function isMap(value: DocValue | undefined): value is DocData {
  return typeof value === "object" && value !== null && !isList(value) && !isFieldOp(value);
}
