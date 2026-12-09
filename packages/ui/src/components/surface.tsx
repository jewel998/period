import { cx } from "@period/components/utils/cx";
import type { ComponentPropsWithoutRef } from "react";

/** A flat, hairline-bordered container. Children that sit on its padding edge use `surface-inner`. */
export function Surface({ className, ...props }: ComponentPropsWithoutRef<"section">) {
  return <section className={cx("surface", className)} {...props} />;
}
