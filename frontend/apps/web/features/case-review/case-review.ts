import type { ApiFieldError } from "@/lib/api/client";
import type {
  ApprovalResponse,
  ApprovalWarningResponse,
  CaseResponse,
  CaseResponseStatus,
  CreateDocumentRequest,
  CrossDocumentConflictResponse,
  DocumentClassReferenceResponse,
  DocumentResponse,
  FieldValueResponse,
  JsonExportResponse,
  SourceFileResponse,
} from "@/lib/api/generated/model";

import {
  DOCUMENT_FORMS,
  EMPTY_VALUE,
  PAGE_FORMS,
  PARTY_ROLE_LABELS,
  SOURCE_FILE_FORMS,
  formatCount,
  formatDateTime,
  formatPageRange,
} from "./case-format";

export const POLL_INTERVAL_MS = 2000;
export const UNKNOWN_CLASS_VALUE = "__unknown__";
export const UNKNOWN_CLASS_LABEL = "Nieznany";
const CLASS_FIELDS_LABEL = "Pola klasy";
const LONG_QUOTE_LENGTH = 140;

export function hasText(value: string | null | undefined): value is string {
  return value !== null && value !== undefined && value.trim() !== "";
}

export function isCaseBusy(
  reviewedCase: Pick<CaseResponse, "status" | "documents">
): boolean {
  return (
    reviewedCase.status === "PROCESSING" ||
    reviewedCase.documents.some((item) => item.status === "PROCESSING")
  );
}

export interface SourceFileGroup {
  sourceFileId: string;
  fileName: string;
  documents: DocumentResponse[];
}

function byFirstPage(first: DocumentResponse, second: DocumentResponse) {
  return first.pageRange.firstPage - second.pageRange.firstPage;
}

export function groupDocumentsBySourceFile(
  sourceFiles: readonly Pick<SourceFileResponse, "id" | "fileName">[],
  documents: readonly DocumentResponse[]
): SourceFileGroup[] {
  const groups: SourceFileGroup[] = sourceFiles.map((sourceFile) => ({
    sourceFileId: sourceFile.id,
    fileName: sourceFile.fileName,
    documents: documents
      .filter((item) => item.sourceFileId === sourceFile.id)
      .sort(byFirstPage),
  }));
  const knownIds = new Set(sourceFiles.map((sourceFile) => sourceFile.id));
  const orphans = documents.filter((item) => !knownIds.has(item.sourceFileId));
  if (orphans.length > 0) {
    groups.push({
      sourceFileId: "",
      fileName: EMPTY_VALUE,
      documents: [...orphans].sort(byFirstPage),
    });
  }
  return groups.filter((group) => group.documents.length > 0);
}

export function orderedDocuments(
  reviewedCase: Pick<CaseResponse, "sourceFiles" | "documents">
): DocumentResponse[] {
  return groupDocumentsBySourceFile(
    reviewedCase.sourceFiles,
    reviewedCase.documents
  ).flatMap((group) => group.documents);
}

export function splitConflicts(
  conflicts: readonly CrossDocumentConflictResponse[]
): {
  open: CrossDocumentConflictResponse[];
  dismissed: CrossDocumentConflictResponse[];
} {
  return {
    open: conflicts.filter((conflict) => conflict.status === "OPEN"),
    dismissed: conflicts.filter((conflict) => conflict.status === "DISMISSED"),
  };
}

export function openConflictFieldValueIds(
  conflicts: readonly CrossDocumentConflictResponse[]
): Set<string> {
  const ids = new Set<string>();
  for (const conflict of conflicts) {
    if (conflict.status !== "OPEN") continue;
    ids.add(conflict.firstFieldValueId);
    ids.add(conflict.secondFieldValueId);
  }
  return ids;
}

export interface FieldValueFlags {
  lowConfidence: boolean;
  requiredEmpty: boolean;
  conflict: boolean;
}

export function fieldValueFlags(
  fieldValue: Pick<
    FieldValueResponse,
    "id" | "lowConfidence" | "requiredEmpty"
  >,
  conflictFieldValueIds: ReadonlySet<string>
): FieldValueFlags {
  return {
    lowConfidence: fieldValue.lowConfidence,
    requiredEmpty: fieldValue.requiredEmpty,
    conflict: conflictFieldValueIds.has(fieldValue.id),
  };
}

export function isFlagged(flags: FieldValueFlags): boolean {
  return flags.lowConfidence || flags.requiredEmpty || flags.conflict;
}

export interface DocumentFlagCounts {
  lowConfidence: number;
  requiredEmpty: number;
  conflict: number;
  total: number;
}

export function documentFlagCounts(
  caseDocument: Pick<DocumentResponse, "fieldValues">,
  conflictFieldValueIds: ReadonlySet<string>
): DocumentFlagCounts {
  const counts: DocumentFlagCounts = {
    lowConfidence: 0,
    requiredEmpty: 0,
    conflict: 0,
    total: 0,
  };
  for (const fieldValue of caseDocument.fieldValues) {
    const flags = fieldValueFlags(fieldValue, conflictFieldValueIds);
    if (flags.lowConfidence) counts.lowConfidence += 1;
    if (flags.requiredEmpty) counts.requiredEmpty += 1;
    if (flags.conflict) counts.conflict += 1;
    if (isFlagged(flags)) counts.total += 1;
  }
  return counts;
}

export function defaultDocumentId(reviewedCase: CaseResponse): string | null {
  const documents = orderedDocuments(reviewedCase);
  const conflictIds = openConflictFieldValueIds(
    reviewedCase.crossDocumentConflicts
  );
  const flagged = documents.find(
    (item) => documentFlagCounts(item, conflictIds).total > 0
  );
  return (flagged ?? documents.at(0))?.id ?? null;
}

export function resolveSelectedDocumentId(
  requestedId: string | null,
  reviewedCase: CaseResponse
): string | null {
  if (
    requestedId !== null &&
    reviewedCase.documents.some((item) => item.id === requestedId)
  ) {
    return requestedId;
  }
  return defaultDocumentId(reviewedCase);
}

export function documentClassName(
  caseDocument: Pick<DocumentResponse, "unknown" | "documentClass">
): string | null {
  if (caseDocument.unknown) return null;
  return caseDocument.documentClass?.name ?? null;
}

export function currentClassValue(
  caseDocument: Pick<DocumentResponse, "unknown" | "documentClass">
): string {
  if (caseDocument.unknown) return UNKNOWN_CLASS_VALUE;
  return caseDocument.documentClass?.id ?? UNKNOWN_CLASS_VALUE;
}

export function documentNameById(
  reviewedCase: Pick<CaseResponse, "documents">,
  documentId: string
): string {
  const caseDocument = reviewedCase.documents.find(
    (item) => item.id === documentId
  );
  if (caseDocument === undefined) return EMPTY_VALUE;
  return documentClassName(caseDocument) ?? UNKNOWN_CLASS_LABEL;
}

function sourceFileName(
  sourceFiles: readonly Pick<SourceFileResponse, "id" | "fileName">[],
  sourceFileId: string
): string {
  return (
    sourceFiles.find((sourceFile) => sourceFile.id === sourceFileId)
      ?.fileName ?? EMPTY_VALUE
  );
}

export function documentLocation(
  caseDocument: Pick<DocumentResponse, "sourceFileId" | "pageRange">,
  sourceFiles: readonly Pick<SourceFileResponse, "id" | "fileName">[]
): string {
  return `${sourceFileName(sourceFiles, caseDocument.sourceFileId)} (${formatPageRange(caseDocument.pageRange)})`;
}

export function documentOptionLabel(
  caseDocument: Pick<
    DocumentResponse,
    "unknown" | "documentClass" | "sourceFileId" | "pageRange"
  >,
  sourceFiles: readonly Pick<SourceFileResponse, "id" | "fileName">[]
): string {
  const name = documentClassName(caseDocument) ?? UNKNOWN_CLASS_LABEL;
  return `${name} · ${sourceFileName(sourceFiles, caseDocument.sourceFileId)} · ${formatPageRange(caseDocument.pageRange)}`;
}

export function conflictFieldLabel(
  conflict: Pick<
    CrossDocumentConflictResponse,
    "dataClassName" | "partyRole" | "fieldName"
  >
): string {
  const parts = [conflict.dataClassName];
  if (conflict.partyRole !== null && conflict.partyRole !== undefined) {
    parts.push(PARTY_ROLE_LABELS[conflict.partyRole]);
  }
  parts.push(conflict.fieldName);
  return parts.filter((part) => part !== "").join(" · ");
}

export function describeApprovalWarning(
  warning: ApprovalWarningResponse,
  reviewedCase: Pick<
    CaseResponse,
    "documents" | "sourceFiles" | "crossDocumentConflicts"
  >
): string {
  const caseDocument =
    warning.documentId === null || warning.documentId === undefined
      ? undefined
      : reviewedCase.documents.find((item) => item.id === warning.documentId);
  const location =
    caseDocument === undefined
      ? EMPTY_VALUE
      : documentLocation(caseDocument, reviewedCase.sourceFiles);

  switch (warning.kind) {
    case "UNKNOWN_DOCUMENT":
      return `Dokument ${location} ma nieznaną klasę.`;
    case "EMPTY_REQUIRED_FIELD": {
      const documentName =
        caseDocument === undefined
          ? EMPTY_VALUE
          : (documentClassName(caseDocument) ?? location);
      return `Puste pole wymagane: ${warning.fieldName ?? EMPTY_VALUE} (${documentName}).`;
    }
    case "OPEN_CROSS_DOCUMENT_CONFLICT": {
      const conflict = reviewedCase.crossDocumentConflicts.find(
        (item) => item.id === warning.crossDocumentConflictId
      );
      const field =
        conflict === undefined
          ? (warning.fieldName ?? EMPTY_VALUE)
          : conflictFieldLabel(conflict);
      return `Otwarty konflikt między dokumentami: ${field}.`;
    }
  }
}

export interface FieldValueGroup {
  key: string;
  label: string;
  fieldValues: FieldValueResponse[];
}

export function groupFieldValues(
  fieldValues: readonly FieldValueResponse[]
): FieldValueGroup[] {
  const classFields: FieldValueGroup = {
    key: "class-fields",
    label: CLASS_FIELDS_LABEL,
    fieldValues: [],
  };
  const dataClassGroups = new Map<string, FieldValueGroup>();

  for (const fieldValue of fieldValues) {
    const dataClassName = fieldValue.dataClassName;
    if (dataClassName === null || dataClassName === undefined) {
      classFields.fieldValues.push(fieldValue);
      continue;
    }
    const role = fieldValue.partyRole ?? null;
    const key = `${dataClassName}|${role ?? ""}|${String(fieldValue.itemIndex)}`;
    const existing = dataClassGroups.get(key);
    if (existing !== undefined) {
      existing.fieldValues.push(fieldValue);
      continue;
    }
    const parts = [dataClassName];
    if (role !== null) parts.push(PARTY_ROLE_LABELS[role]);
    // itemIndex counts from 0; the Analyst reads items from 1.
    parts.push(String(fieldValue.itemIndex + 1));
    dataClassGroups.set(key, {
      key,
      label: parts.join(" · "),
      fieldValues: [fieldValue],
    });
  }

  const groups = [...dataClassGroups.values()];
  return classFields.fieldValues.length > 0 ? [classFields, ...groups] : groups;
}

export function displayedValue(
  fieldValue: Pick<FieldValueResponse, "correction" | "extractedValue">
): string | null {
  return fieldValue.correction ?? fieldValue.extractedValue ?? null;
}

export function isCorrected(
  fieldValue: Pick<FieldValueResponse, "correction">
): boolean {
  return fieldValue.correction !== null && fieldValue.correction !== undefined;
}

export function isLongQuote(quote: string): boolean {
  return quote.length > LONG_QUOTE_LENGTH;
}

export function editLockReason(status: CaseResponseStatus): string | null {
  switch (status) {
    case "TO_REVIEW":
      return null;
    case "APPROVED":
      return "Sprawa jest zatwierdzona. Otwórz ją ponownie, aby wprowadzić zmiany.";
    case "PROCESSING":
      return "Trwa przetwarzanie.";
  }
}

export function approvalBlockedReason(
  reviewedCase: Pick<CaseResponse, "status" | "documents">
): string | null {
  const lockReason = editLockReason(reviewedCase.status);
  if (lockReason !== null) return lockReason;
  if (reviewedCase.documents.some((item) => item.status === "PROCESSING")) {
    return "Trwa przetwarzanie.";
  }
  if (reviewedCase.documents.some((item) => item.status === "FAILED")) {
    return "Zatwierdzenie jest niemożliwe, dopóki dokument jest nieudany. Ponów go lub usuń ze sprawy.";
  }
  return null;
}

export function caseMeta(
  reviewedCase: Pick<CaseResponse, "uploadedAt" | "sourceFiles" | "documents">
): string {
  return [
    `Wgrano ${formatDateTime(reviewedCase.uploadedAt)}`,
    formatCount(reviewedCase.sourceFiles.length, SOURCE_FILE_FORMS),
    formatCount(reviewedCase.documents.length, DOCUMENT_FORMS),
  ].join(" · ");
}

export function formatJsonContent(content: unknown): string {
  return JSON.stringify(content, null, 2);
}

export function findJsonExport(
  jsonExports: readonly JsonExportResponse[],
  documentId: string
): JsonExportResponse | undefined {
  return jsonExports.find((jsonExport) => jsonExport.documentId === documentId);
}

export function approvalsNewestFirst(
  approvals: readonly ApprovalResponse[]
): ApprovalResponse[] {
  const time = (value: string) => {
    const parsed = Date.parse(value);
    return Number.isNaN(parsed) ? 0 : parsed;
  };
  return [...approvals].sort(
    (first, second) => time(second.approvedAt) - time(first.approvedAt)
  );
}

export interface ClassOption {
  value: string;
  label: string;
}

export function documentClassOptions(
  classes: readonly Pick<DocumentClassReferenceResponse, "id" | "name">[],
  current: DocumentClassReferenceResponse | null | undefined
): ClassOption[] {
  const options = new Map<string, ClassOption>();
  for (const documentClass of classes) {
    options.set(documentClass.id, {
      value: documentClass.id,
      label: documentClass.name,
    });
  }
  if (current !== null && current !== undefined && !options.has(current.id)) {
    options.set(current.id, { value: current.id, label: current.name });
  }
  return [...options.values()].sort((first, second) =>
    first.label.localeCompare(second.label, "pl")
  );
}

export function fieldErrorMessage(
  fieldErrors: readonly ApiFieldError[],
  field: string
): string | null {
  return fieldErrors.find((error) => error.field === field)?.message ?? null;
}

export function generalErrorMessages(
  fieldErrors: readonly ApiFieldError[],
  knownFields: ReadonlySet<string>
): string[] {
  return fieldErrors
    .filter((error) => error.field === null || !knownFields.has(error.field))
    .map((error) => error.message);
}

export type SplitDocumentField =
  "sourceFileId" | "firstPage" | "lastPage" | "documentClassId";

export const SPLIT_DOCUMENT_FIELDS: ReadonlySet<string> = new Set<string>([
  "sourceFileId",
  "firstPage",
  "lastPage",
  "documentClassId",
]);

export interface SplitDocumentFormValues {
  sourceFileId: string;
  firstPage: string;
  lastPage: string;
  documentClassId: string;
}

export type SplitDocumentErrors = Partial<Record<SplitDocumentField, string>>;

export type SplitDocumentParseResult =
  | { ok: true; request: CreateDocumentRequest }
  | { ok: false; errors: SplitDocumentErrors };

export function emptySplitDocumentForm(
  sourceFiles: readonly Pick<SourceFileResponse, "id">[]
): SplitDocumentFormValues {
  return {
    sourceFileId: sourceFiles.at(0)?.id ?? "",
    firstPage: "",
    lastPage: "",
    documentClassId: UNKNOWN_CLASS_VALUE,
  };
}

function parsePage(value: string): number | null {
  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const page = Number(trimmed);
  return page > 0 ? page : null;
}

export function parseSplitDocumentForm(
  values: SplitDocumentFormValues,
  sourceFiles: readonly Pick<SourceFileResponse, "id" | "pageCount">[]
): SplitDocumentParseResult {
  const errors: SplitDocumentErrors = {};
  const sourceFile = sourceFiles.find(
    (candidate) => candidate.id === values.sourceFileId
  );
  const firstPage = parsePage(values.firstPage);
  const lastPage = parsePage(values.lastPage);

  if (sourceFile === undefined) errors.sourceFileId = "Wybierz plik źródłowy.";
  if (firstPage === null) {
    errors.firstPage = "Podaj numer strony większy od zera.";
  }
  if (lastPage === null) {
    errors.lastPage = "Podaj numer strony większy od zera.";
  }

  if (sourceFile !== undefined) {
    const pageLimit = `Plik ma ${formatCount(sourceFile.pageCount, PAGE_FORMS)}.`;
    if (firstPage !== null && firstPage > sourceFile.pageCount) {
      errors.firstPage = pageLimit;
    }
    if (lastPage !== null && lastPage > sourceFile.pageCount) {
      errors.lastPage = pageLimit;
    }
  }

  // The range order is only meaningful once both pages are valid on their own.
  if (
    firstPage !== null &&
    lastPage !== null &&
    lastPage < firstPage &&
    errors.firstPage === undefined &&
    errors.lastPage === undefined
  ) {
    errors.lastPage =
      "Strona końcowa nie może być wcześniejsza niż początkowa.";
  }

  if (
    sourceFile === undefined ||
    firstPage === null ||
    lastPage === null ||
    Object.keys(errors).length > 0
  ) {
    return { ok: false, errors };
  }

  const documentClassId =
    values.documentClassId === UNKNOWN_CLASS_VALUE ||
    values.documentClassId === ""
      ? null
      : values.documentClassId;

  return {
    ok: true,
    request: {
      sourceFileId: sourceFile.id,
      firstPage,
      lastPage,
      documentClassId,
    },
  };
}
