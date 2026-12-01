import { describe, expect, it } from "vitest";

import type { FieldF1ComparisonResponse } from "@/lib/api/generated/model";

import {
  chartHeight,
  comparisonMeta,
  deltaTone,
  f1Delta,
  parseComparisonParams,
  sortFieldsByChange,
  toChartRows,
} from "./f1-comparison";

describe("parseComparisonParams", () => {
  it("reads the three ids", () => {
    expect(
      parseComparisonParams({
        firstF1ReportId: "r1",
        secondF1ReportId: "r2",
        documentClassId: "dc",
      })
    ).toEqual({
      firstF1ReportId: "r1",
      secondF1ReportId: "r2",
      documentClassId: "dc",
    });
  });

  it("takes the first of repeated values and trims them", () => {
    expect(
      parseComparisonParams({
        firstF1ReportId: [" r1 ", "x"],
        secondF1ReportId: "r2",
        documentClassId: "dc",
      })
    ).toEqual({
      firstF1ReportId: "r1",
      secondF1ReportId: "r2",
      documentClassId: "dc",
    });
  });

  it("returns null when an id is missing or blank", () => {
    expect(parseComparisonParams({})).toBeNull();
    expect(
      parseComparisonParams({
        firstF1ReportId: "r1",
        secondF1ReportId: "r2",
      })
    ).toBeNull();
    expect(
      parseComparisonParams({
        firstF1ReportId: "r1",
        secondF1ReportId: " ",
        documentClassId: "dc",
      })
    ).toBeNull();
    expect(
      parseComparisonParams({
        firstF1ReportId: [],
        secondF1ReportId: "r2",
        documentClassId: "dc",
      })
    ).toBeNull();
  });
});

describe("f1Delta", () => {
  it("subtracts the first from the second", () => {
    expect(f1Delta(0.71, 0.93)).toBe(0.22);
    expect(f1Delta(0.9, 0.85)).toBe(-0.05);
    expect(f1Delta(0.5, 0.5)).toBe(0);
  });

  it("is null when either value is missing", () => {
    expect(f1Delta(null, 0.9)).toBeNull();
    expect(f1Delta(0.9, undefined)).toBeNull();
    expect(f1Delta(Number.NaN, 0.9)).toBeNull();
  });
});

describe("deltaTone", () => {
  it("maps the sign to a tone", () => {
    expect(deltaTone(0.22)).toBe("gain");
    expect(deltaTone(-0.05)).toBe("loss");
    expect(deltaTone(0)).toBe("none");
    expect(deltaTone(0.004)).toBe("none");
    expect(deltaTone(null)).toBe("none");
  });
});

const fields: FieldF1ComparisonResponse[] = [
  { fieldName: "sygnatura", dataClassName: null, firstF1: 0.9, secondF1: 0.95 },
  {
    fieldName: "pełnomocnik",
    dataClassName: null,
    firstF1: 0.71,
    secondF1: 0.93,
  },
  { fieldName: "nazwa", dataClassName: "Strona", firstF1: 0.8, secondF1: 0.7 },
  { fieldName: "nowe pole", dataClassName: null, firstF1: null, secondF1: 0.5 },
  { fieldName: "adres", dataClassName: "Strona", firstF1: 0.6, secondF1: 0.62 },
];

describe("sortFieldsByChange", () => {
  it("puts the largest absolute change first and fields without a change last", () => {
    expect(sortFieldsByChange(fields).map((f) => f.fieldName)).toEqual([
      "pełnomocnik",
      "nazwa",
      "sygnatura",
      "adres",
      "nowe pole",
    ]);
  });

  it("breaks ties by label", () => {
    const tied: FieldF1ComparisonResponse[] = [
      { fieldName: "b", firstF1: 0.5, secondF1: 0.6 },
      { fieldName: "a", firstF1: 0.6, secondF1: 0.5 },
    ];
    expect(sortFieldsByChange(tied).map((f) => f.fieldName)).toEqual([
      "a",
      "b",
    ]);
  });

  it("keeps an empty list empty", () => {
    expect(sortFieldsByChange([])).toEqual([]);
  });
});

describe("toChartRows", () => {
  it("labels rows and keeps missing values as null", () => {
    expect(
      toChartRows([
        {
          fieldName: "nazwa",
          dataClassName: "Strona",
          firstF1: 0.8,
          secondF1: 0.7,
        },
        { fieldName: "nowe pole", firstF1: undefined, secondF1: 0.5 },
      ])
    ).toEqual([
      { key: "Strona:nazwa", label: "Strona · nazwa", first: 0.8, second: 0.7 },
      { key: ":nowe pole", label: "nowe pole", first: null, second: 0.5 },
    ]);
  });
});

describe("chartHeight", () => {
  it("gives every field 40 px plus the axis", () => {
    expect(chartHeight(3)).toBe(176);
    expect(chartHeight(0)).toBe(96);
  });
});

describe("comparisonMeta", () => {
  it("names both versions with their run dates", () => {
    expect(
      comparisonMeta(
        { classVersion: 1, ranAt: "2026-03-12T09:15:00Z" },
        { classVersion: 2, ranAt: "2026-03-12T10:40:00Z" }
      )
    ).toBe("v1 z 12.03.2026, 10:15 i v2 z 12.03.2026, 11:40");
  });

  it("leaves out unknown dates", () => {
    expect(
      comparisonMeta(
        { classVersion: 1, ranAt: null },
        { classVersion: 2, ranAt: undefined }
      )
    ).toBe("v1 i v2");
  });
});
