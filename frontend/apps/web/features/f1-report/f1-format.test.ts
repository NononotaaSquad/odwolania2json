import { describe, expect, it } from "vitest";

import {
  formatClassVersion,
  formatDateTime,
  formatF1,
  formatF1Delta,
  formatFieldLabel,
  formatReportScope,
  meterPercent,
} from "./f1-format";

describe("formatF1", () => {
  it("formats with a decimal comma and two decimals", () => {
    expect(formatF1(0.87)).toBe("0,87");
    expect(formatF1(1)).toBe("1,00");
    expect(formatF1(0)).toBe("0,00");
    expect(formatF1(0.875)).toBe("0,88");
  });

  it("shows a dash for missing values", () => {
    expect(formatF1(null)).toBe("—");
    expect(formatF1(undefined)).toBe("—");
    expect(formatF1(Number.NaN)).toBe("—");
  });
});

describe("formatF1Delta", () => {
  it("signs gains and losses", () => {
    expect(formatF1Delta(0.22)).toBe("+0,22");
    expect(formatF1Delta(-0.05)).toBe("−0,05");
    expect(formatF1Delta(0.93 - 0.71)).toBe("+0,22");
  });

  it("shows no sign when the change rounds to zero", () => {
    expect(formatF1Delta(0)).toBe("0,00");
    expect(formatF1Delta(0.001)).toBe("0,00");
    expect(formatF1Delta(-0.004)).toBe("0,00");
  });

  it("shows a dash without a delta", () => {
    expect(formatF1Delta(null)).toBe("—");
    expect(formatF1Delta(undefined)).toBe("—");
  });
});

describe("formatDateTime", () => {
  it("formats in Polish in Warsaw time", () => {
    expect(formatDateTime("2026-03-12T09:15:00Z")).toBe("12.03.2026, 10:15");
  });

  it("shows a dash for an invalid date", () => {
    expect(formatDateTime("nie-data")).toBe("—");
    expect(formatDateTime("")).toBe("—");
  });
});

describe("formatClassVersion", () => {
  it("prefixes the version with v", () => {
    expect(formatClassVersion(2)).toBe("v2");
  });

  it("shows a dash without a version", () => {
    expect(formatClassVersion(null)).toBe("—");
    expect(formatClassVersion(undefined)).toBe("—");
  });
});

describe("formatReportScope", () => {
  it("names the class and version", () => {
    expect(formatReportScope("Pełnomocnictwo", 2)).toBe("Pełnomocnictwo v2");
  });

  it("names the active version when no version was chosen", () => {
    expect(formatReportScope("Pełnomocnictwo", null)).toBe(
      "Pełnomocnictwo, aktywna wersja"
    );
  });

  it("covers all classes without a chosen class", () => {
    expect(formatReportScope(null, null)).toBe(
      "Aktywne wersje wszystkich klas"
    );
    expect(formatReportScope(undefined, 3)).toBe(
      "Aktywne wersje wszystkich klas"
    );
    expect(formatReportScope("  ", 2)).toBe("Aktywne wersje wszystkich klas");
  });
});

describe("formatFieldLabel", () => {
  it("prefixes the data class name", () => {
    expect(formatFieldLabel("nazwa", "Strona")).toBe("Strona · nazwa");
  });

  it("keeps the field name alone without a data class", () => {
    expect(formatFieldLabel("pełnomocnik", null)).toBe("pełnomocnik");
    expect(formatFieldLabel("sygnatura", undefined)).toBe("sygnatura");
    expect(formatFieldLabel("sygnatura", "")).toBe("sygnatura");
  });
});

describe("meterPercent", () => {
  it("turns F1 into a percentage", () => {
    expect(meterPercent(0.87)).toBe(87);
    expect(meterPercent(1)).toBe(100);
    expect(meterPercent(0)).toBe(0);
  });

  it("clamps out-of-range values", () => {
    expect(meterPercent(1.5)).toBe(100);
    expect(meterPercent(-1)).toBe(0);
  });

  it("is empty without a value", () => {
    expect(meterPercent(null)).toBe(0);
    expect(meterPercent(undefined)).toBe(0);
  });
});
