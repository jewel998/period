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
  /** The action is running. The icon is replaced by a spinner and the button ignores presses until it is done. */
  isLoading?: boolean;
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
  isLoading = false,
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
        aria-busy={isLoading ? true : undefined}
        {...props}
        {...(isLoading ? { onPress: undefined } : {})}
      >
        {isLoading ? (
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="size-5.5">
            <circle className="stroke-current opacity-30" cx="10" cy="10" r="8" strokeWidth="2" />
            <circle
              className="origin-center animate-spin stroke-current"
              cx="10"
              cy="10"
              r="8"
              strokeWidth="2"
              strokeDasharray="12.5 50"
              strokeLinecap="round"
            />
          </svg>
        ) : (
          <Icon name={icon} />
        )}
      </Button>
    </Tooltip>
  );
}
