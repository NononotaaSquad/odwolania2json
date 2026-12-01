import {
  ToggleGroup,
  ToggleGroupItem,
} from "@workspace/ui/components/toggle-group";
import { Check, X } from "lucide-react";

import type { Decision } from "./suggestion-review";
import { decisionFromToggle } from "./suggestion-review";

export function DecisionToggle({
  value,
  onChange,
  label,
}: {
  value: Decision;
  onChange: (decision: Decision) => void;
  label: string;
}) {
  return (
    <ToggleGroup
      aria-label={label}
      variant="outline"
      size="sm"
      spacing={0}
      value={value === null ? [] : [value]}
      onValueChange={(values) => {
        onChange(decisionFromToggle(values));
      }}
    >
      <ToggleGroupItem
        value="accepted"
        className="aria-pressed:bg-success-muted aria-pressed:text-success"
      >
        <Check aria-hidden="true" />
        Akceptuj
      </ToggleGroupItem>
      <ToggleGroupItem
        value="rejected"
        className="aria-pressed:bg-destructive/10 aria-pressed:text-destructive"
      >
        <X aria-hidden="true" />
        Odrzuć
      </ToggleGroupItem>
    </ToggleGroup>
  );
}
