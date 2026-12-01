import type {
  DocumentClassResponse,
  DocumentClassResponseStatus,
  FieldRequestValueType,
} from "@/lib/api/generated/model";

export const UI_LOCALE = "pl-PL";

export const DOCUMENT_CLASS_STATUS_LABELS: Record<
  DocumentClassResponseStatus,
  string
> = {
  DRAFT: "Wersja robocza",
  ACTIVE: "Aktywna",
  ARCHIVED: "Zarchiwizowana",
};

export const VALUE_TYPES: readonly FieldRequestValueType[] = [
  "TEXT",
  "DATE",
  "AMOUNT",
  "NIP",
];

export const VALUE_TYPE_LABELS: Record<FieldRequestValueType, string> = {
  TEXT: "tekst",
  DATE: "data",
  AMOUNT: "kwota",
  NIP: "NIP",
};

export const QUOTE_PREVIEW_LENGTH = 140;

const STATUS_ORDER: Record<DocumentClassResponseStatus, number> = {
  ACTIVE: 0,
  DRAFT: 1,
  ARCHIVED: 2,
};

const DECIMAL_FORMAT = new Intl.NumberFormat(UI_LOCALE, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatClassVersion(
  classVersion: number | null | undefined
): string {
  const version = classVersion ?? null;
  return version === null ? "—" : `v${String(version)}`;
}

export function formatDocumentClassStatus(
  status: DocumentClassResponseStatus,
  classVersion: number | null | undefined
): string {
  const label = DOCUMENT_CLASS_STATUS_LABELS[status];
  const version = classVersion ?? null;
  return status === "ACTIVE" && version !== null
    ? `${label} · ${formatClassVersion(version)}`
    : label;
}

export function nextClassVersion(
  classVersion: number | null | undefined
): number {
  return (classVersion ?? 0) + 1;
}

export function sortDocumentClasses(
  classes: readonly DocumentClassResponse[]
): DocumentClassResponse[] {
  return [...classes].sort(
    (first, second) =>
      STATUS_ORDER[first.status] - STATUS_ORDER[second.status] ||
      first.name.localeCompare(second.name, UI_LOCALE)
  );
}

export function visibleDocumentClasses(
  classes: readonly DocumentClassResponse[],
  showArchived: boolean
): DocumentClassResponse[] {
  return sortDocumentClasses(
    showArchived
      ? classes
      : classes.filter((documentClass) => documentClass.status !== "ARCHIVED")
  );
}

export function countArchived(
  classes: readonly DocumentClassResponse[]
): number {
  return classes.filter((documentClass) => documentClass.status === "ARCHIVED")
    .length;
}

export interface KeyPhrasePreview {
  shown: string[];
  hiddenCount: number;
}

export function previewKeyPhrases(
  phrases: readonly string[],
  max = 2
): KeyPhrasePreview {
  const limit = Math.max(0, max);
  return {
    shown: phrases.slice(0, limit),
    hiddenCount: Math.max(0, phrases.length - limit),
  };
}

export function joinNames(names: readonly string[]): string {
  return names.length === 0 ? "—" : names.join(", ");
}

export function formatConfidence(
  confidence: number | null | undefined
): string {
  const value = confidence ?? null;
  return value === null || !Number.isFinite(value)
    ? "—"
    : DECIMAL_FORMAT.format(value);
}

export function formatPage(page: number): string {
  return `s. ${String(page)}`;
}

export function formatPageRange(firstPage: number, lastPage: number): string {
  return firstPage === lastPage
    ? formatPage(firstPage)
    : `s. ${String(firstPage)}–${String(lastPage)}`;
}

export function formatQuote(quote: string): string {
  const text = quote.trim();
  return text === "" ? "—" : `„${text}”`;
}

export function isLongQuote(quote: string): boolean {
  return quote.trim().length > QUOTE_PREVIEW_LENGTH;
}

export function pluralizePl(
  count: number,
  one: string,
  few: string,
  many: string
): string {
  const absolute = Math.abs(count);
  if (absolute === 1) return one;
  const lastDigit = absolute % 10;
  const lastTwoDigits = absolute % 100;
  return lastDigit >= 2 &&
    lastDigit <= 4 &&
    (lastTwoDigits < 12 || lastTwoDigits > 14)
    ? few
    : many;
}

export function formatChangedValues(count: number): string {
  return `Zmieniono ${String(count)} ${pluralizePl(count, "wartość", "wartości", "wartości")} względem poprzedniej próby`;
}

export function formatAcceptedCount(accepted: number, total: number): string {
  return `Zaakceptowano ${String(accepted)} z ${String(total)}`;
}

export function classExportFileName(name: string): string {
  const safeName = name.trim().replace(/[\\/:*?"<>|]+/g, "-");
  return `${safeName === "" ? "klasa-dokumentu" : safeName}.json`;
}
