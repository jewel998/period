import type { ReactNode } from "react";

/**
 * The face of a choice that is only words, for `OptionGrid`. It has its own light panel, so an option that
 * is not chosen still looks like something to tap.
 */
export function TextOption({ children }: { children: ReactNode }) {
  return (
    <span className="grid min-h-11 w-full place-items-center rounded-lg bg-primary px-1.5 py-2 text-center text-sm text-primary ring-1 ring-secondary ring-inset">
      {children}
    </span>
  );
}
