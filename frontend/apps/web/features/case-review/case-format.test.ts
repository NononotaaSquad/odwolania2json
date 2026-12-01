import { describe, expect, it } from "vitest";

import {
  CASE_STATUS_LABELS,
  DOCUMENT_FORMS,
  DOCUMENT_STATUS_LABELS,
  EMPTY_VALUE,
  JSON_FILE_FORMS,
  PARTY_ROLE_LABELS,
  SOURCE_FILE_FORMS,
  caseStatusTone,
  documentStatusTone,
  formatClassVersion,
  formatConfidence,
  formatCount,
  formatDateTime,
  formatFieldValue,
  formatFileSize,
  formatPage,
  formatPageRange,
  polishPluralForm,
} from "./case-format";

const normalizeSpaces = (text: string) => text.replace(/\s/g, " ");

describe("formatDateTime", () => {
  it("formats an ISO timestamp in Polish time", () => {
    expect(formatDateTime("2026-03-12T13:05:00Z")).toBe("12.03.2026, 14:05");
  });

  it("follows summer time", () => {
    expect(formatDateTime("2026-07-01T08:00:00Z")).toBe("01.07.2026, 10:00");
  });

  it("returns a dash for missing or invalid values", () => {
    expect(formatDateTime(null)).toBe(EMPTY_VALUE);
    expect(formatDateTime(undefined)).toBe(EMPTY_VALUE);
    expect(formatDateTime("")).toBe(EMPTY_VALUE);
    expect(formatDateTime("not a date")).toBe(EMPTY_VALUE);
  });
});

describe("formatConfidence", () => {
  it("uses a decimal comma and two decimals", () => {
    expect(formatConfidence(0.42)).toBe("0,42");
    expect(formatConfidence(1)).toBe("1,00");
    expect(formatConfidence(0)).toBe("0,00");
    expect(formatConfidence(0.935)).toMatch(/^0,9[34]$/);
  });

  it("returns a dash for missing values", () => {
    expect(formatConfidence(null)).toBe(EMPTY_VALUE);
    expect(formatConfidence(undefined)).toBe(EMPTY_VALUE);
    expect(formatConfidence(Number.NaN)).toBe(EMPTY_VALUE);
  });
});

describe("formatFileSize", () => {
  it("shows megabytes with one decimal", () => {
    expect(formatFileSize(4.2 * 1024 * 1024)).toBe("4,2 MB");
    expect(formatFileSize(0)).toBe("0,0 MB");
  });

  it("returns a dash for invalid sizes", () => {
    expect(formatFileSize(-1)).toBe(EMPTY_VALUE);
    expect(formatFileSize(Number.NaN)).toBe(EMPTY_VALUE);
  });
});

describe("formatPage and formatPageRange", () => {
  it("formats a single page", () => {
    expect(formatPage(3)).toBe("s. 3");
    expect(formatPageRange({ firstPage: 4, lastPage: 4 })).toBe("s. 4");
  });

  it("formats a range with an en dash", () => {
    expect(formatPageRange({ firstPage: 1, lastPage: 8 })).toBe("s. 1–8");
  });

  it("returns a dash without a range", () => {
    expect(formatPageRange(null)).toBe(EMPTY_VALUE);
    expect(formatPageRange(undefined)).toBe(EMPTY_VALUE);
  });
});

describe("formatClassVersion", () => {
  it("names the version", () => {
    expect(formatClassVersion(1)).toBe("v1");
    expect(formatClassVersion(12)).toBe("v12");
  });

  it("returns null without a version", () => {
    expect(formatClassVersion(null)).toBeNull();
    expect(formatClassVersion(undefined)).toBeNull();
  });
});

describe("polishPluralForm and formatCount", () => {
  it("declines nouns after numbers", () => {
    expect(formatCount(1, DOCUMENT_FORMS)).toBe("1 dokument");
    expect(formatCount(3, DOCUMENT_FORMS)).toBe("3 dokumenty");
    expect(formatCount(5, DOCUMENT_FORMS)).toBe("5 dokumentów");
    expect(formatCount(0, DOCUMENT_FORMS)).toBe("0 dokumentów");
  });

  it("uses the many form for 12 to 14", () => {
    expect(polishPluralForm(12, SOURCE_FILE_FORMS)).toBe("plików źródłowych");
    expect(polishPluralForm(14, SOURCE_FILE_FORMS)).toBe("plików źródłowych");
  });

  it("uses the few form for 22 to 24", () => {
    expect(polishPluralForm(22, SOURCE_FILE_FORMS)).toBe("pliki źródłowe");
    expect(formatCount(24, JSON_FILE_FORMS)).toBe("24 pliki JSON");
  });

  it("uses the many form for 11 and 21", () => {
    expect(formatCount(11, JSON_FILE_FORMS)).toBe("11 plików JSON");
    expect(formatCount(21, JSON_FILE_FORMS)).toBe("21 plików JSON");
  });
});

describe("status labels and tones", () => {
  it("labels every Case Status", () => {
    expect(CASE_STATUS_LABELS.PROCESSING).toBe("W przetwarzaniu");
    expect(CASE_STATUS_LABELS.TO_REVIEW).toBe("Do weryfikacji");
    expect(CASE_STATUS_LABELS.APPROVED).toBe("Zatwierdzona");
  });

  it("labels every Document Status and Party Role", () => {
    expect(DOCUMENT_STATUS_LABELS.EXTRACTED).toBe("Wyodrębniony");
    expect(DOCUMENT_STATUS_LABELS.FAILED).toBe("Nieudany");
    expect(PARTY_ROLE_LABELS.PELNOMOCNIK).toBe("pełnomocnik");
  });

  it("maps Case Status to a tone", () => {
    expect(caseStatusTone("PROCESSING")).toBe("processing");
    expect(caseStatusTone("TO_REVIEW")).toBe("warning");
    expect(caseStatusTone("APPROVED")).toBe("success");
  });

  it("maps Document Status to a tone", () => {
    expect(documentStatusTone("PROCESSING")).toBe("processing");
    expect(documentStatusTone("EXTRACTED")).toBe("neutral");
    expect(documentStatusTone("FAILED")).toBe("destructive");
  });
});

describe("formatFieldValue", () => {
  it("formats calendar dates", () => {
    expect(formatFieldValue("2026-03-12", "DATE")).toBe("12.03.2026");
  });

  it("keeps dates it cannot read", () => {
    expect(formatFieldValue("12 marca 2026", "DATE")).toBe("12 marca 2026");
    expect(formatFieldValue("2026-02-30", "DATE")).toBe("2026-02-30");
  });

  it("formats amounts in złoty", () => {
    expect(normalizeSpaces(formatFieldValue("15000", "AMOUNT"))).toBe(
      "15 000,00 zł"
    );
    expect(normalizeSpaces(formatFieldValue("7500.5", "AMOUNT"))).toMatch(
      /^7 ?500,50 zł$/
    );
  });

  it("keeps amounts it cannot read", () => {
    expect(formatFieldValue("15 000 zł", "AMOUNT")).toBe("15 000 zł");
  });

  it("keeps text and NIP as they are", () => {
    expect(formatFieldValue("Budex Sp. z o.o.", "TEXT")).toBe(
      "Budex Sp. z o.o."
    );
    expect(formatFieldValue("5250001090", "NIP")).toBe("5250001090");
  });

  it("returns a dash for empty values", () => {
    expect(formatFieldValue(null, "TEXT")).toBe(EMPTY_VALUE);
    expect(formatFieldValue(undefined, "DATE")).toBe(EMPTY_VALUE);
    expect(formatFieldValue("  ", "AMOUNT")).toBe(EMPTY_VALUE);
  });
});
