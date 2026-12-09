import { cx } from "@period/components/utils/cx";

type SkeletonProps = {
  /** Its size and shape, the same as what will replace it, so nothing moves when that arrives. */
  className?: string;
};

/**
 * A shimmering placeholder for something that is loading. It says nothing to a screen reader: the area it sits in is
 * marked busy with a word for it, and this is only the picture of the content to come.
 */
export function Skeleton({ className }: SkeletonProps) {
  return <div aria-hidden="true" className={cx("skeleton rounded-lg", className)} />;
}
