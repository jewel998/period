import { cx } from "@period/components/utils/cx";
import type { ButtonProps } from "react-aria-components";
import { Button } from "react-aria-components";

import type { IconName } from "../constants/icon-paths.ts";
import { Icon } from "./icon.tsx";
import { Tooltip } from "./tooltip.tsx";

type IconButtonProps = Omit<ButtonProps, "children" | "aria-label"> & {
  icon: IconName;
  /** What the button does, as a full phrase ("Add a friend", not "Add"). Required: an icon has no name. */
  label: string;
  variant?: "plain" | "solid";
};

const base =
  "inline-grid size-11 shrink-0 cursor-pointer place-items-center rounded-full outline-brand transition duration-100 ease-linear focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50";
const variants = {
  plain: "bg-primary text-secondary ring-1 ring-primary ring-inset hover:bg-primary_hover",
  solid: "bg-brand-solid text-white hover:bg-brand-solid_hover",
} as const;

/** A 44 pixel round button that shows only an icon. The label is its accessible name and its tooltip. */
export function IconButton({
  icon,
  label,
  variant = "plain",
  className,
  ...props
}: IconButtonProps) {
  return (
    <Tooltip text={label} className="inline-flex shrink-0">
      <Button
        aria-label={label}
        className={cx(
          base,
          variants[variant],
          typeof className === "string" ? className : undefined,
        )}
        {...props}
      >
        <Icon name={icon} />
      </Button>
    </Tooltip>
  );
}
