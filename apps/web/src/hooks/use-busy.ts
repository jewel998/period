import { useEffect, useRef, useState } from "react";

/**
 * Runs one action at a time for a group of buttons and says which is running, so that one shows a spinner and the
 * others wait. It forgets the action when it finishes or when the screen goes away. A failure is the action's to report.
 */
export function useBusy() {
  const [busy, setBusy] = useState<string | null>(null);
  const running = useRef(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  async function run(key: string, action: () => unknown): Promise<void> {
    if (running.current) return;
    running.current = true;
    setBusy(key);
    try {
      await action();
    } catch {
      // The action reports its own failure.
    } finally {
      running.current = false;
      if (mounted.current) setBusy(null);
    }
  }

  return { busy, run };
}
