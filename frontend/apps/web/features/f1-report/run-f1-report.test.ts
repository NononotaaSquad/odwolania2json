import { describe, expect, it } from "vitest";

import type { DocumentClassResponse } from "@/lib/api/generated/model";

import {
  ACTIVE_VERSION,
  ALL_CLASSES,
  classVersionOptions,
  documentClassOptions,
  fieldErrorMessage,
  toRunF1ReportRequest,
} from "./run-f1-report";

const documentClass = (
  overrides: Partial<DocumentClassResponse>
): DocumentClassResponse => ({
  id: "dc",
  name: "Pełnomocnictwo",
  description: "",
  keyPhrases: [],
  fields: [],
  dataClasses: [],
  status: "ACTIVE",
  classVersion: 2,
  ...overrides,
});

describe("documentClassOptions", () => {
  it("starts with all classes and lists active classes by name", () => {
    expect(
      documentClassOptions([
        documentClass({ id: "t", name: "Treść odwołania" }),
        documentClass({ id: "d", name: "Odpowiedź", status: "DRAFT" }),
        documentClass({ id: "p", name: "Pełnomocnictwo" }),
        documentClass({ id: "a", name: "Archiwum", status: "ARCHIVED" }),
      ])
    ).toEqual([
      { value: ALL_CLASSES, label: "Wszystkie aktywne wersje" },
      { value: "p", label: "Pełnomocnictwo" },
      { value: "t", label: "Treść odwołania" },
    ]);
  });

  it("offers only all classes for an empty list", () => {
    expect(documentClassOptions([])).toEqual([
      { value: ALL_CLASSES, label: "Wszystkie aktywne wersje" },
    ]);
  });
});

describe("classVersionOptions", () => {
  it("lists the active version, then the versions newest first", () => {
    expect(classVersionOptions(3)).toEqual([
      { value: ACTIVE_VERSION, label: "Aktywna wersja (v3)" },
      { value: "3", label: "v3" },
      { value: "2", label: "v2" },
      { value: "1", label: "v1" },
    ]);
  });

  it("offers only the active version without a known version", () => {
    const onlyActive = [{ value: ACTIVE_VERSION, label: "Aktywna wersja" }];
    expect(classVersionOptions(null)).toEqual(onlyActive);
    expect(classVersionOptions(undefined)).toEqual(onlyActive);
    expect(classVersionOptions(0)).toEqual(onlyActive);
    expect(classVersionOptions(1.5)).toEqual(onlyActive);
  });
});

describe("toRunF1ReportRequest", () => {
  it("runs on all active versions without a class", () => {
    expect(toRunF1ReportRequest(ALL_CLASSES, "2")).toEqual({
      documentClassId: null,
      classVersion: null,
    });
    expect(toRunF1ReportRequest("", ACTIVE_VERSION)).toEqual({
      documentClassId: null,
      classVersion: null,
    });
  });

  it("runs on the active version of a class", () => {
    expect(toRunF1ReportRequest("dc", ACTIVE_VERSION)).toEqual({
      documentClassId: "dc",
      classVersion: null,
    });
  });

  it("runs on a chosen version", () => {
    expect(toRunF1ReportRequest("dc", "1")).toEqual({
      documentClassId: "dc",
      classVersion: 1,
    });
  });

  it("ignores an invalid version", () => {
    expect(toRunF1ReportRequest("dc", "0").classVersion).toBeNull();
    expect(toRunF1ReportRequest("dc", "abc").classVersion).toBeNull();
  });
});

describe("fieldErrorMessage", () => {
  const fieldErrors = [
    { field: "classVersion", message: "Wersja klasy nie istnieje." },
    { field: null, message: "Błąd ogólny." },
  ];

  it("finds the message of a field", () => {
    expect(fieldErrorMessage(fieldErrors, "classVersion")).toBe(
      "Wersja klasy nie istnieje."
    );
  });

  it("is undefined for a field without an error", () => {
    expect(fieldErrorMessage(fieldErrors, "documentClassId")).toBeUndefined();
    expect(fieldErrorMessage([], "classVersion")).toBeUndefined();
  });
});
