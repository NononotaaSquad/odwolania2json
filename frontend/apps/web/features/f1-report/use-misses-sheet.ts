import { useState } from "react";

import type { MissesTarget } from "./misses";

// The target outlives `open`, so the sheet keeps its content while it slides out.
export function useMissesSheet() {
  const [target, setTarget] = useState<MissesTarget | null>(null);
  const [open, setOpen] = useState(false);

  const show = (next: MissesTarget) => {
    setTarget(next);
    setOpen(true);
  };

  return { target, open, show, setOpen };
}
