import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";

import type { FieldRequestValueType } from "@/lib/api/generated/model";

import { VALUE_TYPE_LABELS, VALUE_TYPES } from "./document-class-format";

export function ValueTypeSelect({
  value,
  onChange,
  label,
  disabled = false,
}: {
  value: FieldRequestValueType;
  onChange: (value: FieldRequestValueType) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <Select
      value={value}
      items={VALUE_TYPE_LABELS}
      disabled={disabled}
      onValueChange={(next) => {
        if (next !== null) onChange(next);
      }}
    >
      <SelectTrigger size="sm" aria-label={label} className="w-28">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {VALUE_TYPES.map((valueType) => (
          <SelectItem key={valueType} value={valueType}>
            {VALUE_TYPE_LABELS[valueType]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
