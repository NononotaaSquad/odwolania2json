import { Button } from "@workspace/ui/components/button";
import { cn } from "@workspace/ui/lib/utils";
import { useState } from "react";

import type { EvidenceResponse } from "@/lib/api/generated/model";

import {
  formatConfidence,
  formatPage,
  formatQuote,
  isLongQuote,
} from "./document-class-format";

export function TrialEvidence({ evidence }: { evidence: EvidenceResponse }) {
  const [expanded, setExpanded] = useState(false);
  const long = isLongQuote(evidence.sourceQuote);

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-3 text-xs text-muted-foreground tabular-nums">
        <span>{formatPage(evidence.sourcePage)}</span>
        <span>Pewność {formatConfidence(evidence.confidence)}</span>
      </div>
      <blockquote
        className={cn(
          "border-l-2 border-border bg-muted px-3 py-1.5 text-sm",
          long && !expanded && "line-clamp-2"
        )}
      >
        {formatQuote(evidence.sourceQuote)}
      </blockquote>
      {long ? (
        <Button
          type="button"
          variant="link"
          size="xs"
          className="self-start px-0"
          aria-expanded={expanded}
          onClick={() => {
            setExpanded((current) => !current);
          }}
        >
          {expanded ? "Zwiń" : "Pokaż całość"}
        </Button>
      ) : null}
    </div>
  );
}
