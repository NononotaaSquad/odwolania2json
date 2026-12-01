import type {
  CompareF1ReportsParams,
  FieldF1ComparisonResponse,
} from "@/lib/api/generated/model";

import {
  formatClassVersion,
  formatDateTime,
  formatFieldLabel,
} from "./f1-format";

export type DeltaTone = "gain" | "loss" | "none";

export interface ComparisonChartRow {
  key: string;
  label: string;
  first: number | null;
  second: number | null;
}

export interface ComparedRun {
  classVersion: number;
  ranAt: string | null | undefined;
}

type SearchParamValue = string | string[] | undefined;

function single(value: SearchParamValue): string | null {
  const raw = Array.isArray(value) ? value[0] : value;
  if (raw === undefined) return null;
  const trimmed = raw.trim();
  return trimmed === "" ? null : trimmed;
}

export function parseComparisonParams(
  searchParams: Readonly<Record<string, SearchParamValue>>
): CompareF1ReportsParams | null {
  const firstF1ReportId = single(searchParams.firstF1ReportId);
  const secondF1ReportId = single(searchParams.secondF1ReportId);
  const documentClassId = single(searchParams.documentClassId);
  if (
    firstF1ReportId === null ||
    secondF1ReportId === null ||
    documentClassId === null
  ) {
    return null;
  }
  return { firstF1ReportId, secondF1ReportId, documentClassId };
}

// Rounded so float noise (0.93 - 0.71) does not reorder equal changes.
export function f1Delta(
  first: number | null | undefined,
  second: number | null | undefined
): number | null {
  if (
    first === null ||
    first === undefined ||
    second === null ||
    second === undefined ||
    !Number.isFinite(first) ||
    !Number.isFinite(second)
  ) {
    return null;
  }
  return Math.round((second - first) * 10000) / 10000;
}

export function deltaTone(delta: number | null): DeltaTone {
  if (delta === null) return "none";
  const rounded = Math.round(delta * 100) / 100;
  if (rounded > 0) return "gain";
  if (rounded < 0) return "loss";
  return "none";
}

function fieldLabel(field: FieldF1ComparisonResponse): string {
  return formatFieldLabel(field.fieldName, field.dataClassName);
}

export function sortFieldsByChange(
  fields: readonly FieldF1ComparisonResponse[]
): FieldF1ComparisonResponse[] {
  return [...fields].sort((a, b) => {
    const deltaA = f1Delta(a.firstF1, a.secondF1);
    const deltaB = f1Delta(b.firstF1, b.secondF1);
    if (deltaA !== null && deltaB !== null) {
      const difference = Math.abs(deltaB) - Math.abs(deltaA);
      if (difference !== 0) return difference;
    } else if (deltaA !== null) {
      return -1;
    } else if (deltaB !== null) {
      return 1;
    }
    return fieldLabel(a).localeCompare(fieldLabel(b), "pl");
  });
}

export function toChartRows(
  fields: readonly FieldF1ComparisonResponse[]
): ComparisonChartRow[] {
  return fields.map((field) => ({
    key: `${field.dataClassName ?? ""}:${field.fieldName}`,
    label: fieldLabel(field),
    first: field.firstF1 ?? null,
    second: field.secondF1 ?? null,
  }));
}

export function chartHeight(fieldCount: number): number {
  return Math.max(1, fieldCount) * 40 + 56;
}

function describeRun(run: ComparedRun): string {
  const version = formatClassVersion(run.classVersion);
  if (run.ranAt === null || run.ranAt === undefined) return version;
  return `${version} z ${formatDateTime(run.ranAt)}`;
}

export function comparisonMeta(
  first: ComparedRun,
  second: ComparedRun
): string {
  return `${describeRun(first)} i ${describeRun(second)}`;
}
