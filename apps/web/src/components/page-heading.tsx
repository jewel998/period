import type { ComponentProps } from "react";

/**
 * A screen's title. Focus moves here after every navigation (`use-route-focus`), so it is focusable
 * from code but not from the Tab key.
 */
export function PageHeading({ children, ...props }: ComponentProps<"h1">) {
  return (
    <h1
      data-page-heading
      tabIndex={-1}
      className="font-display text-display-md text-primary outline-none"
      {...props}
    >
      {children}
    </h1>
  );
}
