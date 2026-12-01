import { describe, expect, it } from "vitest";

import type { FieldResponse } from "@/lib/api/generated/model";

import type { FieldDraft } from "./data-class-fields";
import {
  createFieldDraft,
  dataClassStatusLabel,
  fieldLabel,
  formatDocumentClassNames,
  hasUnsavedChanges,
  isPartyDataClass,
  mapApiFieldErrors,
  mergeRowErrors,
  removeFieldDraft,
  saveConfirmationMessage,
  savedToastMessage,
  toFieldDrafts,
  toUpdateDataClassRequest,
  updateFieldDraft,
  validateFieldDrafts,
  valueTypeLabel,
} from "./data-class-fields";

const nameField: FieldResponse = {
  id: "f-1",
  name: "nazwa",
  description: "Pełna nazwa strony",
  valueType: "TEXT",
  repeatable: false,
  required: true,
};

const nipField: FieldResponse = {
  id: "f-2",
  name: "NIP",
  description: "",
  valueType: "NIP",
  repeatable: false,
  required: false,
};

const references = [
  { id: "dc-1", name: "Treść odwołania" },
  { id: "dc-2", name: "Pełnomocnictwo" },
];

function draft(overrides: Partial<FieldDraft> = {}): FieldDraft {
  return {
    key: "f-1",
    id: "f-1",
    name: "nazwa",
    description: "",
    valueType: "TEXT",
    repeatable: false,
    required: false,
    ...overrides,
  };
}

describe("valueTypeLabel", () => {
  it("returns the Polish label of every Value Type", () => {
    expect(valueTypeLabel("TEXT")).toBe("tekst");
    expect(valueTypeLabel("DATE")).toBe("data");
    expect(valueTypeLabel("AMOUNT")).toBe("kwota");
    expect(valueTypeLabel("NIP")).toBe("NIP");
  });
});

describe("dataClassStatusLabel", () => {
  it("labels active and archived", () => {
    expect(dataClassStatusLabel("ACTIVE")).toBe("Aktywna");
    expect(dataClassStatusLabel("ARCHIVED")).toBe("Zarchiwizowana");
  });
});

describe("isPartyDataClass", () => {
  it("recognises Party by its name", () => {
    expect(isPartyDataClass("Strona")).toBe(true);
    expect(isPartyDataClass("  strona ")).toBe(true);
    expect(isPartyDataClass("Party")).toBe(true);
  });

  it("rejects other Data Classes", () => {
    expect(isPartyDataClass("Płatność")).toBe(false);
    expect(isPartyDataClass("")).toBe(false);
  });
});

describe("toFieldDrafts", () => {
  it("keys drafts by Field id", () => {
    expect(toFieldDrafts([nameField])).toEqual([
      {
        key: "f-1",
        id: "f-1",
        name: "nazwa",
        description: "Pełna nazwa strony",
        valueType: "TEXT",
        repeatable: false,
        required: true,
      },
    ]);
  });

  it("returns an empty list for no Fields", () => {
    expect(toFieldDrafts([])).toEqual([]);
  });
});

describe("createFieldDraft", () => {
  it("creates an empty text Field without id", () => {
    expect(createFieldDraft([])).toEqual({
      key: "new-1",
      id: null,
      name: "",
      description: "",
      valueType: "TEXT",
      repeatable: false,
      required: false,
    });
  });

  it("never reuses an existing key", () => {
    const existing = [draft({ key: "new-2", id: null }), draft()];
    expect(createFieldDraft(existing).key).toBe("new-3");
  });
});

describe("updateFieldDraft and removeFieldDraft", () => {
  it("patches only the matching draft", () => {
    const drafts = [draft(), draft({ key: "f-2", id: "f-2", name: "NIP" })];
    const updated = updateFieldDraft(drafts, "f-2", { required: true });
    expect(updated[0]).toEqual(drafts[0]);
    expect(updated[1]?.required).toBe(true);
  });

  it("leaves the list unchanged for an unknown key", () => {
    const drafts = [draft()];
    expect(updateFieldDraft(drafts, "x", { name: "y" })).toEqual(drafts);
    expect(removeFieldDraft(drafts, "x")).toEqual(drafts);
  });

  it("removes the matching draft", () => {
    expect(removeFieldDraft([draft()], "f-1")).toEqual([]);
  });
});

describe("toUpdateDataClassRequest", () => {
  it("trims text and keeps ids, null for new Fields", () => {
    const request = toUpdateDataClassRequest([
      draft({ name: " nazwa ", description: " opis " }),
      draft({ key: "new-1", id: null, name: "kwota", valueType: "AMOUNT" }),
    ]);
    expect(request).toEqual({
      fields: [
        {
          id: "f-1",
          name: "nazwa",
          description: "opis",
          valueType: "TEXT",
          repeatable: false,
          required: false,
        },
        {
          id: null,
          name: "kwota",
          description: "",
          valueType: "AMOUNT",
          repeatable: false,
          required: false,
        },
      ],
    });
  });

  it("sends an empty list when every Field was removed", () => {
    expect(toUpdateDataClassRequest([])).toEqual({ fields: [] });
  });
});

describe("hasUnsavedChanges", () => {
  it("is false for untouched drafts", () => {
    const baseline = [nameField, nipField];
    expect(hasUnsavedChanges(baseline, toFieldDrafts(baseline))).toBe(false);
    expect(hasUnsavedChanges([], [])).toBe(false);
  });

  it("ignores surrounding whitespace", () => {
    const drafts = updateFieldDraft(toFieldDrafts([nameField]), "f-1", {
      name: "nazwa ",
    });
    expect(hasUnsavedChanges([nameField], drafts)).toBe(false);
  });

  it("detects edits, additions, removals and reordering", () => {
    const baseline = [nameField, nipField];
    const drafts = toFieldDrafts(baseline);
    expect(
      hasUnsavedChanges(
        baseline,
        updateFieldDraft(drafts, "f-2", { repeatable: true })
      )
    ).toBe(true);
    expect(
      hasUnsavedChanges(baseline, [...drafts, createFieldDraft(drafts)])
    ).toBe(true);
    expect(hasUnsavedChanges(baseline, removeFieldDraft(drafts, "f-1"))).toBe(
      true
    );
    expect(hasUnsavedChanges(baseline, [...drafts].reverse())).toBe(true);
  });
});

describe("validateFieldDrafts", () => {
  it("flags Fields without a name", () => {
    expect(
      validateFieldDrafts([
        draft(),
        draft({ key: "new-1", id: null, name: "   " }),
      ])
    ).toEqual({ "new-1": "Podaj nazwę pola." });
  });

  it("returns no errors for an empty list", () => {
    expect(validateFieldDrafts([])).toEqual({});
  });
});

describe("mapApiFieldErrors", () => {
  const drafts = [draft(), draft({ key: "new-1", id: null, name: "" })];

  it("maps indexed errors to their row and property", () => {
    expect(
      mapApiFieldErrors(
        [
          { field: "fields[1].name", message: "Nazwa jest wymagana." },
          { field: "fields[0].valueType", message: "Nieznany typ." },
        ],
        drafts
      )
    ).toEqual({
      formErrors: [],
      rowErrors: {
        "new-1": { name: "Nazwa jest wymagana." },
        "f-1": { valueType: "Nieznany typ." },
      },
    });
  });

  it("joins several messages for one property", () => {
    const result = mapApiFieldErrors(
      [
        { field: "fields[0].name", message: "A." },
        { field: "fields[0].name", message: "B." },
      ],
      drafts
    );
    expect(result.rowErrors["f-1"]).toEqual({ name: "A. B." });
  });

  it("puts null, unknown and out-of-range fields above the form", () => {
    expect(
      mapApiFieldErrors(
        [
          { field: null, message: "Ogólny błąd." },
          { field: "fields", message: "Lista." },
          { field: "fields[5].name", message: "Poza zakresem." },
          { field: "fields[0].id", message: "Identyfikator." },
          { field: "fields[0]", message: "Wiersz." },
        ],
        drafts
      )
    ).toEqual({
      formErrors: [
        "Ogólny błąd.",
        "Lista.",
        "Poza zakresem.",
        "Identyfikator.",
        "Wiersz.",
      ],
      rowErrors: {},
    });
  });

  it("returns nothing for no errors", () => {
    expect(mapApiFieldErrors([], drafts)).toEqual({
      formErrors: [],
      rowErrors: {},
    });
  });
});

describe("mergeRowErrors", () => {
  it("keeps API errors only while validation is hidden", () => {
    expect(
      mergeRowErrors({ a: "Podaj nazwę pola." }, { b: { name: "X" } }, false)
    ).toEqual({ b: { name: "X" } });
  });

  it("adds validation errors over API errors once shown", () => {
    expect(
      mergeRowErrors(
        { a: "Podaj nazwę pola." },
        { a: { description: "Za długi.", name: "X" } },
        true
      )
    ).toEqual({ a: { description: "Za długi.", name: "Podaj nazwę pola." } });
  });
});

describe("fieldLabel", () => {
  it("uses the name, or a numbered fallback when empty", () => {
    expect(fieldLabel(draft({ name: " NIP " }), 0)).toBe("NIP");
    expect(fieldLabel(draft({ name: "" }), 2)).toBe("pole 3");
  });
});

describe("Document Class messages", () => {
  it("joins names", () => {
    expect(formatDocumentClassNames(references)).toBe(
      "Treść odwołania, Pełnomocnictwo"
    );
    expect(formatDocumentClassNames([])).toBe("");
  });

  it("names the Document Classes that get a new Class Version", () => {
    expect(saveConfirmationMessage(references)).toBe(
      "Zapisanie utworzy nową wersję klas: Treść odwołania, Pełnomocnictwo. Dokumenty już przetworzone zachowają swoją wersję."
    );
  });

  it("says no Class Version is created when unused", () => {
    expect(saveConfirmationMessage([])).toBe(
      "Klasa danych nie jest używana w żadnej klasie dokumentu. Zapisanie nie utworzy nowych wersji klas."
    );
  });

  it("builds the saved toast", () => {
    expect(savedToastMessage("Strona", references)).toBe(
      "Zapisano klasę danych Strona. Nowe wersje klas: Treść odwołania, Pełnomocnictwo."
    );
    expect(savedToastMessage("Płatność", [])).toBe(
      "Zapisano klasę danych Płatność."
    );
  });
});
