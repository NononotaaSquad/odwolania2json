import { describe, expect, it } from "vitest";

import type { DocumentClassResponse } from "@/lib/api/generated/model";

import {
  classExportFileName,
  countArchived,
  formatAcceptedCount,
  formatChangedValues,
  formatClassVersion,
  formatConfidence,
  formatDocumentClassStatus,
  formatPage,
  formatPageRange,
  formatQuote,
  isLongQuote,
  joinNames,
  nextClassVersion,
  pluralizePl,
  previewKeyPhrases,
  sortDocumentClasses,
  visibleDocumentClasses,
} from "./document-class-format";

function documentClass(
  overrides: Partial<DocumentClassResponse> = {}
): DocumentClassResponse {
  return {
    id: "id",
    name: "Pełnomocnictwo",
    description: "",
    keyPhrases: [],
    fields: [],
    dataClasses: [],
    status: "ACTIVE",
    classVersion: 1,
    ...overrides,
  };
}

describe("formatClassVersion", () => {
  it("prefixes the version with v", () => {
    expect(formatClassVersion(3)).toBe("v3");
  });

  it("shows a dash for a Draft without a version", () => {
    expect(formatClassVersion(null)).toBe("—");
    expect(formatClassVersion(undefined)).toBe("—");
  });
});

describe("formatDocumentClassStatus", () => {
  it("adds the version to an active class", () => {
    expect(formatDocumentClassStatus("ACTIVE", 1)).toBe("Aktywna · v1");
  });

  it("shows only the label for drafts, archived classes and missing versions", () => {
    expect(formatDocumentClassStatus("DRAFT", null)).toBe("Wersja robocza");
    expect(formatDocumentClassStatus("ARCHIVED", 2)).toBe("Zarchiwizowana");
    expect(formatDocumentClassStatus("ACTIVE", null)).toBe("Aktywna");
  });
});

describe("nextClassVersion", () => {
  it("increments the version", () => {
    expect(nextClassVersion(2)).toBe(3);
  });

  it("starts at 1 without a version", () => {
    expect(nextClassVersion(null)).toBe(1);
    expect(nextClassVersion(undefined)).toBe(1);
  });
});

describe("sortDocumentClasses", () => {
  it("puts active classes first, then drafts, then archived, each by name", () => {
    const sorted = sortDocumentClasses([
      documentClass({
        id: "1",
        name: "Odpowiedź na odwołanie",
        status: "DRAFT",
      }),
      documentClass({ id: "2", name: "Treść odwołania" }),
      documentClass({ id: "3", name: "Archiwalna", status: "ARCHIVED" }),
      documentClass({ id: "4", name: "Pełnomocnictwo" }),
      documentClass({ id: "5", name: "Potwierdzenie przelewu" }),
    ]);
    expect(sorted.map((item) => item.id)).toEqual(["4", "5", "2", "1", "3"]);
  });

  it("does not mutate the input and handles an empty list", () => {
    const input = [
      documentClass({ id: "b", name: "B" }),
      documentClass({ id: "a", name: "A" }),
    ];
    sortDocumentClasses(input);
    expect(input.map((item) => item.id)).toEqual(["b", "a"]);
    expect(sortDocumentClasses([])).toEqual([]);
  });
});

describe("visibleDocumentClasses and countArchived", () => {
  const classes = [
    documentClass({ id: "1", status: "ARCHIVED" }),
    documentClass({ id: "2", status: "DRAFT" }),
  ];

  it("hides archived classes unless asked", () => {
    expect(
      visibleDocumentClasses(classes, false).map((item) => item.id)
    ).toEqual(["2"]);
    expect(
      visibleDocumentClasses(classes, true).map((item) => item.id)
    ).toEqual(["2", "1"]);
  });

  it("counts archived classes", () => {
    expect(countArchived(classes)).toBe(1);
    expect(countArchived([])).toBe(0);
  });
});

describe("previewKeyPhrases", () => {
  it("shows at most two phrases and counts the rest", () => {
    expect(previewKeyPhrases(["a", "b", "c", "d"])).toEqual({
      shown: ["a", "b"],
      hiddenCount: 2,
    });
  });

  it("handles short and empty lists and a zero limit", () => {
    expect(previewKeyPhrases(["a"])).toEqual({ shown: ["a"], hiddenCount: 0 });
    expect(previewKeyPhrases([])).toEqual({ shown: [], hiddenCount: 0 });
    expect(previewKeyPhrases(["a", "b"], 0)).toEqual({
      shown: [],
      hiddenCount: 2,
    });
  });
});

describe("joinNames", () => {
  it("joins names with commas", () => {
    expect(joinNames(["Strona", "Płatność"])).toBe("Strona, Płatność");
  });

  it("shows a dash for an empty list", () => {
    expect(joinNames([])).toBe("—");
  });
});

describe("formatConfidence", () => {
  it("uses a decimal comma and two decimals", () => {
    expect(formatConfidence(0.42)).toBe("0,42");
    expect(formatConfidence(1)).toBe("1,00");
    expect(formatConfidence(0)).toBe("0,00");
  });

  it("shows a dash for missing or invalid values", () => {
    expect(formatConfidence(null)).toBe("—");
    expect(formatConfidence(undefined)).toBe("—");
    expect(formatConfidence(Number.NaN)).toBe("—");
  });
});

describe("formatPage and formatPageRange", () => {
  it("formats a single page", () => {
    expect(formatPage(3)).toBe("s. 3");
    expect(formatPageRange(4, 4)).toBe("s. 4");
  });

  it("formats a range with an en dash", () => {
    expect(formatPageRange(1, 8)).toBe("s. 1–8");
  });
});

describe("formatQuote and isLongQuote", () => {
  it("wraps a quote in Polish quotation marks", () => {
    expect(formatQuote(" Wrocław, dnia 12 marca 2026 r. ")).toBe(
      "„Wrocław, dnia 12 marca 2026 r.”"
    );
  });

  it("shows a dash for an empty quote", () => {
    expect(formatQuote("  ")).toBe("—");
  });

  it("marks quotes longer than the preview", () => {
    expect(isLongQuote("a".repeat(140))).toBe(false);
    expect(isLongQuote("a".repeat(141))).toBe(true);
  });
});

describe("pluralizePl", () => {
  it("picks the Polish plural form", () => {
    const forms = ["dokument", "dokumenty", "dokumentów"] as const;
    expect(pluralizePl(1, ...forms)).toBe("dokument");
    expect(pluralizePl(3, ...forms)).toBe("dokumenty");
    expect(pluralizePl(5, ...forms)).toBe("dokumentów");
    expect(pluralizePl(12, ...forms)).toBe("dokumentów");
    expect(pluralizePl(22, ...forms)).toBe("dokumenty");
    expect(pluralizePl(0, ...forms)).toBe("dokumentów");
  });
});

describe("formatChangedValues", () => {
  it("declines the noun", () => {
    expect(formatChangedValues(1)).toBe(
      "Zmieniono 1 wartość względem poprzedniej próby"
    );
    expect(formatChangedValues(3)).toBe(
      "Zmieniono 3 wartości względem poprzedniej próby"
    );
    expect(formatChangedValues(0)).toBe(
      "Zmieniono 0 wartości względem poprzedniej próby"
    );
  });
});

describe("formatAcceptedCount", () => {
  it("says how many suggestions were accepted", () => {
    expect(formatAcceptedCount(4, 4)).toBe("Zaakceptowano 4 z 4");
    expect(formatAcceptedCount(0, 0)).toBe("Zaakceptowano 0 z 0");
  });
});

describe("classExportFileName", () => {
  it("uses the class name", () => {
    expect(classExportFileName("Pełnomocnictwo")).toBe("Pełnomocnictwo.json");
  });

  it("replaces characters a file name cannot hold", () => {
    expect(classExportFileName("A/B: C")).toBe("A-B- C.json");
  });

  it("falls back for an empty name", () => {
    expect(classExportFileName("  ")).toBe("klasa-dokumentu.json");
  });
});
