import { describe, expect, it } from "vitest";

import type {
  CaseResponse,
  CrossDocumentConflictResponse,
  DocumentResponse,
  FieldValueResponse,
} from "@/lib/api/generated/model";

import {
  SPLIT_DOCUMENT_FIELDS,
  UNKNOWN_CLASS_VALUE,
  approvalBlockedReason,
  approvalsNewestFirst,
  caseMeta,
  conflictFieldLabel,
  currentClassValue,
  defaultDocumentId,
  describeApprovalWarning,
  displayedValue,
  documentClassName,
  documentClassOptions,
  documentFlagCounts,
  documentLocation,
  documentNameById,
  documentOptionLabel,
  editLockReason,
  emptySplitDocumentForm,
  fieldErrorMessage,
  fieldValueFlags,
  findJsonExport,
  formatJsonContent,
  generalErrorMessages,
  groupDocumentsBySourceFile,
  groupFieldValues,
  hasText,
  isCaseBusy,
  isCorrected,
  isFlagged,
  isLongQuote,
  openConflictFieldValueIds,
  orderedDocuments,
  parseSplitDocumentForm,
  resolveSelectedDocumentId,
  splitConflicts,
} from "./case-review";

function fieldValue(
  overrides: Partial<FieldValueResponse> = {}
): FieldValueResponse {
  return {
    id: "fv-1",
    fieldName: "sygnatura",
    dataClassName: null,
    partyRole: null,
    itemIndex: 0,
    valueType: "TEXT",
    required: false,
    extractedValue: "KIO 123/26",
    evidence: { sourcePage: 1, sourceQuote: "KIO 123/26", confidence: 0.9 },
    correction: null,
    lowConfidence: false,
    requiredEmpty: false,
    ...overrides,
  };
}

function caseDocument(
  overrides: Partial<DocumentResponse> = {}
): DocumentResponse {
  return {
    id: "doc-1",
    sourceFileId: "sf-1",
    pageRange: { firstPage: 1, lastPage: 3 },
    status: "EXTRACTED",
    documentClass: { id: "dc-1", name: "Treść odwołania" },
    classVersion: 1,
    unknown: false,
    classificationReason: "Tytuł „Odwołanie”.",
    failureReason: null,
    fieldValues: [],
    ...overrides,
  };
}

function conflict(
  overrides: Partial<CrossDocumentConflictResponse> = {}
): CrossDocumentConflictResponse {
  return {
    id: "c-1",
    dataClassName: "Strona",
    fieldName: "nazwa",
    partyRole: "ODWOLUJACY",
    firstDocumentId: "doc-1",
    firstFieldValueId: "fv-a",
    firstValue: "Budex Sp. z o.o.",
    secondDocumentId: "doc-2",
    secondFieldValueId: "fv-b",
    secondValue: "Budrex Sp. z o.o.",
    status: "OPEN",
    ...overrides,
  };
}

function reviewedCase(overrides: Partial<CaseResponse> = {}): CaseResponse {
  return {
    id: "case-1",
    caseLabel: "Budex Sp. z o.o. vs Gmina",
    status: "TO_REVIEW",
    uploadedAt: "2026-03-12T13:05:00Z",
    sourceFiles: [
      { id: "sf-1", fileName: "odwolanie.pdf", pageCount: 8 },
      { id: "sf-2", fileName: "pelnomocnictwo.pdf", pageCount: 2 },
    ],
    documents: [],
    crossDocumentConflicts: [],
    approvals: [],
    approvalWarnings: [],
    duplicateWarnings: [],
    ...overrides,
  };
}

describe("hasText", () => {
  it("is true only for non-blank text", () => {
    expect(hasText("powód")).toBe(true);
    expect(hasText(" ")).toBe(false);
    expect(hasText(null)).toBe(false);
    expect(hasText(undefined)).toBe(false);
  });
});

describe("isCaseBusy", () => {
  it("is true while the case or a document is processing", () => {
    expect(isCaseBusy({ status: "PROCESSING", documents: [] })).toBe(true);
    expect(
      isCaseBusy({
        status: "TO_REVIEW",
        documents: [caseDocument({ status: "PROCESSING" })],
      })
    ).toBe(true);
  });

  it("is false once everything is processed", () => {
    expect(
      isCaseBusy({
        status: "TO_REVIEW",
        documents: [caseDocument(), caseDocument({ status: "FAILED" })],
      })
    ).toBe(false);
  });
});

describe("groupDocumentsBySourceFile", () => {
  const sourceFiles = [
    { id: "sf-1", fileName: "a.pdf" },
    { id: "sf-2", fileName: "b.pdf" },
    { id: "sf-3", fileName: "empty.pdf" },
  ];

  it("groups in Source File order and sorts by first page", () => {
    const groups = groupDocumentsBySourceFile(sourceFiles, [
      caseDocument({ id: "b1", sourceFileId: "sf-2" }),
      caseDocument({
        id: "a2",
        sourceFileId: "sf-1",
        pageRange: { firstPage: 4, lastPage: 8 },
      }),
      caseDocument({ id: "a1", sourceFileId: "sf-1" }),
    ]);
    expect(groups.map((group) => group.fileName)).toEqual(["a.pdf", "b.pdf"]);
    expect(groups.at(0)?.documents.map((item) => item.id)).toEqual([
      "a1",
      "a2",
    ]);
  });

  it("keeps documents of an unknown Source File in a last group", () => {
    const groups = groupDocumentsBySourceFile(sourceFiles, [
      caseDocument({ id: "x", sourceFileId: "missing" }),
    ]);
    expect(groups).toHaveLength(1);
    expect(groups.at(0)?.fileName).toBe("—");
  });

  it("returns no groups without documents", () => {
    expect(groupDocumentsBySourceFile(sourceFiles, [])).toEqual([]);
    expect(groupDocumentsBySourceFile([], [])).toEqual([]);
  });
});

describe("conflicts", () => {
  const conflicts = [
    conflict(),
    conflict({
      id: "c-2",
      status: "DISMISSED",
      firstFieldValueId: "fv-c",
      secondFieldValueId: "fv-d",
    }),
  ];

  it("splits open and dismissed conflicts", () => {
    const { open, dismissed } = splitConflicts(conflicts);
    expect(open.map((item) => item.id)).toEqual(["c-1"]);
    expect(dismissed.map((item) => item.id)).toEqual(["c-2"]);
    expect(splitConflicts([])).toEqual({ open: [], dismissed: [] });
  });

  it("collects the Field values of open conflicts only", () => {
    expect([...openConflictFieldValueIds(conflicts)].sort()).toEqual([
      "fv-a",
      "fv-b",
    ]);
  });

  it("labels a conflict by Data Class, Party Role and Field", () => {
    expect(conflictFieldLabel(conflict())).toBe("Strona · odwołujący · nazwa");
    expect(
      conflictFieldLabel(
        conflict({
          dataClassName: "Płatność",
          partyRole: null,
          fieldName: "kwota",
        })
      )
    ).toBe("Płatność · kwota");
  });
});

describe("flags", () => {
  it("marks low Confidence, empty Required Fields and conflicts", () => {
    const flags = fieldValueFlags(
      fieldValue({ id: "fv-a", lowConfidence: true }),
      new Set(["fv-a"])
    );
    expect(flags).toEqual({
      lowConfidence: true,
      requiredEmpty: false,
      conflict: true,
    });
    expect(isFlagged(flags)).toBe(true);
  });

  it("is not flagged without any reason", () => {
    expect(isFlagged(fieldValueFlags(fieldValue(), new Set()))).toBe(false);
  });

  it("counts flagged Fields per document once each", () => {
    const counts = documentFlagCounts(
      caseDocument({
        fieldValues: [
          fieldValue({ id: "fv-a", lowConfidence: true }),
          fieldValue({ id: "fv-2", requiredEmpty: true }),
          fieldValue({ id: "fv-3" }),
        ],
      }),
      new Set(["fv-a"])
    );
    expect(counts).toEqual({
      lowConfidence: 1,
      requiredEmpty: 1,
      conflict: 1,
      total: 2,
    });
  });

  it("counts nothing for a document without Fields", () => {
    expect(documentFlagCounts(caseDocument(), new Set()).total).toBe(0);
  });
});

describe("document selection", () => {
  const first = caseDocument({ id: "doc-1" });
  const flagged = caseDocument({
    id: "doc-2",
    sourceFileId: "sf-2",
    fieldValues: [fieldValue({ lowConfidence: true })],
  });

  it("defaults to the first flagged document", () => {
    expect(
      defaultDocumentId(reviewedCase({ documents: [first, flagged] }))
    ).toBe("doc-2");
  });

  it("defaults to the first document without flags", () => {
    expect(defaultDocumentId(reviewedCase({ documents: [first] }))).toBe(
      "doc-1"
    );
  });

  it("has no default without documents", () => {
    expect(defaultDocumentId(reviewedCase())).toBeNull();
  });

  it("keeps a requested document that exists", () => {
    const value = reviewedCase({ documents: [first, flagged] });
    expect(resolveSelectedDocumentId("doc-1", value)).toBe("doc-1");
    expect(resolveSelectedDocumentId("gone", value)).toBe("doc-2");
    expect(resolveSelectedDocumentId(null, value)).toBe("doc-2");
  });

  it("orders documents as the list shows them", () => {
    const value = reviewedCase({ documents: [flagged, first] });
    expect(orderedDocuments(value).map((item) => item.id)).toEqual([
      "doc-1",
      "doc-2",
    ]);
  });
});

describe("document names", () => {
  it("uses the Document Class name", () => {
    expect(documentClassName(caseDocument())).toBe("Treść odwołania");
    expect(currentClassValue(caseDocument())).toBe("dc-1");
  });

  it("has no name for an Unknown document", () => {
    const unknown = caseDocument({ unknown: true, documentClass: null });
    expect(documentClassName(unknown)).toBeNull();
    expect(currentClassValue(unknown)).toBe(UNKNOWN_CLASS_VALUE);
    expect(currentClassValue(caseDocument({ documentClass: undefined }))).toBe(
      UNKNOWN_CLASS_VALUE
    );
  });

  it("finds a document name by id", () => {
    const value = reviewedCase({
      documents: [caseDocument(), caseDocument({ id: "u", unknown: true })],
    });
    expect(documentNameById(value, "doc-1")).toBe("Treść odwołania");
    expect(documentNameById(value, "u")).toBe("Nieznany");
    expect(documentNameById(value, "missing")).toBe("—");
  });

  it("describes where a document is", () => {
    const sourceFiles = [{ id: "sf-1", fileName: "odwolanie.pdf" }];
    expect(documentLocation(caseDocument(), sourceFiles)).toBe(
      "odwolanie.pdf (s. 1–3)"
    );
    expect(documentOptionLabel(caseDocument(), sourceFiles)).toBe(
      "Treść odwołania · odwolanie.pdf · s. 1–3"
    );
    expect(
      documentOptionLabel(
        caseDocument({ unknown: true, sourceFileId: "x" }),
        sourceFiles
      )
    ).toBe("Nieznany · — · s. 1–3");
  });
});

describe("describeApprovalWarning", () => {
  const value = reviewedCase({
    documents: [
      caseDocument(),
      caseDocument({
        id: "wyrok",
        unknown: true,
        documentClass: null,
        sourceFileId: "sf-2",
        pageRange: { firstPage: 1, lastPage: 2 },
      }),
    ],
    crossDocumentConflicts: [conflict()],
  });

  it("names an Unknown document", () => {
    expect(
      describeApprovalWarning(
        { kind: "UNKNOWN_DOCUMENT", documentId: "wyrok" },
        value
      )
    ).toBe("Dokument pelnomocnictwo.pdf (s. 1–2) ma nieznaną klasę.");
  });

  it("names an empty Required Field and its document", () => {
    expect(
      describeApprovalWarning(
        {
          kind: "EMPTY_REQUIRED_FIELD",
          documentId: "doc-1",
          fieldName: "sygnatura",
        },
        value
      )
    ).toBe("Puste pole wymagane: sygnatura (Treść odwołania).");
  });

  it("names an open conflict", () => {
    expect(
      describeApprovalWarning(
        {
          kind: "OPEN_CROSS_DOCUMENT_CONFLICT",
          crossDocumentConflictId: "c-1",
        },
        value
      )
    ).toBe("Otwarty konflikt między dokumentami: Strona · odwołujący · nazwa.");
  });

  it("falls back to a dash when references are missing", () => {
    expect(
      describeApprovalWarning({ kind: "EMPTY_REQUIRED_FIELD" }, value)
    ).toBe("Puste pole wymagane: — (—).");
    expect(
      describeApprovalWarning(
        { kind: "OPEN_CROSS_DOCUMENT_CONFLICT", fieldName: "nazwa" },
        value
      )
    ).toBe("Otwarty konflikt między dokumentami: nazwa.");
  });
});

describe("groupFieldValues", () => {
  it("puts class Fields first and groups Data Class items", () => {
    const groups = groupFieldValues([
      fieldValue({
        id: "p1",
        fieldName: "nazwa",
        dataClassName: "Strona",
        partyRole: "ODWOLUJACY",
        itemIndex: 0,
      }),
      fieldValue({ id: "s", fieldName: "sygnatura" }),
      fieldValue({
        id: "p2",
        fieldName: "NIP",
        dataClassName: "Strona",
        partyRole: "ODWOLUJACY",
        itemIndex: 0,
      }),
      fieldValue({
        id: "p3",
        fieldName: "nazwa",
        dataClassName: "Strona",
        partyRole: "PELNOMOCNIK",
        itemIndex: 0,
      }),
      fieldValue({
        id: "pay",
        fieldName: "kwota",
        dataClassName: "Płatność",
        itemIndex: 1,
      }),
    ]);
    expect(groups.map((group) => group.label)).toEqual([
      "Pola klasy",
      "Strona · odwołujący · 1",
      "Strona · pełnomocnik · 1",
      "Płatność · 2",
    ]);
    expect(groups.at(1)?.fieldValues.map((item) => item.id)).toEqual([
      "p1",
      "p2",
    ]);
  });

  it("returns no groups for no Fields", () => {
    expect(groupFieldValues([])).toEqual([]);
  });
});

describe("values and Corrections", () => {
  it("shows the Correction over the Extracted Value", () => {
    expect(
      displayedValue({
        correction: "Anna Nowacka",
        extractedValue: "Anna Nowak",
      })
    ).toBe("Anna Nowacka");
    expect(isCorrected({ correction: "Anna Nowacka" })).toBe(true);
  });

  it("falls back to the Extracted Value, then to null", () => {
    expect(displayedValue({ correction: null, extractedValue: "x" })).toBe("x");
    expect(displayedValue({})).toBeNull();
    expect(isCorrected({ correction: null })).toBe(false);
    expect(isCorrected({})).toBe(false);
  });

  it("detects long Source Quotes", () => {
    expect(isLongQuote("krótki")).toBe(false);
    expect(isLongQuote("x".repeat(141))).toBe(true);
    expect(isLongQuote("x".repeat(140))).toBe(false);
  });
});

describe("locks", () => {
  it("allows edits only while the case is To review", () => {
    expect(editLockReason("TO_REVIEW")).toBeNull();
    expect(editLockReason("PROCESSING")).toBe("Trwa przetwarzanie.");
    expect(editLockReason("APPROVED")).toBe(
      "Sprawa jest zatwierdzona. Otwórz ją ponownie, aby wprowadzić zmiany."
    );
  });

  it("blocks Approval while a document is Failed or processing", () => {
    expect(
      approvalBlockedReason({
        status: "TO_REVIEW",
        documents: [caseDocument({ status: "FAILED" })],
      })
    ).toBe(
      "Zatwierdzenie jest niemożliwe, dopóki dokument jest nieudany. Ponów go lub usuń ze sprawy."
    );
    expect(
      approvalBlockedReason({
        status: "TO_REVIEW",
        documents: [caseDocument({ status: "PROCESSING" })],
      })
    ).toBe("Trwa przetwarzanie.");
  });

  it("allows Approval of a reviewed case", () => {
    expect(
      approvalBlockedReason({
        status: "TO_REVIEW",
        documents: [caseDocument()],
      })
    ).toBeNull();
    expect(
      approvalBlockedReason({ status: "TO_REVIEW", documents: [] })
    ).toBeNull();
  });
});

describe("caseMeta", () => {
  it("lists upload time, Source Files and documents", () => {
    expect(
      caseMeta(
        reviewedCase({
          documents: [caseDocument(), caseDocument(), caseDocument()],
        })
      )
    ).toBe("Wgrano 12.03.2026, 14:05 · 2 pliki źródłowe · 3 dokumenty");
  });

  it("handles an empty case", () => {
    expect(caseMeta({ uploadedAt: "", sourceFiles: [], documents: [] })).toBe(
      "Wgrano — · 0 plików źródłowych · 0 dokumentów"
    );
  });
});

describe("JSON Exports", () => {
  it("pretty-prints the content", () => {
    expect(formatJsonContent({ sygnatura: "KIO 1/26" })).toBe(
      '{\n  "sygnatura": "KIO 1/26"\n}'
    );
  });

  it("finds the export of a document", () => {
    const exports = [
      { documentId: "doc-1", fileName: "a.json", content: {} },
      { documentId: "doc-2", fileName: "b.json", content: {} },
    ];
    expect(findJsonExport(exports, "doc-2")?.fileName).toBe("b.json");
    expect(findJsonExport(exports, "none")).toBeUndefined();
    expect(findJsonExport([], "doc-1")).toBeUndefined();
  });
});

describe("approvalsNewestFirst", () => {
  it("sorts Approvals by time, newest first", () => {
    expect(
      approvalsNewestFirst([
        { approvedAt: "2026-03-12T10:00:00Z" },
        { approvedAt: "2026-03-13T10:00:00Z" },
      ]).map((approval) => approval.approvedAt)
    ).toEqual(["2026-03-13T10:00:00Z", "2026-03-12T10:00:00Z"]);
    expect(approvalsNewestFirst([])).toEqual([]);
  });
});

describe("documentClassOptions", () => {
  it("sorts by name and adds the current class when missing", () => {
    expect(
      documentClassOptions(
        [
          { id: "b", name: "Pełnomocnictwo" },
          { id: "a", name: "Potwierdzenie przelewu" },
        ],
        { id: "old", name: "Odpowiedź na odwołanie" }
      ).map((option) => option.label)
    ).toEqual([
      "Odpowiedź na odwołanie",
      "Pełnomocnictwo",
      "Potwierdzenie przelewu",
    ]);
  });

  it("does not repeat the current class", () => {
    expect(
      documentClassOptions([{ id: "b", name: "Pełnomocnictwo" }], {
        id: "b",
        name: "Pełnomocnictwo",
      })
    ).toHaveLength(1);
  });

  it("returns nothing without classes", () => {
    expect(documentClassOptions([], null)).toEqual([]);
  });
});

describe("field errors", () => {
  const fieldErrors = [
    { field: "value", message: "Nieprawidłowa data." },
    { field: null, message: "Strona należy do innego dokumentu." },
    { field: "other", message: "Inny błąd." },
  ];

  it("finds the message of a field", () => {
    expect(fieldErrorMessage(fieldErrors, "value")).toBe("Nieprawidłowa data.");
    expect(fieldErrorMessage(fieldErrors, "firstPage")).toBeNull();
    expect(fieldErrorMessage([], "value")).toBeNull();
  });

  it("keeps errors that belong to no known field", () => {
    expect(generalErrorMessages(fieldErrors, SPLIT_DOCUMENT_FIELDS)).toEqual([
      "Nieprawidłowa data.",
      "Strona należy do innego dokumentu.",
      "Inny błąd.",
    ]);
    expect(
      generalErrorMessages(fieldErrors, new Set(["value", "other"]))
    ).toEqual(["Strona należy do innego dokumentu."]);
  });
});

describe("parseSplitDocumentForm", () => {
  const sourceFiles = [{ id: "sf-1", pageCount: 8 }];

  it("starts with the first Source File and an Unknown class", () => {
    expect(emptySplitDocumentForm(sourceFiles)).toEqual({
      sourceFileId: "sf-1",
      firstPage: "",
      lastPage: "",
      documentClassId: UNKNOWN_CLASS_VALUE,
    });
    expect(emptySplitDocumentForm([]).sourceFileId).toBe("");
  });

  it("builds the request", () => {
    expect(
      parseSplitDocumentForm(
        {
          sourceFileId: "sf-1",
          firstPage: "4",
          lastPage: " 8 ",
          documentClassId: "dc-1",
        },
        sourceFiles
      )
    ).toEqual({
      ok: true,
      request: {
        sourceFileId: "sf-1",
        firstPage: 4,
        lastPage: 8,
        documentClassId: "dc-1",
      },
    });
  });

  it("sends no class for Unknown", () => {
    const result = parseSplitDocumentForm(
      {
        sourceFileId: "sf-1",
        firstPage: "2",
        lastPage: "2",
        documentClassId: UNKNOWN_CLASS_VALUE,
      },
      sourceFiles
    );
    expect(result.ok && result.request.documentClassId).toBeNull();
  });

  it("rejects missing, zero and non-numeric pages", () => {
    expect(
      parseSplitDocumentForm(
        {
          sourceFileId: "",
          firstPage: "0",
          lastPage: "abc",
          documentClassId: "",
        },
        sourceFiles
      )
    ).toEqual({
      ok: false,
      errors: {
        sourceFileId: "Wybierz plik źródłowy.",
        firstPage: "Podaj numer strony większy od zera.",
        lastPage: "Podaj numer strony większy od zera.",
      },
    });
  });

  it("rejects pages beyond the Source File and reversed ranges", () => {
    expect(
      parseSplitDocumentForm(
        {
          sourceFileId: "sf-1",
          firstPage: "9",
          lastPage: "2",
          documentClassId: "",
        },
        sourceFiles
      )
    ).toEqual({
      ok: false,
      errors: { firstPage: "Plik ma 8 stron." },
    });
    expect(
      parseSplitDocumentForm(
        {
          sourceFileId: "sf-1",
          firstPage: "5",
          lastPage: "3",
          documentClassId: "",
        },
        sourceFiles
      )
    ).toEqual({
      ok: false,
      errors: {
        lastPage: "Strona końcowa nie może być wcześniejsza niż początkowa.",
      },
    });
  });

  it("accepts the last page of the Source File", () => {
    expect(
      parseSplitDocumentForm(
        {
          sourceFileId: "sf-1",
          firstPage: "8",
          lastPage: "8",
          documentClassId: "",
        },
        sourceFiles
      ).ok
    ).toBe(true);
  });
});
