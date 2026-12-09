import { cx } from "@period/components/utils/cx";
import type { SVGProps } from "react";

import { ICON_PATHS, type IconName } from "../constants/icon-paths.ts";

type IconProps = Omit<SVGProps<SVGSVGElement>, "name" | "children"> & {
  name: IconName;
  /** Tints the inside of closed shapes, such as the drops of the flow icons. */
  filled?: boolean;
};

/**
 * A line icon. It is always hidden from screen readers: the control around it carries the name, so
 * an icon on its own never needs one. For a control that is only an icon, use `IconButton`.
 */
export function Icon({ name, className, filled = false, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      fillOpacity={filled ? 0.25 : undefined}
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={cx("size-5.5 shrink-0", className)}
      {...props}
    >
      {ICON_PATHS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
