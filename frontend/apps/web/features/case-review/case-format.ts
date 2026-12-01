import type {
  CaseResponseStatus,
  DocumentResponseStatus,
  FieldValueResponsePartyRole,
  FieldValueResponseValueType,
  PageRangeResponse,
} from "@/lib/api/generated/model";

const LOCALE = "pl-PL";
const TIME_ZONE = "Europe/Warsaw";
const BYTES_PER_MB = 1024 * 1024;

export const EMPTY_VALUE = "—";

const dateTimeFormat = new Intl.DateTimeFormat(LOCALE, {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: TIME_ZONE,
});

// Calendar dates (RRRR-MM-DD) carry no time zone: format them as UTC so the day never shifts.
const calendarDateFormat = new Intl.DateTimeFormat(LOCALE, {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "UTC",
});

const twoDecimalFormat = new Intl.NumberFormat(LOCALE, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const oneDecimalFormat = new Intl.NumberFormat(LOCALE, {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

const amountFormat = new Intl.NumberFormat(LOCALE, {
  style: "currency",
  currency: "PLN",
});

export function formatDateTime(value: string | null | undefined): string {
  if (value === null || value === undefined || value === "") return EMPTY_VALUE;
  const time = Date.parse(value);
  if (Number.isNaN(time)) return EMPTY_VALUE;
  return dateTimeFormat.format(time);
}

export function formatConfidence(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return EMPTY_VALUE;
  }
  return twoDecimalFormat.format(value);
}

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return EMPTY_VALUE;
  return `${oneDecimalFormat.format(bytes / BYTES_PER_MB)} MB`;
}

export function formatPage(page: number): string {
  return `s. ${String(page)}`;
}

export function formatPageRange(
  range: PageRangeResponse | null | undefined
): string {
  if (range === null || range === undefined) return EMPTY_VALUE;
  if (range.firstPage === range.lastPage) return formatPage(range.firstPage);
  return `s. ${String(range.firstPage)}–${String(range.lastPage)}`;
}

export function formatClassVersion(
  classVersion: number | null | undefined
): string | null {
  if (classVersion === null || classVersion === undefined) return null;
  return `v${String(classVersion)}`;
}

export type PluralForms = readonly [one: string, few: string, many: string];

export const DOCUMENT_FORMS: PluralForms = [
  "dokument",
  "dokumenty",
  "dokumentów",
];
export const SOURCE_FILE_FORMS: PluralForms = [
  "plik źródłowy",
  "pliki źródłowe",
  "plików źródłowych",
];
export const JSON_FILE_FORMS: PluralForms = [
  "plik JSON",
  "pliki JSON",
  "plików JSON",
];
export const FLAGGED_FIELD_FORMS: PluralForms = [
  "pole do sprawdzenia",
  "pola do sprawdzenia",
  "pól do sprawdzenia",
];
export const PAGE_FORMS: PluralForms = ["stronę", "strony", "stron"];

export function polishPluralForm(count: number, forms: PluralForms): string {
  const abs = Math.abs(count);
  if (abs === 1) return forms[0];
  const lastDigit = abs % 10;
  const lastTwoDigits = abs % 100;
  if (
    lastDigit >= 2 &&
    lastDigit <= 4 &&
    (lastTwoDigits < 12 || lastTwoDigits > 14)
  ) {
    return forms[1];
  }
  return forms[2];
}

export function formatCount(count: number, forms: PluralForms): string {
  return `${String(count)} ${polishPluralForm(count, forms)}`;
}

export const CASE_STATUS_LABELS: Record<CaseResponseStatus, string> = {
  PROCESSING: "W przetwarzaniu",
  TO_REVIEW: "Do weryfikacji",
  APPROVED: "Zatwierdzona",
};

export const DOCUMENT_STATUS_LABELS: Record<DocumentResponseStatus, string> = {
  PROCESSING: "W przetwarzaniu",
  EXTRACTED: "Wyodrębniony",
  FAILED: "Nieudany",
};

export type PartyRole = NonNullable<FieldValueResponsePartyRole>;

export const PARTY_ROLE_LABELS: Record<PartyRole, string> = {
  ODWOLUJACY: "odwołujący",
  ZAMAWIAJACY: "zamawiający",
  PRZYSTEPUJACY: "przystępujący",
  PELNOMOCNIK: "pełnomocnik",
};

export type StatusTone =
  "processing" | "neutral" | "warning" | "success" | "destructive";

export function caseStatusTone(status: CaseResponseStatus): StatusTone {
  switch (status) {
    case "PROCESSING":
      return "processing";
    case "TO_REVIEW":
      return "warning";
    case "APPROVED":
      return "success";
  }
}

export function documentStatusTone(status: DocumentResponseStatus): StatusTone {
  switch (status) {
    case "PROCESSING":
      return "processing";
    case "EXTRACTED":
      return "neutral";
    case "FAILED":
      return "destructive";
  }
}

const CALENDAR_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const PLAIN_AMOUNT = /^-?\d+(\.\d+)?$/;

export function formatFieldValue(
  value: string | null | undefined,
  valueType: FieldValueResponseValueType
): string {
  if (value === null || value === undefined || value.trim() === "") {
    return EMPTY_VALUE;
  }
  const trimmed = value.trim();
  if (valueType === "DATE") {
    const match = CALENDAR_DATE.exec(trimmed);
    if (match === null) return value;
    const time = Date.UTC(
      Number(match[1]),
      Number(match[2]) - 1,
      Number(match[3])
    );
    const date = new Date(time);
    if (
      Number.isNaN(time) ||
      date.getUTCMonth() !== Number(match[2]) - 1 ||
      date.getUTCDate() !== Number(match[3])
    ) {
      return value;
    }
    return calendarDateFormat.format(time);
  }
  if (valueType === "AMOUNT") {
    if (!PLAIN_AMOUNT.test(trimmed)) return value;
    return amountFormat.format(Number(trimmed));
  }
  return value;
}
