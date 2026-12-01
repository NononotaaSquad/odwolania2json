import { describe, expect, it } from "vitest";

import { formatDataClassDifference, parseClassExport } from "./class-import";

const classExport = {
  name: "Pełnomocnictwo",
  description: "Dokument udzielenia pełnomocnictwa",
  keyPhrases: ["pełnomocnictwo"],
  fields: [
    {
      name: "data udzielenia",
      description: "",
      valueType: "DATE",
      repeatable: false,
      required: true,
    },
  ],
  dataClasses: [
    {
      name: "Strona",
      repeatable: true,
      required: false,
      fields: [
        {
          name: "nazwa",
          description: "",
          valueType: "TEXT",
          repeatable: false,
          required: true,
        },
      ],
    },
  ],
};

describe("parseClassExport", () => {
  it("reads a Class Export", () => {
    expect(parseClassExport(JSON.stringify(classExport))).toEqual(classExport);
  });

  it("rejects text that is not JSON", () => {
    expect(parseClassExport("{")).toBeNull();
    expect(parseClassExport("")).toBeNull();
  });

  it("rejects JSON of another shape", () => {
    expect(parseClassExport(JSON.stringify({ name: "x" }))).toBeNull();
    expect(parseClassExport(JSON.stringify([]))).toBeNull();
    expect(
      parseClassExport(JSON.stringify({ ...classExport, name: "" }))
    ).toBeNull();
  });

  it("rejects an unknown Value Type", () => {
    const broken = {
      ...classExport,
      fields: [{ ...classExport.fields[0], valueType: "MONEY" }],
    };
    expect(parseClassExport(JSON.stringify(broken))).toBeNull();
  });
});

describe("formatDataClassDifference", () => {
  it("names the Data Class and its differing Fields", () => {
    expect(
      formatDataClassDifference({
        dataClassName: "Strona",
        differingFieldNames: ["nazwa", "NIP"],
      })
    ).toBe("Klasa danych Strona różni się polami: nazwa, NIP.");
  });
});
