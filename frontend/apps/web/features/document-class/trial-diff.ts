import type {
  ClassTrialPageRangeResponse,
  ClassTrialResponse,
  ExtractedValueResponse,
} from "@/lib/api/generated/model";

export interface TrialRun {
  fileKey: string;
  result: ClassTrialResponse;
}

export interface TrialRuns {
  previous: TrialRun | null;
  latest: TrialRun | null;
}

export const NO_TRIAL_RUNS: TrialRuns = { previous: null, latest: null };

export interface TrialValueView {
  key: string;
  extractedValue: ExtractedValueResponse;
  changed: boolean;
  previousValue: string | null;
}

export interface TrialRangeView {
  key: string;
  pageRange: ClassTrialPageRangeResponse;
  values: TrialValueView[];
}

export interface TrialComparison {
  ranges: TrialRangeView[];
  changedCount: number;
  comparedWithPrevious: boolean;
}

export function trialFileKey(
  file: Pick<File, "name" | "size" | "lastModified">
): string {
  return `${file.name}:${String(file.size)}:${String(file.lastModified)}`;
}

// A new run is compared only with the previous run of the same file.
export function nextTrialRuns(runs: TrialRuns, run: TrialRun): TrialRuns {
  return {
    previous: runs.latest?.fileKey === run.fileKey ? runs.latest : null,
    latest: run,
  };
}

export function normalizeValue(
  value: string | null | undefined
): string | null {
  const text = (value ?? "").trim();
  return text === "" ? null : text;
}

export function pageRangeKey(
  pageRange: Pick<ClassTrialPageRangeResponse, "firstPage" | "lastPage">
): string {
  return `${String(pageRange.firstPage)}-${String(pageRange.lastPage)}`;
}

interface KeyedValue {
  key: string;
  value: ExtractedValueResponse;
}

function keyValues(
  rangeKey: string,
  values: readonly ExtractedValueResponse[]
): KeyedValue[] {
  const occurrences = new Map<string, number>();
  return values.map((value) => {
    const base = `${rangeKey}|${value.dataClassName ?? ""}|${String(value.itemIndex)}|${value.fieldName}`;
    const occurrence = occurrences.get(base) ?? 0;
    occurrences.set(base, occurrence + 1);
    return { key: `${base}#${String(occurrence)}`, value };
  });
}

export function diffTrialResults(
  previous: ClassTrialResponse | null,
  current: ClassTrialResponse
): TrialComparison {
  const previousValues = new Map<string, string | null>();
  if (previous !== null) {
    for (const range of previous.pageRanges) {
      for (const { key, value } of keyValues(
        pageRangeKey(range),
        range.extractedValues
      )) {
        previousValues.set(key, normalizeValue(value.value));
      }
    }
  }

  let changedCount = 0;
  const ranges = current.pageRanges.map((range) => {
    const rangeKey = pageRangeKey(range);
    const values = keyValues(rangeKey, range.extractedValues).map(
      ({ key, value }) => {
        const currentValue = normalizeValue(value.value);
        const previousValue = previousValues.get(key) ?? null;
        const changed = previous !== null && previousValue !== currentValue;
        if (changed) changedCount += 1;
        return {
          key,
          extractedValue: value,
          changed,
          previousValue: changed ? previousValue : null,
        };
      }
    );
    return { key: rangeKey, pageRange: range, values };
  });

  return { ranges, changedCount, comparedWithPrevious: previous !== null };
}

export function requiredFieldNames(
  fields: readonly { name: string; required: boolean }[]
): Set<string> {
  return new Set(
    fields.filter((field) => field.required).map((field) => field.name.trim())
  );
}

// Only the class's own Fields are known here; Data Class Fields carry no Required flag.
export function isRequiredEmpty(
  value: ExtractedValueResponse,
  requiredNames: ReadonlySet<string>
): boolean {
  return (
    (value.dataClassName ?? null) === null &&
    requiredNames.has(value.fieldName) &&
    normalizeValue(value.value) === null
  );
}

export function formatExtractedValueLabel(
  value: ExtractedValueResponse
): string {
  const dataClassName = value.dataClassName ?? null;
  return dataClassName === null
    ? value.fieldName
    : `${dataClassName} · ${String(value.itemIndex)} · ${value.fieldName}`;
}
