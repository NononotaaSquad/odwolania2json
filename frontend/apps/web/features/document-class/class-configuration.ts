import type {
  DataClassResponse,
  DocumentClassResponse,
  FieldRequestValueType,
  UpdateDocumentClassRequest,
} from "@/lib/api/generated/model";

import { UI_LOCALE } from "./document-class-format";

export interface FieldDraft {
  key: string;
  id: string | null;
  name: string;
  description: string;
  valueType: FieldRequestValueType;
  repeatable: boolean;
  required: boolean;
}

export type FieldPatch = Partial<Omit<FieldDraft, "key" | "id">>;

export interface DataClassDraft {
  dataClassId: string;
  name: string;
  repeatable: boolean;
  required: boolean;
}

export type DataClassPatch = Partial<
  Pick<DataClassDraft, "repeatable" | "required">
>;

export interface ClassConfiguration {
  name: string;
  description: string;
  keyPhrases: string[];
  fields: FieldDraft[];
  dataClasses: DataClassDraft[];
}

export function configurationFromDocumentClass(
  documentClass: DocumentClassResponse
): ClassConfiguration {
  return {
    name: documentClass.name,
    description: documentClass.description,
    keyPhrases: [...documentClass.keyPhrases],
    fields: documentClass.fields.map((field) => ({
      key: field.id,
      id: field.id,
      name: field.name,
      description: field.description,
      valueType: field.valueType,
      repeatable: field.repeatable,
      required: field.required,
    })),
    dataClasses: documentClass.dataClasses.map((reference) => ({
      dataClassId: reference.dataClassId,
      name: reference.name,
      repeatable: reference.repeatable,
      required: reference.required,
    })),
  };
}

export function toConfigurationRequest(
  configuration: ClassConfiguration
): UpdateDocumentClassRequest {
  return {
    name: configuration.name.trim(),
    description: configuration.description.trim(),
    keyPhrases: [...configuration.keyPhrases],
    fields: configuration.fields.map((field) => ({
      id: field.id,
      name: field.name.trim(),
      description: field.description.trim(),
      valueType: field.valueType,
      repeatable: field.repeatable,
      required: field.required,
    })),
    dataClasses: configuration.dataClasses.map((reference) => ({
      dataClassId: reference.dataClassId,
      repeatable: reference.repeatable,
      required: reference.required,
    })),
  };
}

export function isConfigurationDirty(
  saved: ClassConfiguration,
  current: ClassConfiguration
): boolean {
  return (
    JSON.stringify(toConfigurationRequest(saved)) !==
    JSON.stringify(toConfigurationRequest(current))
  );
}

// Paths the backend uses in fieldErrors that the form shows next to an input.
export function configurationFieldPaths(
  configuration: ClassConfiguration
): string[] {
  const fieldPaths = configuration.fields.flatMap((_, index) => {
    const prefix = `fields[${String(index)}]`;
    return [`${prefix}.name`, `${prefix}.description`];
  });
  return ["name", "description", ...fieldPaths];
}

export function createFieldDraft(key: string): FieldDraft {
  return {
    key,
    id: null,
    name: "",
    description: "",
    valueType: "TEXT",
    repeatable: false,
    required: false,
  };
}

export function patchField(
  fields: readonly FieldDraft[],
  key: string,
  patch: FieldPatch
): FieldDraft[] {
  return fields.map((field) =>
    field.key === key ? { ...field, ...patch } : field
  );
}

export function removeField(
  fields: readonly FieldDraft[],
  key: string
): FieldDraft[] {
  return fields.filter((field) => field.key !== key);
}

export function containsPhrase(
  phrases: readonly string[],
  phrase: string
): boolean {
  const needle = phrase.trim().toLocaleLowerCase(UI_LOCALE);
  return phrases.some(
    (existing) => existing.trim().toLocaleLowerCase(UI_LOCALE) === needle
  );
}

export function addKeyPhrase(
  phrases: readonly string[],
  phrase: string
): string[] {
  const text = phrase.trim();
  return text === "" || containsPhrase(phrases, text)
    ? [...phrases]
    : [...phrases, text];
}

export function removeKeyPhrase(
  phrases: readonly string[],
  phrase: string
): string[] {
  return phrases.filter((existing) => existing !== phrase);
}

export function selectableDataClasses(
  dataClasses: readonly DataClassResponse[],
  selected: readonly DataClassDraft[]
): DataClassResponse[] {
  const selectedIds = new Set(
    selected.map((reference) => reference.dataClassId)
  );
  return dataClasses
    .filter(
      (dataClass) =>
        dataClass.status === "ACTIVE" && !selectedIds.has(dataClass.id)
    )
    .sort((first, second) => first.name.localeCompare(second.name, UI_LOCALE));
}

export function addDataClassReference(
  selected: readonly DataClassDraft[],
  dataClass: Pick<DataClassResponse, "id" | "name">
): DataClassDraft[] {
  if (selected.some((reference) => reference.dataClassId === dataClass.id)) {
    return [...selected];
  }
  return [
    ...selected,
    {
      dataClassId: dataClass.id,
      name: dataClass.name,
      repeatable: false,
      required: false,
    },
  ];
}

export function patchDataClassReference(
  selected: readonly DataClassDraft[],
  dataClassId: string,
  patch: DataClassPatch
): DataClassDraft[] {
  return selected.map((reference) =>
    reference.dataClassId === dataClassId
      ? { ...reference, ...patch }
      : reference
  );
}

export function removeDataClassReference(
  selected: readonly DataClassDraft[],
  dataClassId: string
): DataClassDraft[] {
  return selected.filter((reference) => reference.dataClassId !== dataClassId);
}
