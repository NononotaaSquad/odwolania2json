import type {
  CreateDocumentClassRequest,
  DocumentClassSuggestionResponse,
} from "@/lib/api/generated/model";

import type {
  DataClassDraft,
  DataClassPatch,
  FieldDraft,
  FieldPatch,
} from "./class-configuration";
import { containsPhrase } from "./class-configuration";
import { UI_LOCALE } from "./document-class-format";

export type Decision = "accepted" | "rejected" | null;

export interface ReviewedItem {
  key: string;
  decision: Decision;
}

export interface ReviewedField extends ReviewedItem {
  field: FieldDraft;
}

export interface ReviewedDataClass extends ReviewedItem {
  dataClass: DataClassDraft;
}

export interface ReviewedKeyPhrase extends ReviewedItem {
  phrase: string;
}

export interface SuggestionReview {
  description: string;
  descriptionDecision: Decision;
  keyPhrases: ReviewedKeyPhrase[];
  fields: ReviewedField[];
  dataClasses: ReviewedDataClass[];
}

export interface AcceptedCount {
  accepted: number;
  total: number;
}

export function reviewFromSuggestion(
  suggestion: DocumentClassSuggestionResponse
): SuggestionReview {
  return {
    description: suggestion.suggestedDescription,
    descriptionDecision: null,
    keyPhrases: suggestion.suggestedKeyPhrases.map((phrase, index) => ({
      key: `phrase-${String(index)}`,
      decision: null,
      phrase,
    })),
    fields: suggestion.suggestedFields.map((field, index) => {
      const key = `field-${String(index)}`;
      return {
        key,
        decision: null,
        field: {
          key,
          id: null,
          name: field.name,
          description: field.description,
          valueType: field.valueType,
          repeatable: field.repeatable,
          required: field.required,
        },
      };
    }),
    dataClasses: suggestion.suggestedDataClasses.map((dataClass) => ({
      key: `data-class-${dataClass.dataClassId}`,
      decision: null,
      dataClass: {
        dataClassId: dataClass.dataClassId,
        name: dataClass.name,
        repeatable: dataClass.repeatable,
        required: dataClass.required,
      },
    })),
  };
}

export function decisionFromToggle(values: readonly string[]): Decision {
  const last = values.at(-1);
  return last === "accepted" || last === "rejected" ? last : null;
}

export function setDecision<T extends ReviewedItem>(
  items: readonly T[],
  key: string,
  decision: Decision
): T[] {
  return items.map((item) => (item.key === key ? { ...item, decision } : item));
}

export function editDescription(
  review: SuggestionReview,
  description: string
): SuggestionReview {
  return { ...review, description, descriptionDecision: "accepted" };
}

export function patchReviewedField(
  fields: readonly ReviewedField[],
  key: string,
  patch: FieldPatch
): ReviewedField[] {
  return fields.map((item) =>
    item.key === key ? { ...item, field: { ...item.field, ...patch } } : item
  );
}

export function patchReviewedDataClass(
  dataClasses: readonly ReviewedDataClass[],
  key: string,
  patch: DataClassPatch
): ReviewedDataClass[] {
  return dataClasses.map((item) =>
    item.key === key
      ? { ...item, dataClass: { ...item.dataClass, ...patch } }
      : item
  );
}

export function addReviewedKeyPhrase(
  phrases: readonly ReviewedKeyPhrase[],
  phrase: string
): ReviewedKeyPhrase[] {
  const text = phrase.trim();
  if (
    text === "" ||
    containsPhrase(
      phrases.map((item) => item.phrase),
      text
    )
  ) {
    return [...phrases];
  }
  return [
    ...phrases,
    {
      key: `added-${text.toLocaleLowerCase(UI_LOCALE)}`,
      decision: "accepted",
      phrase: text,
    },
  ];
}

export function countAccepted(review: SuggestionReview): AcceptedCount {
  const items: ReviewedItem[] = [...review.fields, ...review.dataClasses];
  return {
    accepted: items.filter((item) => item.decision === "accepted").length,
    total: items.length,
  };
}

export function canSaveDraft(
  name: string,
  review: SuggestionReview | null
): boolean {
  if (review === null) return false;
  const acceptedFields = review.fields.filter(
    (item) => item.decision === "accepted"
  );
  return (
    name.trim() !== "" &&
    review.descriptionDecision === "accepted" &&
    review.description.trim() !== "" &&
    countAccepted(review).accepted > 0 &&
    acceptedFields.every((item) => item.field.name.trim() !== "")
  );
}

export function toCreateRequest(
  name: string,
  review: SuggestionReview
): CreateDocumentClassRequest {
  return {
    name: name.trim(),
    description:
      review.descriptionDecision === "accepted"
        ? review.description.trim()
        : "",
    keyPhrases: review.keyPhrases
      .filter((item) => item.decision === "accepted")
      .map((item) => item.phrase),
    fields: review.fields
      .filter((item) => item.decision === "accepted")
      .map(({ field }) => ({
        id: null,
        name: field.name.trim(),
        description: field.description.trim(),
        valueType: field.valueType,
        repeatable: field.repeatable,
        required: field.required,
      })),
    dataClasses: review.dataClasses
      .filter((item) => item.decision === "accepted")
      .map(({ dataClass }) => ({
        dataClassId: dataClass.dataClassId,
        repeatable: dataClass.repeatable,
        required: dataClass.required,
      })),
  };
}
