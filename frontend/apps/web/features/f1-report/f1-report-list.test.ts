import { describe, expect, it } from "vitest";

import type { F1ReportSummaryResponse } from "@/lib/api/generated/model";

import {
  buildComparisonQuery,
  comparisonCandidate,
  countReports,
  selectionHint,
  sortReportsNewestFirst,
  toggleSelection,
} from "./f1-report-list";

const plain: F1ReportSummaryResponse = {
  id: "plain",
  ranAt: "2026-03-12T08:00:00Z",
  chosenDocumentClassName: null,
  chosenClassVersion: null,
};
const v1: F1ReportSummaryResponse = {
  id: "v1",
  ranAt: "2026-03-12T09:00:00Z",
  chosenDocumentClassName: "Pełnomocnictwo",
  chosenClassVersion: 1,
};
const v2: F1ReportSummaryResponse = {
  id: "v2",
  ranAt: "2026-03-12T10:00:00Z",
  chosenDocumentClassName: "Pełnomocnictwo",
  chosenClassVersion: 2,
};
const other: F1ReportSummaryResponse = {
  id: "other",
  ranAt: "2026-03-12T11:00:00Z",
  chosenDocumentClassName: "Treść odwołania",
  chosenClassVersion: 1,
};
const reports = [plain, v1, v2, other];

describe("sortReportsNewestFirst", () => {
  it("puts the newest run first", () => {
    expect(sortReportsNewestFirst(reports).map((r) => r.id)).toEqual([
      "other",
      "v2",
      "v1",
      "plain",
    ]);
  });

  it("keeps an empty list empty and does not mutate the input", () => {
    expect(sortReportsNewestFirst([])).toEqual([]);
    const input = [v1, v2];
    sortReportsNewestFirst(input);
    expect(input.map((r) => r.id)).toEqual(["v1", "v2"]);
  });

  it("puts invalid dates last", () => {
    const broken = { ...plain, id: "broken", ranAt: "nie-data" };
    expect(sortReportsNewestFirst([broken, v1]).map((r) => r.id)).toEqual([
      "v1",
      "broken",
    ]);
  });
});

describe("toggleSelection", () => {
  it("adds a missing id", () => {
    expect(toggleSelection(["a"], "b")).toEqual(["a", "b"]);
    expect(toggleSelection([], "a")).toEqual(["a"]);
  });

  it("removes a selected id", () => {
    expect(toggleSelection(["a", "b"], "a")).toEqual(["b"]);
  });
});

describe("comparisonCandidate", () => {
  it("orders two runs of one class from older to newer", () => {
    const candidate = comparisonCandidate(reports, ["v2", "v1"]);
    expect(candidate?.first.id).toBe("v1");
    expect(candidate?.second.id).toBe("v2");
    expect(candidate?.documentClassName).toBe("Pełnomocnictwo");
  });

  it("refuses anything but exactly two runs", () => {
    expect(comparisonCandidate(reports, [])).toBeNull();
    expect(comparisonCandidate(reports, ["v1"])).toBeNull();
    expect(comparisonCandidate(reports, ["v1", "v2", "other"])).toBeNull();
  });

  it("refuses runs of different classes or of all classes", () => {
    expect(comparisonCandidate(reports, ["v1", "other"])).toBeNull();
    expect(comparisonCandidate(reports, ["plain", "v1"])).toBeNull();
  });

  it("ignores ids that are no longer listed", () => {
    expect(comparisonCandidate(reports, ["v1", "gone"])).toBeNull();
    expect(comparisonCandidate([], ["v1", "v2"])).toBeNull();
  });
});

describe("countReports", () => {
  it("declines the noun", () => {
    expect(countReports(1)).toBe("1 raport");
    expect(countReports(2)).toBe("2 raporty");
    expect(countReports(4)).toBe("4 raporty");
    expect(countReports(5)).toBe("5 raportów");
    expect(countReports(12)).toBe("12 raportów");
    expect(countReports(22)).toBe("22 raporty");
    expect(countReports(0)).toBe("0 raportów");
  });
});

describe("selectionHint", () => {
  it("asks for two runs when nothing is selected", () => {
    expect(selectionHint(reports, [])).toBe(
      "Zaznacz dwa raporty tej samej klasy dokumentu, aby porównać jej wersje."
    );
  });

  it("asks for one more run", () => {
    expect(selectionHint(reports, ["v1"])).toContain("Zaznaczono 1 raport.");
  });

  it("names the class of a valid pair", () => {
    expect(selectionHint(reports, ["v1", "v2"])).toBe(
      "Zaznaczono 2 raporty klasy Pełnomocnictwo."
    );
  });

  it("explains a pair of different classes", () => {
    expect(selectionHint(reports, ["v1", "other"])).toContain(
      "nie dotyczą tej samej klasy dokumentu"
    );
  });

  it("explains too many runs", () => {
    expect(selectionHint(reports, ["v1", "v2", "other"])).toBe(
      "Zaznaczono 3 raporty. Porównać można dokładnie dwa raporty."
    );
  });
});

describe("buildComparisonQuery", () => {
  it("encodes the three ids", () => {
    expect(
      buildComparisonQuery({
        firstF1ReportId: "r1",
        secondF1ReportId: "r 2",
        documentClassId: "dc&1",
      })
    ).toBe("firstF1ReportId=r1&secondF1ReportId=r+2&documentClassId=dc%261");
  });
});
