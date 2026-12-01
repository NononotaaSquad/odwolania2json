import { describe, expect, it } from "vitest";

import type {
  ClassTrialPageRangeResponse,
  ClassTrialResponse,
  ExtractedValueResponse,
} from "@/lib/api/generated/model";

import {
  diffTrialResults,
  formatExtractedValueLabel,
  isRequiredEmpty,
  NO_TRIAL_RUNS,
  nextTrialRuns,
  normalizeValue,
  pageRangeKey,
  requiredFieldNames,
  trialFileKey,
} from "./trial-diff";

function value(
  overrides: Partial<ExtractedValueResponse> = {}
): ExtractedValueResponse {
  return {
    fieldName: "data złożenia odpowiedzi",
    dataClassName: null,
    itemIndex: 0,
    valueType: "DATE",
    value: null,
    evidence: null,
    ...overrides,
  };
}

function trial(
  values: ExtractedValueResponse[],
  range: Partial<ClassTrialPageRangeResponse> = {}
): ClassTrialResponse {
  return {
    pageRanges: [
      {
        firstPage: 1,
        lastPage: 3,
        documentClassName: "Odpowiedź na odwołanie",
        trialledClassWon: true,
        classificationReason: "Tytuł pisma brzmi „Odpowiedź na odwołanie”.",
        extractedValues: values,
        ...range,
      },
    ],
  };
}

describe("diffTrialResults", () => {
  it("does not compare the first run", () => {
    const comparison = diffTrialResults(null, trial([value()]));
    expect(comparison.comparedWithPrevious).toBe(false);
    expect(comparison.changedCount).toBe(0);
    expect(comparison.ranges[0]?.values[0]?.changed).toBe(false);
  });

  it("marks a value that differs from the previous run", () => {
    const comparison = diffTrialResults(
      trial([value({ value: null })]),
      trial([value({ value: "2026-03-12" })])
    );
    expect(comparison.comparedWithPrevious).toBe(true);
    expect(comparison.changedCount).toBe(1);
    expect(comparison.ranges[0]?.values[0]).toMatchObject({
      changed: true,
      previousValue: null,
    });
  });

  it("keeps the previous value of a changed value", () => {
    const comparison = diffTrialResults(
      trial([value({ value: "2026-03-10" })]),
      trial([value({ value: "2026-03-12" })])
    );
    expect(comparison.ranges[0]?.values[0]?.previousValue).toBe("2026-03-10");
  });

  it("treats blank and missing values as equal", () => {
    const comparison = diffTrialResults(
      trial([value({ value: "  " })]),
      trial([value({ value: undefined })])
    );
    expect(comparison.changedCount).toBe(0);
  });

  it("leaves unchanged values unmarked", () => {
    const comparison = diffTrialResults(
      trial([value({ value: "KIO 123/26", fieldName: "sygnatura" })]),
      trial([value({ value: "KIO 123/26", fieldName: "sygnatura" })])
    );
    expect(comparison.ranges[0]?.values[0]?.changed).toBe(false);
    expect(comparison.ranges[0]?.values[0]?.previousValue).toBeNull();
  });

  it("matches repeated values by Data Class, item and order", () => {
    const party = (name: string, itemIndex: number) =>
      value({
        fieldName: "nazwa",
        dataClassName: "Strona",
        itemIndex,
        value: name,
        valueType: "TEXT",
      });
    const comparison = diffTrialResults(
      trial([party("Budex Sp. z o.o.", 0), party("Gmina Wrocław", 1)]),
      trial([party("Budex Sp. z o.o.", 0), party("Gmina Wrocław – Zarząd", 1)])
    );
    expect(comparison.ranges[0]?.values.map((item) => item.changed)).toEqual([
      false,
      true,
    ]);
    expect(comparison.changedCount).toBe(1);
  });

  it("counts values of a page range missing from the previous run", () => {
    const comparison = diffTrialResults(
      trial([value({ value: "2026-03-12" })], { firstPage: 1, lastPage: 2 }),
      trial([value({ value: "2026-03-12" })], { firstPage: 1, lastPage: 3 })
    );
    expect(comparison.changedCount).toBe(1);
  });

  it("handles a run without page ranges", () => {
    const comparison = diffTrialResults(trial([]), { pageRanges: [] });
    expect(comparison.ranges).toEqual([]);
    expect(comparison.changedCount).toBe(0);
  });
});

describe("nextTrialRuns", () => {
  const first = { fileKey: "a.pdf", result: trial([]) };
  const second = { fileKey: "a.pdf", result: trial([value()]) };

  it("starts without a previous run", () => {
    expect(nextTrialRuns(NO_TRIAL_RUNS, first)).toEqual({
      previous: null,
      latest: first,
    });
  });

  it("keeps the latest run of the same file as the previous one", () => {
    expect(nextTrialRuns({ previous: null, latest: first }, second)).toEqual({
      previous: first,
      latest: second,
    });
  });

  it("drops the comparison when the file changes", () => {
    const other = { fileKey: "b.pdf", result: trial([]) };
    expect(
      nextTrialRuns({ previous: null, latest: first }, other).previous
    ).toBeNull();
  });
});

describe("helpers", () => {
  it("normalizes values", () => {
    expect(normalizeValue(" a ")).toBe("a");
    expect(normalizeValue("")).toBeNull();
    expect(normalizeValue(null)).toBeNull();
    expect(normalizeValue(undefined)).toBeNull();
  });

  it("keys page ranges and files", () => {
    expect(pageRangeKey({ firstPage: 1, lastPage: 8 })).toBe("1-8");
    expect(trialFileKey({ name: "a.pdf", size: 10, lastModified: 5 })).toBe(
      "a.pdf:10:5"
    );
  });

  it("collects required Field names", () => {
    expect(
      requiredFieldNames([
        { name: " data złożenia odpowiedzi ", required: true },
        { name: "sygnatura", required: false },
      ])
    ).toEqual(new Set(["data złożenia odpowiedzi"]));
    expect(requiredFieldNames([]).size).toBe(0);
  });

  it("flags an empty Required Field of the class only", () => {
    const required = new Set(["data złożenia odpowiedzi"]);
    expect(isRequiredEmpty(value(), required)).toBe(true);
    expect(isRequiredEmpty(value({ value: "2026-03-12" }), required)).toBe(
      false
    );
    expect(isRequiredEmpty(value({ fieldName: "sygnatura" }), required)).toBe(
      false
    );
    expect(isRequiredEmpty(value({ dataClassName: "Strona" }), required)).toBe(
      false
    );
  });

  it("labels values with their Data Class", () => {
    expect(formatExtractedValueLabel(value({ fieldName: "sygnatura" }))).toBe(
      "sygnatura"
    );
    expect(
      formatExtractedValueLabel(
        value({ fieldName: "nazwa", dataClassName: "Strona", itemIndex: 1 })
      )
    ).toBe("Strona · 1 · nazwa");
  });
});
