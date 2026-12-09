import { Trans, useLingui } from "@lingui/react/macro";
import { Button } from "@period/components/base/buttons/button";
import { cx } from "@period/components/utils/cx";
import type { ReactNode } from "react";
import { useRef, useState } from "react";

export type Step = {
  id: string;
  /** Shown above the step and read out when it opens. */
  title: string;
  content: ReactNode;
  /** `false` keeps Next off until the step is answered. Steps can be left unanswered when this is left out. */
  canContinue?: boolean;
};

type StepperProps = {
  /** Names the whole flow for a screen reader, for example "Your cycle". */
  label: string;
  steps: readonly Step[];
  /** The last step's button, for example "Save". */
  finishLabel: string;
  onFinish: () => void;
  /** Stops the last step from finishing, for example while the answers are not valid. */
  isFinishDisabled?: boolean;
  /** A line under the last step's button, for example "Saved". Announced politely. */
  status?: string;
  className?: string;
};

/**
 * A long form made into short steps: one idea at a time, a progress bar with the step's name, and Back and
 * Next. Every step keeps its answers when she goes back, because the content lives in the parent. The title
 * of each new step takes focus, so a screen reader starts reading from it. Nothing is lost by stepping back.
 */
export function Stepper({
  label,
  steps,
  finishLabel,
  onFinish,
  isFinishDisabled = false,
  status,
  className,
}: StepperProps) {
  const { t } = useLingui();
  const [index, setIndex] = useState(0);
  const title = useRef<HTMLHeadingElement>(null);
  const step = steps[index];
  const last = index === steps.length - 1;

  const go = (next: number) => {
    setIndex(next);
    // The new title is rendered by the time the browser paints, so focus it on the next frame.
    requestAnimationFrame(() => title.current?.focus());
  };

  if (!step) return null;
  return (
    <section aria-label={label} className={cx("flex flex-col gap-4", className)}>
      <div className="flex flex-col gap-2">
        <ol aria-label={t`Steps`} className="flex gap-1.5">
          {steps.map((s, i) => (
            <li
              key={s.id}
              aria-current={i === index ? "step" : undefined}
              className={cx(
                "h-1.5 flex-1 rounded-full",
                i <= index ? "bg-brand-solid" : "bg-tertiary",
              )}
            >
              <span className="sr-only">{s.title}</span>
            </li>
          ))}
        </ol>
        <p className="text-sm text-tertiary">
          <Trans>
            Step {index + 1} of {steps.length}
          </Trans>
        </p>
        <h2
          ref={title}
          tabIndex={-1}
          className="font-display text-display-xs text-primary outline-none"
        >
          {step.title}
        </h2>
      </div>

      <div className="flex flex-col gap-4">{step.content}</div>

      <div className="flex gap-3">
        {index > 0 && (
          <Button type="button" size="lg" color="secondary" onPress={() => go(index - 1)}>
            <Trans>Back</Trans>
          </Button>
        )}
        {last ? (
          <Button
            type="button"
            size="lg"
            className="flex-1"
            isDisabled={isFinishDisabled}
            onPress={onFinish}
          >
            {finishLabel}
          </Button>
        ) : (
          <Button
            type="button"
            size="lg"
            className="flex-1"
            isDisabled={step.canContinue === false}
            onPress={() => go(index + 1)}
          >
            <Trans>Next</Trans>
          </Button>
        )}
      </div>
      {last && <output className="block min-h-5 text-sm text-tertiary">{status ?? ""}</output>}
    </section>
  );
}
