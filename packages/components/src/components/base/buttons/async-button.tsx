"use client";

import { useEffect, useRef, useState } from "react";

import { Button, type ButtonProps } from "@period/components/base/buttons/button";

type AsyncButtonProps = Omit<ButtonProps, "onPress"> & {
  /**
   * What the button does. When it returns a promise, the button shows a spinner and ignores presses until the promise
   * settles, so a slow action never looks like a frozen screen or gets sent twice. Anything else runs as usual.
   */
  onPress: () => unknown;
};

/**
 * A `Button` that shows its own loading state while its action is running. The spinner replaces the label without
 * changing the button's size, so nothing around it moves.
 */
export function AsyncButton({ onPress, isLoading, ...props }: AsyncButtonProps) {
  const [running, setRunning] = useState(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  function press() {
    if (running) return;
    const result = onPress();
    if (!(result instanceof Promise)) return;
    setRunning(true);
    // A failed action is the caller's to report. The button only has to stop spinning.
    void result
      .catch(() => undefined)
      .finally(() => {
        if (mounted.current) setRunning(false);
      });
  }

  return <Button {...props} isLoading={isLoading || running} onPress={press} />;
}
