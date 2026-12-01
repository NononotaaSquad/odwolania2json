"use client";

import { cn } from "@workspace/ui/lib/utils";
import { animate, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";

import { formatF1 } from "./f1-format";

// Counts up with the Polish decimal comma, which the vendored CountUp cannot format.
export function AnimatedF1({
  from,
  to,
  durationMs,
  className,
}: {
  from: number;
  to: number;
  durationMs: number;
  className?: string;
}) {
  const valueRef = useRef<HTMLSpanElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const node = valueRef.current;
    if (node === null) return undefined;
    if (reduceMotion === true || from === to) {
      node.textContent = formatF1(to);
      return undefined;
    }
    const controls = animate(from, to, {
      duration: durationMs / 1000,
      ease: "easeOut",
      onUpdate: (latest) => {
        node.textContent = formatF1(latest);
      },
    });
    return () => {
      controls.stop();
    };
  }, [from, to, durationMs, reduceMotion]);

  return (
    <span className={cn("tabular-nums", className)}>
      <span ref={valueRef} aria-hidden="true">
        {formatF1(from)}
      </span>
      <span className="sr-only">{formatF1(to)}</span>
    </span>
  );
}
