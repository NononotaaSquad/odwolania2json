import type {
  CaseSummaryResponse,
  DuplicateWarningResponse,
} from "@/lib/api/generated/model";

export const MAX_SOURCE_FILE_BYTES = 20 * 1024 * 1024;

export interface FileLike {
  name: string;
  size: number;
  type: string;
  lastModified: number;
}

function timestamp(value: string): number {
  const time = Date.parse(value);
  return Number.isNaN(time) ? 0 : time;
}

export function sortCasesNewestFirst<
  T extends Pick<CaseSummaryResponse, "uploadedAt">,
>(cases: readonly T[]): T[] {
  return [...cases].sort(
    (first, second) =>
      timestamp(second.uploadedAt) - timestamp(first.uploadedAt)
  );
}

export function isAnyCaseProcessing(
  cases: readonly Pick<CaseSummaryResponse, "status">[]
): boolean {
  return cases.some((item) => item.status === "PROCESSING");
}

export function sourceFileRejection(
  file: Pick<FileLike, "name" | "size" | "type">
): string | null {
  const isPdf =
    file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  if (!isPdf) return "To nie jest plik PDF.";
  if (file.size === 0) return "Plik jest pusty.";
  if (file.size > MAX_SOURCE_FILE_BYTES) return "Plik przekracza limit 20 MB.";
  return null;
}

export function fileKey(
  file: Pick<FileLike, "name" | "size" | "lastModified">
): string {
  return `${file.name}:${String(file.size)}:${String(file.lastModified)}`;
}

export function mergeFiles<T extends FileLike>(
  current: readonly T[],
  added: readonly T[]
): T[] {
  const keys = new Set(current.map(fileKey));
  const merged = [...current];
  for (const file of added) {
    const key = fileKey(file);
    if (keys.has(key)) continue;
    keys.add(key);
    merged.push(file);
  }
  return merged;
}

export function acceptedFiles<T extends FileLike>(files: readonly T[]): T[] {
  return files.filter((file) => sourceFileRejection(file) === null);
}

export function duplicateWarningMessage(
  warning: Pick<DuplicateWarningResponse, "fileName" | "caseLabel">
): string {
  return `Plik ${warning.fileName} jest identyczny z plikiem w sprawie ${warning.caseLabel}.`;
}
