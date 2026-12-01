import { describe, expect, it } from "vitest";

import type { DocumentClassSuggestionResponse } from "@/lib/api/generated/model";

import type { SuggestionReview } from "./suggestion-review";
import {
  addReviewedKeyPhrase,
  canSaveDraft,
  countAccepted,
  decisionFromToggle,
  editDescription,
  patchReviewedDataClass,
  patchReviewedField,
  reviewFromSuggestion,
  setDecision,
  toCreateRequest,
} from "./suggestion-review";

const suggestion: DocumentClassSuggestionResponse = {
  suggestedDescription:
    "Pismo zamawiającego odpowiadające na odwołanie, zwykle tytuł Odpowiedź na odwołanie",
  suggestedKeyPhrases: ["Odpowiedź na odwołanie"],
  suggestedFields: [
    {
      name: "sygnatura",
      description: "",
      valueType: "TEXT",
      repeatable: false,
      required: false,
    },
    {
      name: "data złożenia odpowiedzi",
      description: "data prezentaty KIO",
      valueType: "DATE",
      repeatable: false,
      required: true,
    },
  ],
  suggestedDataClasses: [
    { dataClassId: "party", name: "Strona", repeatable: true, required: false },
  ],
  matchingDocumentClass: null,
};

function acceptAll(review: SuggestionReview): SuggestionReview {
  return {
    ...review,
    descriptionDecision: "accepted",
    keyPhrases: review.keyPhrases.map((item) => ({
      ...item,
      decision: "accepted",
    })),
    fields: review.fields.map((item) => ({ ...item, decision: "accepted" })),
    dataClasses: review.dataClasses.map((item) => ({
      ...item,
      decision: "accepted",
    })),
  };
}

describe("reviewFromSuggestion", () => {
  it("starts every suggestion undecided", () => {
    const review = reviewFromSuggestion(suggestion);
    expect(review.descriptionDecision).toBeNull();
    expect(review.keyPhrases).toEqual([
      { key: "phrase-0", decision: null, phrase: "Odpowiedź na odwołanie" },
    ]);
    expect(review.fields.map((item) => item.decision)).toEqual([null, null]);
    expect(review.fields[1]?.field).toEqual({
      key: "field-1",
      id: null,
      name: "data złożenia odpowiedzi",
      description: "data prezentaty KIO",
      valueType: "DATE",
      repeatable: false,
      required: true,
    });
    expect(review.dataClasses[0]?.key).toBe("data-class-party");
  });

  it("handles an empty suggestion", () => {
    const review = reviewFromSuggestion({
      suggestedDescription: "",
      suggestedKeyPhrases: [],
      suggestedFields: [],
      suggestedDataClasses: [],
    });
    expect(countAccepted(review)).toEqual({ accepted: 0, total: 0 });
  });
});

describe("decisionFromToggle", () => {
  it("reads the pressed item", () => {
    expect(decisionFromToggle(["accepted"])).toBe("accepted");
    expect(decisionFromToggle(["rejected"])).toBe("rejected");
  });

  it("is undecided when nothing or something unknown is pressed", () => {
    expect(decisionFromToggle([])).toBeNull();
    expect(decisionFromToggle(["other"])).toBeNull();
  });
});

describe("setDecision", () => {
  it("changes only the item with the key", () => {
    const review = reviewFromSuggestion(suggestion);
    const fields = setDecision(review.fields, "field-1", "rejected");
    expect(fields.map((item) => item.decision)).toEqual([null, "rejected"]);
  });
});

describe("editDescription", () => {
  it("accepts the description when it is edited", () => {
    const review = editDescription(
      reviewFromSuggestion(suggestion),
      "Nowy opis"
    );
    expect(review.description).toBe("Nowy opis");
    expect(review.descriptionDecision).toBe("accepted");
  });
});

describe("patchReviewedField and patchReviewedDataClass", () => {
  it("patches the field and keeps the decision", () => {
    const review = reviewFromSuggestion(suggestion);
    const fields = patchReviewedField(
      setDecision(review.fields, "field-0", "accepted"),
      "field-0",
      { required: true }
    );
    expect(fields[0]?.field.required).toBe(true);
    expect(fields[0]?.decision).toBe("accepted");
    expect(fields[1]?.field.required).toBe(true);
  });

  it("patches the data class", () => {
    const review = reviewFromSuggestion(suggestion);
    const dataClasses = patchReviewedDataClass(
      review.dataClasses,
      "data-class-party",
      {
        required: true,
      }
    );
    expect(dataClasses[0]?.dataClass.required).toBe(true);
  });
});

describe("addReviewedKeyPhrase", () => {
  it("adds an accepted phrase", () => {
    const phrases = addReviewedKeyPhrase([], " Odpowiedź zamawiającego ");
    expect(phrases).toEqual([
      {
        key: "added-odpowiedź zamawiającego",
        decision: "accepted",
        phrase: "Odpowiedź zamawiającego",
      },
    ]);
  });

  it("ignores empty and duplicate phrases", () => {
    const review = reviewFromSuggestion(suggestion);
    expect(addReviewedKeyPhrase(review.keyPhrases, "  ")).toHaveLength(1);
    expect(
      addReviewedKeyPhrase(review.keyPhrases, "odpowiedź NA odwołanie")
    ).toHaveLength(1);
  });
});

describe("countAccepted", () => {
  it("counts accepted fields and data classes", () => {
    const review = reviewFromSuggestion(suggestion);
    expect(countAccepted(review)).toEqual({ accepted: 0, total: 3 });
    expect(countAccepted(acceptAll(review))).toEqual({ accepted: 3, total: 3 });
  });
});

describe("canSaveDraft", () => {
  const accepted = acceptAll(reviewFromSuggestion(suggestion));

  it("needs a name, an accepted description and an accepted field", () => {
    expect(canSaveDraft("Odpowiedź na odwołanie", accepted)).toBe(true);
  });

  it("refuses without a suggestion, name, description or accepted item", () => {
    expect(canSaveDraft("Nazwa", null)).toBe(false);
    expect(canSaveDraft("  ", accepted)).toBe(false);
    expect(
      canSaveDraft("Nazwa", { ...accepted, descriptionDecision: "rejected" })
    ).toBe(false);
    expect(canSaveDraft("Nazwa", { ...accepted, description: " " })).toBe(
      false
    );
    expect(canSaveDraft("Nazwa", reviewFromSuggestion(suggestion))).toBe(false);
  });

  it("refuses an accepted field without a name", () => {
    const fields = patchReviewedField(accepted.fields, "field-0", {
      name: " ",
    });
    expect(canSaveDraft("Nazwa", { ...accepted, fields })).toBe(false);
  });

  it("accepts a data class as the only accepted item", () => {
    const review = reviewFromSuggestion(suggestion);
    expect(
      canSaveDraft("Nazwa", {
        ...review,
        descriptionDecision: "accepted",
        dataClasses: setDecision(
          review.dataClasses,
          "data-class-party",
          "accepted"
        ),
      })
    ).toBe(true);
  });
});

describe("toCreateRequest", () => {
  it("sends only what was accepted", () => {
    const review = reviewFromSuggestion(suggestion);
    const request = toCreateRequest(" Odpowiedź na odwołanie ", {
      ...review,
      descriptionDecision: "accepted",
      keyPhrases: setDecision(review.keyPhrases, "phrase-0", "accepted"),
      fields: setDecision(
        setDecision(review.fields, "field-1", "accepted"),
        "field-0",
        "rejected"
      ),
      dataClasses: setDecision(
        review.dataClasses,
        "data-class-party",
        "accepted"
      ),
    });
    expect(request).toEqual({
      name: "Odpowiedź na odwołanie",
      description:
        "Pismo zamawiającego odpowiadające na odwołanie, zwykle tytuł Odpowiedź na odwołanie",
      keyPhrases: ["Odpowiedź na odwołanie"],
      fields: [
        {
          id: null,
          name: "data złożenia odpowiedzi",
          description: "data prezentaty KIO",
          valueType: "DATE",
          repeatable: false,
          required: true,
        },
      ],
      dataClasses: [
        { dataClassId: "party", repeatable: true, required: false },
      ],
    });
  });

  it("sends an empty description when it was rejected", () => {
    const review = {
      ...reviewFromSuggestion(suggestion),
      descriptionDecision: "rejected" as const,
    };
    expect(toCreateRequest("Nazwa", review).description).toBe("");
  });
});
