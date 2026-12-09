import type { DocValue, FieldOp } from "../types/doc-store.ts";

export function increment(by: number): FieldOp {
  return { fieldOp: "increment", by };
}

export function remove(): FieldOp {
  return { fieldOp: "remove" };
}

export function isFieldOp(value: DocValue | undefined): value is FieldOp {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    "fieldOp" in value &&
    (value.fieldOp === "increment" || value.fieldOp === "remove")
  );
}
