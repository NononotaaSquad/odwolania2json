export const EMPTY_VALUE = "—";

const ALL_CLASSES_SCOPE = "Aktywne wersje wszystkich klas";

const F1_FORMAT = new Intl.NumberFormat("pl-PL", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const DATE_TIME_FORMAT = new Intl.DateTimeFormat("pl-PL", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Warsaw",
});

export function formatF1(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return EMPTY_VALUE;
  }
  return F1_FORMAT.format(value);
}

export function formatF1Delta(delta: number | null | undefined): string {
  if (delta === null || delta === undefined || !Number.isFinite(delta)) {
    return EMPTY_VALUE;
  }
  const rounded = Math.round(delta * 100) / 100;
  if (rounded === 0) return F1_FORMAT.format(0);
  const sign = rounded > 0 ? "+" : "−";
  return sign + F1_FORMAT.format(Math.abs(rounded));
}

export function formatDateTime(iso: string): string {
  const time = Date.parse(iso);
  if (Number.isNaN(time)) return EMPTY_VALUE;
  return DATE_TIME_FORMAT.format(new Date(time));
}

export function formatClassVersion(
  classVersion: number | null | undefined
): string {
  if (classVersion === null || classVersion === undefined) return EMPTY_VALUE;
  return `v${String(classVersion)}`;
}

export function formatReportScope(
  documentClassName: string | null | undefined,
  classVersion: number | null | undefined
): string {
  const name = documentClassName?.trim() ?? "";
  if (name === "") return ALL_CLASSES_SCOPE;
  if (classVersion === null || classVersion === undefined) {
    return `${name}, aktywna wersja`;
  }
  return `${name} ${formatClassVersion(classVersion)}`;
}

export function formatFieldLabel(
  fieldName: string,
  dataClassName: string | null | undefined
): string {
  const dataClass = dataClassName?.trim() ?? "";
  return dataClass === "" ? fieldName : `${dataClass} · ${fieldName}`;
}

export function meterPercent(f1: number | null | undefined): number {
  if (f1 === null || f1 === undefined || !Number.isFinite(f1)) return 0;
  return Math.round(Math.min(1, Math.max(0, f1)) * 100);
}
