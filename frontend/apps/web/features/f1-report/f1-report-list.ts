import type {
  CompareF1ReportsParams,
  F1ReportSummaryResponse,
} from "@/lib/api/generated/model";

export interface ComparisonCandidate {
  first: F1ReportSummaryResponse;
  second: F1ReportSummaryResponse;
  documentClassName: string;
}

function timeOf(iso: string): number {
  const time = Date.parse(iso);
  return Number.isNaN(time) ? 0 : time;
}

export function sortReportsNewestFirst(
  reports: readonly F1ReportSummaryResponse[]
): F1ReportSummaryResponse[] {
  return [...reports].sort((a, b) => timeOf(b.ranAt) - timeOf(a.ranAt));
}

export function toggleSelection(
  selectedIds: readonly string[],
  id: string
): string[] {
  return selectedIds.includes(id)
    ? selectedIds.filter((selectedId) => selectedId !== id)
    : [...selectedIds, id];
}

function selectedReports(
  reports: readonly F1ReportSummaryResponse[],
  selectedIds: readonly string[]
): F1ReportSummaryResponse[] {
  return reports.filter((report) => selectedIds.includes(report.id));
}

// The older run goes first, so the comparison reads from old to new.
export function comparisonCandidate(
  reports: readonly F1ReportSummaryResponse[],
  selectedIds: readonly string[]
): ComparisonCandidate | null {
  const selected = selectedReports(reports, selectedIds);
  if (selected.length !== 2) return null;
  const [a, b] = selected;
  if (a === undefined || b === undefined) return null;
  const name = a.chosenDocumentClassName?.trim() ?? "";
  const otherName = b.chosenDocumentClassName?.trim() ?? "";
  if (name === "" || name !== otherName) return null;
  return timeOf(a.ranAt) <= timeOf(b.ranAt)
    ? { first: a, second: b, documentClassName: name }
    : { first: b, second: a, documentClassName: name };
}

export function countReports(count: number): string {
  const lastDigit = count % 10;
  const lastTwoDigits = count % 100;
  let noun = "raportów";
  if (count === 1) noun = "raport";
  else if (
    lastDigit >= 2 &&
    lastDigit <= 4 &&
    (lastTwoDigits < 12 || lastTwoDigits > 14)
  ) {
    noun = "raporty";
  }
  return `${String(count)} ${noun}`;
}

export function selectionHint(
  reports: readonly F1ReportSummaryResponse[],
  selectedIds: readonly string[]
): string {
  const count = selectedReports(reports, selectedIds).length;
  if (count === 0) {
    return "Zaznacz dwa raporty tej samej klasy dokumentu, aby porównać jej wersje.";
  }
  if (count === 1) {
    return "Zaznaczono 1 raport. Zaznacz jeszcze jeden raport tej samej klasy dokumentu.";
  }
  if (count > 2) {
    return `Zaznaczono ${countReports(count)}. Porównać można dokładnie dwa raporty.`;
  }
  const candidate = comparisonCandidate(reports, selectedIds);
  return candidate === null
    ? "Zaznaczone raporty nie dotyczą tej samej klasy dokumentu. Porównać można tylko dwa raporty jednej klasy."
    : `Zaznaczono 2 raporty klasy ${candidate.documentClassName}.`;
}

export function buildComparisonQuery(params: CompareF1ReportsParams): string {
  return new URLSearchParams({
    firstF1ReportId: params.firstF1ReportId,
    secondF1ReportId: params.secondF1ReportId,
    documentClassId: params.documentClassId,
  }).toString();
}
