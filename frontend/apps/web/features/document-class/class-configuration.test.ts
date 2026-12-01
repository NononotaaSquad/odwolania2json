import { describe, expect, it } from "vitest";

import type {
  DataClassResponse,
  DocumentClassResponse,
} from "@/lib/api/generated/model";

import type { ClassConfiguration } from "./class-configuration";
import {
  addDataClassReference,
  addKeyPhrase,
  configurationFieldPaths,
  configurationFromDocumentClass,
  containsPhrase,
  createFieldDraft,
  isConfigurationDirty,
  patchDataClassReference,
  patchField,
  removeDataClassReference,
  removeField,
  removeKeyPhrase,
  selectableDataClasses,
  toConfigurationRequest,
} from "./class-configuration";

const documentClass: DocumentClassResponse = {
  id: "dc-1",
  name: "Odpowiedź na odwołanie",
  description: "Pismo zamawiającego odpowiadające na odwołanie",
  keyPhrases: ["Odpowiedź na odwołanie"],
  fields: [
    {
      id: "f-1",
      name: "data złożenia odpowiedzi",
      description: "data prezentaty KIO",
      valueType: "DATE",
      repeatable: false,
      required: true,
    },
  ],
  dataClasses: [
    { dataClassId: "party", name: "Strona", repeatable: true, required: false },
  ],
  status: "DRAFT",
  classVersion: null,
};

function dataClass(overrides: Partial<DataClassResponse>): DataClassResponse {
  return {
    id: "id",
    name: "Strona",
    status: "ACTIVE",
    fields: [],
    documentClasses: [],
    ...overrides,
  };
}

describe("configurationFromDocumentClass", () => {
  it("maps the class into an editable configuration keyed by field id", () => {
    const configuration = configurationFromDocumentClass(documentClass);
    expect(configuration.name).toBe("Odpowiedź na odwołanie");
    expect(configuration.fields[0]).toEqual({
      key: "f-1",
      id: "f-1",
      name: "data złożenia odpowiedzi",
      description: "data prezentaty KIO",
      valueType: "DATE",
      repeatable: false,
      required: true,
    });
    expect(configuration.dataClasses).toEqual([
      {
        dataClassId: "party",
        name: "Strona",
        repeatable: true,
        required: false,
      },
    ]);
  });

  it("copies the key phrases so edits do not touch the response", () => {
    const configuration = configurationFromDocumentClass(documentClass);
    configuration.keyPhrases.push("x");
    expect(documentClass.keyPhrases).toEqual(["Odpowiedź na odwołanie"]);
  });

  it("handles a class without fields or data classes", () => {
    const configuration = configurationFromDocumentClass({
      ...documentClass,
      fields: [],
      dataClasses: [],
      keyPhrases: [],
    });
    expect(configuration.fields).toEqual([]);
    expect(configuration.dataClasses).toEqual([]);
  });
});

describe("toConfigurationRequest", () => {
  it("trims text and drops display-only data", () => {
    const configuration: ClassConfiguration = {
      name: "  Nazwa ",
      description: " Opis ",
      keyPhrases: ["fraza"],
      fields: [{ ...createFieldDraft("new"), name: " sygnatura " }],
      dataClasses: [
        {
          dataClassId: "party",
          name: "Strona",
          repeatable: true,
          required: true,
        },
      ],
    };
    expect(toConfigurationRequest(configuration)).toEqual({
      name: "Nazwa",
      description: "Opis",
      keyPhrases: ["fraza"],
      fields: [
        {
          id: null,
          name: "sygnatura",
          description: "",
          valueType: "TEXT",
          repeatable: false,
          required: false,
        },
      ],
      dataClasses: [{ dataClassId: "party", repeatable: true, required: true }],
    });
  });
});

describe("isConfigurationDirty", () => {
  const saved = configurationFromDocumentClass(documentClass);

  it("is clean for the same configuration", () => {
    expect(
      isConfigurationDirty(saved, configurationFromDocumentClass(documentClass))
    ).toBe(false);
  });

  it("ignores whitespace-only edits", () => {
    expect(
      isConfigurationDirty(saved, { ...saved, name: `${saved.name} ` })
    ).toBe(false);
  });

  it("detects a changed field description", () => {
    const fields = patchField(saved.fields, "f-1", {
      description: "data w nagłówku obok miejscowości",
    });
    expect(isConfigurationDirty(saved, { ...saved, fields })).toBe(true);
  });
});

describe("configurationFieldPaths", () => {
  it("lists the top-level paths and name and description of each field", () => {
    const configuration = configurationFromDocumentClass(documentClass);
    expect(configurationFieldPaths(configuration)).toEqual([
      "name",
      "description",
      "fields[0].name",
      "fields[0].description",
    ]);
  });

  it("lists only the top-level paths without fields", () => {
    const configuration = configurationFromDocumentClass({
      ...documentClass,
      fields: [],
    });
    expect(configurationFieldPaths(configuration)).toEqual([
      "name",
      "description",
    ]);
  });
});

describe("fields", () => {
  it("creates an empty text field", () => {
    expect(createFieldDraft("k")).toEqual({
      key: "k",
      id: null,
      name: "",
      description: "",
      valueType: "TEXT",
      repeatable: false,
      required: false,
    });
  });

  it("patches only the field with the key", () => {
    const fields = [createFieldDraft("a"), createFieldDraft("b")];
    const patched = patchField(fields, "b", { required: true });
    expect(patched[0]?.required).toBe(false);
    expect(patched[1]?.required).toBe(true);
  });

  it("removes a field and ignores unknown keys", () => {
    const fields = [createFieldDraft("a"), createFieldDraft("b")];
    expect(removeField(fields, "a").map((field) => field.key)).toEqual(["b"]);
    expect(removeField(fields, "x")).toHaveLength(2);
  });
});

describe("key phrases", () => {
  it("adds a trimmed phrase", () => {
    expect(addKeyPhrase(["a"], "  Odpowiedź na odwołanie ")).toEqual([
      "a",
      "Odpowiedź na odwołanie",
    ]);
  });

  it("ignores empty and duplicate phrases regardless of case", () => {
    expect(addKeyPhrase(["Odpowiedź"], "   ")).toEqual(["Odpowiedź"]);
    expect(addKeyPhrase(["Odpowiedź"], "ODPOWIEDŹ")).toEqual(["Odpowiedź"]);
    expect(containsPhrase([], "a")).toBe(false);
  });

  it("removes a phrase", () => {
    expect(removeKeyPhrase(["a", "b"], "a")).toEqual(["b"]);
    expect(removeKeyPhrase([], "a")).toEqual([]);
  });
});

describe("data class references", () => {
  const all = [
    dataClass({ id: "payment", name: "Płatność" }),
    dataClass({ id: "party", name: "Strona" }),
    dataClass({ id: "old", name: "Archiwalna", status: "ARCHIVED" }),
  ];

  it("offers active data classes that are not yet used, by name", () => {
    const selected = [
      {
        dataClassId: "party",
        name: "Strona",
        repeatable: true,
        required: false,
      },
    ];
    expect(selectableDataClasses(all, selected).map((item) => item.id)).toEqual(
      ["payment"]
    );
    expect(selectableDataClasses([], [])).toEqual([]);
  });

  it("adds a reference once", () => {
    const added = addDataClassReference([], { id: "party", name: "Strona" });
    expect(added).toEqual([
      {
        dataClassId: "party",
        name: "Strona",
        repeatable: false,
        required: false,
      },
    ]);
    expect(
      addDataClassReference(added, { id: "party", name: "Strona" })
    ).toHaveLength(1);
  });

  it("patches and removes a reference", () => {
    const added = addDataClassReference([], { id: "party", name: "Strona" });
    expect(
      patchDataClassReference(added, "party", { repeatable: true })[0]
        ?.repeatable
    ).toBe(true);
    expect(removeDataClassReference(added, "party")).toEqual([]);
  });
});
