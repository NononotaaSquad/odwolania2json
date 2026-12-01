import { describe, expect, it } from "vitest";

import type { MissResponse } from "@/lib/api/generated/model";

import {
  filterMissesForField,
  formatQuotedValue,
  missKindLabel,
  missMarkerLabel,
  missMarkerTone,
  missesSheetTitle,
} from "./misses";

describe("missKindLabel", () => {
  it("names every kind in Polish", () => {
    expect(missKindLabel("WRONG_VALUE")).toBe("Błędna wartość");
    expect(missKindLabel("MISSING_VALUE")).toBe("Brak wartości");
    expect(missKindLabel("EXTRA_VALUE")).toBe("Nadmiarowa wartość");
  });
});

describe("missMarkerLabel", () => {
  it("names the markers", () => {
    expect(missMarkerLabel("MISCLASSIFIED")).toBe("błędna klasyfikacja");
    expect(missMarkerLabel("FAILED")).toBe("nieudany");
  });

  it("is null without a marker", () => {
    expect(missMarkerLabel(null)).toBeNull();
    expect(missMarkerLabel(undefined)).toBeNull();
  });
});

describe("missMarkerTone", () => {
  it("maps markers to tones", () => {
    expect(missMarkerTone("MISCLASSIFIED")).toBe("warning");
    expect(missMarkerTone("FAILED")).toBe("destructive");
    expect(missMarkerTone(null)).toBeNull();
    expect(missMarkerTone(undefined)).toBeNull();
  });
});

describe("formatQuotedValue", () => {
  it("wraps a value in Polish quotation marks", () => {
    expect(formatQuotedValue("Budex Sp. z o.o.")).toBe("„Budex Sp. z o.o.”");
  });

  it("shows a dash for an empty value", () => {
    expect(formatQuotedValue(null)).toBe("—");
    expect(formatQuotedValue(undefined)).toBe("—");
    expect(formatQuotedValue("  ")).toBe("—");
  });
});

const miss = (overrides: Partial<MissResponse>): MissResponse => ({
  trainingSetDocumentName: "pelnomocnictwo-01.pdf",
  documentClassName: "Pełnomocnictwo",
  fieldName: "nazwa",
  kind: "WRONG_VALUE",
  ...overrides,
});

describe("filterMissesForField", () => {
  const misses = [
    miss({ trainingSetDocumentName: "a", dataClassName: "Strona" }),
    miss({ trainingSetDocumentName: "b", dataClassName: "Płatność" }),
    miss({ trainingSetDocumentName: "c", dataClassName: null }),
    miss({ trainingSetDocumentName: "d" }),
  ];

  it("keeps the misses of the field's Data Class", () => {
    expect(
      filterMissesForField(misses, "Strona").map(
        (m) => m.trainingSetDocumentName
      )
    ).toEqual(["a"]);
  });

  it("keeps class fields without a Data Class", () => {
    expect(
      filterMissesForField(misses, null).map((m) => m.trainingSetDocumentName)
    ).toEqual(["c", "d"]);
  });

  it("keeps an empty list empty", () => {
    expect(filterMissesForField([], "Strona")).toEqual([]);
  });
});

describe("missesSheetTitle", () => {
  it("names the field and the class", () => {
    expect(missesSheetTitle("pełnomocnik", "Pełnomocnictwo")).toBe(
      "Rozbieżności: pełnomocnik (Pełnomocnictwo)"
    );
  });
});
