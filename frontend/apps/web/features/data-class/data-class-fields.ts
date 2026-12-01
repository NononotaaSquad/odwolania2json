import type { ApiFieldError } from "@/lib/api/client";
import type {
  DataClassResponseStatus,
  DocumentClassReferenceResponse,
  FieldRequestValueType,
  FieldResponse,
  UpdateDataClassRequest,
} from "@/lib/api/generated/model";

export interface FieldDraft {
  key: string;
  id: string | null;
  name: string;
  description: string;
  valueType: FieldRequestValueType;
  repeatable: boolean;
  required: boolean;
}

export type FieldDraftProperty =
  "name" | "description" | "valueType" | "repeatable" | "required";

export type FieldDraftPatch = Partial<Omit<FieldDraft, "key" | "id">>;

export type FieldDraftErrors = Partial<Record<FieldDraftProperty, string>>;

export interface MappedFieldErrors {
  formErrors: string[];
  rowErrors: Record<string, FieldDraftErrors>;
}

export const VALUE_TYPE_OPTIONS: {
  value: FieldRequestValueType;
  label: string;
}[] = [
  { value: "TEXT", label: "tekst" },
  { value: "DATE", label: "data" },
  { value: "AMOUNT", label: "kwota" },
  { value: "NIP", label: "NIP" },
];

const VALUE_TYPE_LABELS: Record<FieldRequestValueType, string> = {
  TEXT: "tekst",
  DATE: "data",
  AMOUNT: "kwota",
  NIP: "NIP",
};

const FIELD_DRAFT_PROPERTIES: readonly FieldDraftProperty[] = [
  "name",
  "description",
  "valueType",
  "repeatable",
  "required",
];

const FIELD_ERROR_PATTERN = /^fields\[(\d+)\](?:\.([A-Za-z]+))?$/;

const PARTY_NAMES = new Set(["strona", "party"]);

export const PARTY_ROLES_NOTE =
  "Rola strony: odwołujący, zamawiający, przystępujący, pełnomocnik.";

export function valueTypeLabel(valueType: FieldRequestValueType): string {
  return VALUE_TYPE_LABELS[valueType];
}

export function dataClassStatusLabel(status: DataClassResponseStatus): string {
  return status === "ARCHIVED" ? "Zarchiwizowana" : "Aktywna";
}

export function isPartyDataClass(name: string): boolean {
  return PARTY_NAMES.has(name.trim().toLowerCase());
}

export function toFieldDrafts(fields: readonly FieldResponse[]): FieldDraft[] {
  return fields.map((field) => ({
    key: field.id,
    id: field.id,
    name: field.name,
    description: field.description,
    valueType: field.valueType,
    repeatable: field.repeatable,
    required: field.required,
  }));
}

export function createFieldDraft(existing: readonly FieldDraft[]): FieldDraft {
  const usedKeys = new Set(existing.map((draft) => draft.key));
  let counter = existing.length + 1;
  while (usedKeys.has(`new-${String(counter)}`)) {
    counter += 1;
  }
  return {
    key: `new-${String(counter)}`,
    id: null,
    name: "",
    description: "",
    valueType: "TEXT",
    repeatable: false,
    required: false,
  };
}

export function updateFieldDraft(
  drafts: readonly FieldDraft[],
  key: string,
  patch: FieldDraftPatch
): FieldDraft[] {
  return drafts.map((draft) =>
    draft.key === key ? { ...draft, ...patch } : draft
  );
}

export function removeFieldDraft(
  drafts: readonly FieldDraft[],
  key: string
): FieldDraft[] {
  return drafts.filter((draft) => draft.key !== key);
}

export function toUpdateDataClassRequest(
  drafts: readonly FieldDraft[]
): UpdateDataClassRequest {
  return {
    fields: drafts.map((draft) => ({
      id: draft.id,
      name: draft.name.trim(),
      description: draft.description.trim(),
      valueType: draft.valueType,
      repeatable: draft.repeatable,
      required: draft.required,
    })),
  };
}

export function hasUnsavedChanges(
  baseline: readonly FieldResponse[],
  drafts: readonly FieldDraft[]
): boolean {
  const saved = toUpdateDataClassRequest(toFieldDrafts(baseline)).fields;
  const edited = toUpdateDataClassRequest(drafts).fields;
  return JSON.stringify(saved) !== JSON.stringify(edited);
}

export function validateFieldDrafts(
  drafts: readonly FieldDraft[]
): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const draft of drafts) {
    if (draft.name.trim() === "") {
      errors[draft.key] = "Podaj nazwę pola.";
    }
  }
  return errors;
}

function isFieldDraftProperty(value: string): value is FieldDraftProperty {
  return FIELD_DRAFT_PROPERTIES.some((property) => property === value);
}

export function mapApiFieldErrors(
  errors: readonly ApiFieldError[],
  drafts: readonly FieldDraft[]
): MappedFieldErrors {
  const formErrors: string[] = [];
  const rowErrors: Record<string, FieldDraftErrors> = {};

  for (const error of errors) {
    const match =
      error.field === null ? null : FIELD_ERROR_PATTERN.exec(error.field);
    const indexText = match?.[1];
    const property = match?.[2];
    const draft =
      indexText === undefined ? undefined : drafts.at(Number(indexText));

    if (
      draft === undefined ||
      property === undefined ||
      !isFieldDraftProperty(property)
    ) {
      formErrors.push(error.message);
      continue;
    }

    const current = rowErrors[draft.key] ?? {};
    const existing = current[property];
    rowErrors[draft.key] = {
      ...current,
      [property]:
        existing === undefined ? error.message : `${existing} ${error.message}`,
    };
  }

  return { formErrors, rowErrors };
}

export function mergeRowErrors(
  validationErrors: Record<string, string>,
  apiRowErrors: Record<string, FieldDraftErrors>,
  showValidation: boolean
): Record<string, FieldDraftErrors> {
  const merged: Record<string, FieldDraftErrors> = { ...apiRowErrors };
  if (!showValidation) return merged;
  for (const [key, message] of Object.entries(validationErrors)) {
    merged[key] = { ...merged[key], name: message };
  }
  return merged;
}

export function fieldLabel(draft: FieldDraft, index: number): string {
  const name = draft.name.trim();
  return name === "" ? `pole ${String(index + 1)}` : name;
}

export function formatDocumentClassNames(
  documentClasses: readonly DocumentClassReferenceResponse[]
): string {
  return documentClasses.map((documentClass) => documentClass.name).join(", ");
}

export function saveConfirmationMessage(
  documentClasses: readonly DocumentClassReferenceResponse[]
): string {
  if (documentClasses.length === 0) {
    return "Klasa danych nie jest używana w żadnej klasie dokumentu. Zapisanie nie utworzy nowych wersji klas.";
  }
  return `Zapisanie utworzy nową wersję klas: ${formatDocumentClassNames(documentClasses)}. Dokumenty już przetworzone zachowają swoją wersję.`;
}

export function savedToastMessage(
  dataClassName: string,
  documentClasses: readonly DocumentClassReferenceResponse[]
): string {
  if (documentClasses.length === 0) {
    return `Zapisano klasę danych ${dataClassName}.`;
  }
  return `Zapisano klasę danych ${dataClassName}. Nowe wersje klas: ${formatDocumentClassNames(documentClasses)}.`;
}
