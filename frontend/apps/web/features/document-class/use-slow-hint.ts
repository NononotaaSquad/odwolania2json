import { useEffect, useState } from "react";

// True once a run identified by runKey has been active for longer than delayMs.
export function useSlowHint(
  active: boolean,
  runKey: number,
  delayMs: number
): boolean {
  const [slowRunKey, setSlowRunKey] = useState<number | null>(null);

  useEffect(() => {
    if (!active) return;
    const timer = window.setTimeout(() => {
      setSlowRunKey(runKey);
    }, delayMs);
    return () => {
      window.clearTimeout(timer);
    };
  }, [active, runKey, delayMs]);

  return active && slowRunKey === runKey;
}
