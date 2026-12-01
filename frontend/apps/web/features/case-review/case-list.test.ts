import { describe, expect, it } from "vitest";

import type { FileLike } from "./case-list";
import {
  MAX_SOURCE_FILE_BYTES,
  acceptedFiles,
  duplicateWarningMessage,
  fileKey,
  isAnyCaseProcessing,
  mergeFiles,
  sortCasesNewestFirst,
  sourceFileRejection,
} from "./case-list";

function pdf(name: string, size = 1000, lastModified = 1): FileLike {
  return { name, size, type: "application/pdf", lastModified };
}

describe("sortCasesNewestFirst", () => {
  it("puts the newest upload first", () => {
    const cases = [
      { id: "a", uploadedAt: "2026-03-10T10:00:00Z" },
      { id: "b", uploadedAt: "2026-03-12T10:00:00Z" },
      { id: "c", uploadedAt: "2026-03-11T10:00:00Z" },
    ];
    expect(sortCasesNewestFirst(cases).map((item) => item.id)).toEqual([
      "b",
      "c",
      "a",
    ]);
  });

  it("puts unreadable dates last and keeps the input untouched", () => {
    const cases = [
      { id: "broken", uploadedAt: "" },
      { id: "ok", uploadedAt: "2026-03-10T10:00:00Z" },
    ];
    expect(sortCasesNewestFirst(cases).map((item) => item.id)).toEqual([
      "ok",
      "broken",
    ]);
    expect(cases.at(0)?.id).toBe("broken");
  });

  it("returns an empty list for no cases", () => {
    expect(sortCasesNewestFirst([])).toEqual([]);
  });
});

describe("isAnyCaseProcessing", () => {
  it("is true while one case is processing", () => {
    expect(
      isAnyCaseProcessing([{ status: "TO_REVIEW" }, { status: "PROCESSING" }])
    ).toBe(true);
  });

  it("is false otherwise", () => {
    expect(
      isAnyCaseProcessing([{ status: "TO_REVIEW" }, { status: "APPROVED" }])
    ).toBe(false);
    expect(isAnyCaseProcessing([])).toBe(false);
  });
});

describe("sourceFileRejection", () => {
  it("accepts a PDF within the limit", () => {
    expect(sourceFileRejection(pdf("odwolanie.pdf"))).toBeNull();
    expect(
      sourceFileRejection(pdf("limit.pdf", MAX_SOURCE_FILE_BYTES))
    ).toBeNull();
  });

  it("accepts a .pdf name without a MIME type", () => {
    expect(
      sourceFileRejection({ name: "SKAN.PDF", size: 10, type: "" })
    ).toBeNull();
  });

  it("rejects other file types", () => {
    expect(
      sourceFileRejection({ name: "notatka.docx", size: 10, type: "" })
    ).toBe("To nie jest plik PDF.");
  });

  it("rejects empty and oversized files", () => {
    expect(sourceFileRejection(pdf("pusty.pdf", 0))).toBe("Plik jest pusty.");
    expect(
      sourceFileRejection(pdf("duzy.pdf", MAX_SOURCE_FILE_BYTES + 1))
    ).toBe("Plik przekracza limit 20 MB.");
  });
});

describe("fileKey and mergeFiles", () => {
  it("builds a key from name, size and date", () => {
    expect(fileKey(pdf("a.pdf", 5, 7))).toBe("a.pdf:5:7");
  });

  it("adds new files and skips the same file twice", () => {
    const first = pdf("a.pdf");
    const merged = mergeFiles([first], [pdf("a.pdf"), pdf("b.pdf")]);
    expect(merged.map((file) => file.name)).toEqual(["a.pdf", "b.pdf"]);
  });

  it("keeps files with the same name but other content", () => {
    const merged = mergeFiles([pdf("a.pdf", 1)], [pdf("a.pdf", 2)]);
    expect(merged).toHaveLength(2);
  });

  it("handles empty lists", () => {
    expect(mergeFiles([], [])).toEqual([]);
  });
});

describe("acceptedFiles", () => {
  it("keeps only files that pass the checks", () => {
    const files = [
      pdf("ok.pdf"),
      { name: "x.txt", size: 1, type: "text/plain", lastModified: 1 },
    ];
    expect(acceptedFiles(files).map((file) => file.name)).toEqual(["ok.pdf"]);
    expect(acceptedFiles([])).toEqual([]);
  });
});

describe("duplicateWarningMessage", () => {
  it("names the file and the other case", () => {
    expect(
      duplicateWarningMessage({
        fileName: "odwolanie.pdf",
        caseLabel: "Budex Sp. z o.o. vs Gmina",
      })
    ).toBe(
      "Plik odwolanie.pdf jest identyczny z plikiem w sprawie Budex Sp. z o.o. vs Gmina."
    );
  });
});
