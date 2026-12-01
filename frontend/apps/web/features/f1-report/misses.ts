import type {
  MissResponse,
  MissResponseKind,
  MissResponseMarker,
} from "@/lib/api/generated/model";

import { EMPTY_VALUE } from "./f1-format";

export interface MissesTarget {
  f1ReportId: string;
  documentClassId: string;
  documentClassName: string;
  fieldName: string;
  dataClassName: string | null;
  versionLabel: string | null;
}

export type MarkerTone = "warning" | "destructive";

const KIND_LABELS: Record<MissResponseKind, string> = {
  WRONG_VALUE: "Błędna wartość",
  MISSING_VALUE: "Brak wartości",
  EXTRA_VALUE: "Nadmiarowa wartość",
};

export function missKindLabel(kind: MissResponseKind): string {
  return KIND_LABELS[kind];
}

export function missMarkerLabel(
  marker: MissResponseMarker | undefined
): string | null {
  if (marker === "MISCLASSIFIED") return "błędna klasyfikacja";
  if (marker === "FAILED") return "nieudany";
  return null;
}

export function missMarkerTone(
  marker: MissResponseMarker | undefined
): MarkerTone | null {
  if (marker === "MISCLASSIFIED") return "warning";
  if (marker === "FAILED") return "destructive";
  return null;
}

export function formatQuotedValue(value: string | null | undefined): string {
  if (value === null || value === undefined || value.trim() === "") {
    return EMPTY_VALUE;
  }
  return `„${value}”`;
}

// Misses are queried by field name; Data Class fields can share a name, so the Data Class narrows them.
export function filterMissesForField(
  misses: readonly MissResponse[],
  dataClassName: string | null
): MissResponse[] {
  return misses.filter(
    (miss) => (miss.dataClassName ?? null) === dataClassName
  );
}

export function missesSheetTitle(
  fieldLabel: string,
  documentClassName: string
): string {
  return `Rozbieżności: ${fieldLabel} (${documentClassName})`;
}
