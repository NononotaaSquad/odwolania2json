# Domain Model

Agents: read this file with `product.md` before implementing any feature. It describes what exists in the domain, not how it is stored or rendered. Use only names from `glossary.md`. Distilled from the raw materials in `domain/`; when they change, update this file.

## Domains

- Class Configuration: owns the Document Classes, Data Classes, Fields and their Class Versions that the Analyst edits without code changes, including Drafts, Class Trials, accepting Suggested Fields, and Class Export and import.
- Extraction: turns a Page Range of a Source File into a Classification with its Classification Reason and Extracted Values with Evidence, for a given Class Version or a trialled configuration; proposes Suggested Fields from an example PDF.
- Case Review: owns Cases and their Documents from upload through Correction, Cross-Document Conflicts, Approval and Reopen, and produces the JSON Exports.
- Quality Evaluation: owns the F1 Report comparing JSON Exports with the Expected JSON Model on the Training Set, its Misses, and the comparison of two Class Versions.

## Aggregates

- Document Class (Class Configuration)
  - Root: Document Class (name, Description, Draft, active or Archived, current Class Version).
  - Entities: Field (description, Value Type, Repeatable, Required, active or Archived).
  - Value objects: Key Phrase, Description, Class Version (number plus the Fields and Data Class Versions it uses), Value Type, Suggested Field (name, description, Value Type, Repeatable, Required; accepted, edited or rejected before it becomes a Field), Class Trial outcome (per Page Range: Classification, Classification Reason, Extracted Values with Evidence).
  - References Data Classes by identity.
  - Protects: every edit of an active class creates a new Class Version; a Draft has no Class Version and is never used for Classification of Cases; activation creates v1; a Class Trial creates no Class Version, Case or Document and changes only the Document Class, never a Data Class; names unique among active and Draft classes; deleting a Draft erases it; deleting an active class archives it, never erases; Archived classes are not used for new Classifications; an import arrives as a Draft.
- Data Class (Class Configuration)
  - Root: Data Class (name, e.g. Party, Payment; active or Archived).
  - Entities: Field.
  - Value objects: Value Type, Party Role (odwołujący, zamawiający, przystępujący, pełnomocnik) for Party.
  - Protects: one shared definition; a change creates a new Class Version of every Document Class that uses it; edited only in its own editor, never through a Draft or Class Trial; on import, reused by name as it is or created from the Class Export when missing.
- Case (Case Review)
  - Root: Case (Case Label, Case Status, upload date, Approval history).
  - Entities: Source File (original PDF, fingerprint for the Duplicate Warning); Document (Page Range, Document Class or Unknown, Class Version used, Classification Reason, Document Status, failure reason); Field value of a Document (Extracted Value with Evidence, optional Correction); Cross-Document Conflict (two Documents, Data Class Field or Payment Field, Party Role, both normalized values, open or dismissed).
  - Value objects: Page Range, Evidence (source page, Source Quote, Confidence), Correction, Approval (date), Case Label.
  - Protects: one upload = one Case; no page in two Documents; one Document Class or Unknown per Document; Unknown has no Extracted Values; Failed has no JSON Export; Approval refused while a Document is Failed, warns on Unknown, empty Required Fields and open Cross-Document Conflicts; Corrections and Re-extraction only in To review; Corrections survive Re-extraction and keep the original value; JSON Export follows the Expected JSON Model only, normalized to Value Types; Cross-Document Conflicts compare only same Field and same Party Role after name normalization, pair Parties by NIP or else by name similarity ≥ 0.80, compare Payments only one-to-one, and are recalculated from current values after every change, keeping a dismissal only while both values are unchanged.
- F1 Report (Quality Evaluation)
  - Root: F1 Report (run date, Training Set used, Class Version chosen for one Document Class, current active Class Version for the others).
  - Value objects: F1 per Document Class, F1 per Field, Class Version of each compared Document, Miss (Training Set Document, Field, kind: wrong, missing or extra value; our value, expected value, Source Quote; marker "misclassified" or "failed"), "no expected data" note for a Document Class.
  - Protects: values are normalized to their Value Type before exact comparison; each run classifies and extracts the Training Set anew, ignores Corrections and creates no Case; Repeatable items count per item, order ignored, micro-averaged over Documents; misclassified and failed Documents count as Misses; a Document Class without expected JSON gets no F1.

## Lifecycles

- Case
  - (upload) -> Processing: the Analyst uploads one or more Source Files.
  - Processing -> To review: system, when every Document is Extracted or Failed.
  - To review -> Processing: the Analyst requests Re-extraction, Retry, a Document Class change or a Page Range edit; back to To review when done.
  - To review -> Approved: the Analyst approves; refused while any Document is Failed; requires confirmation of the warning if any Document is Unknown, a Required Field is empty or a Cross-Document Conflict is open; adds an Approval to the history.
  - Approved -> To review: the Analyst reopens; the Approval history is kept.
- Document
  - (split from a Source File) -> Processing: system, after upload or a Page Range edit.
  - Processing -> Extracted: system, Classification and Extraction complete (Unknown Documents also end here, with no Extracted Values).
  - Processing -> Failed: system, e.g. LLM timeout or unreadable PDF; failure reason recorded.
  - Failed -> Processing: the Analyst retries.
  - Extracted -> Processing: the Analyst changes the Document Class, edits the Page Range, or requests Re-extraction (with the current Class Version).
  - Extracted or Failed -> (removed): the Analyst removes the Document from the Case while it is To review.
- Field value
  - Extracted -> Corrected: the Analyst enters a Correction while the Case is To review; the Extracted Value stays visible.
  - Re-extraction replaces only uncorrected values and fills Fields new in the Class Version.
- Cross-Document Conflict
  - (none) -> Open: system, on recalculation after Extraction, Correction, Document Class change, Page Range edit, Document removal or Re-extraction, when paired normalized values differ.
  - Open -> (resolved, gone): a Correction makes both values equal.
  - Open -> Dismissed: the Analyst marks it "not a conflict".
  - Dismissed -> Dismissed: recalculation with both normalized values unchanged.
  - Dismissed -> (gone) and a new Open Conflict: a new value on either side.
  - Open or Dismissed -> (gone): its Document or Field no longer exists; the dismissal goes with it.
- Document Class, Data Class, Field
  - (create from example PDF or import) -> Draft: the Analyst creates a Document Class (accepting Suggested Fields) or imports a Class Export.
  - Draft -> Draft: the Analyst edits it or runs a Class Trial; no Class Version.
  - Draft -> Active (v1): the Analyst activates it.
  - Draft -> (erased): the Analyst deletes it.
  - Active -> Active (new Class Version): the Analyst saves an edit, optionally trialled first; Cases use the previous Class Version until then.
  - Active -> Archived: the Analyst deletes it; Documents that used it keep their values and Class Version.
- Suggested Field
  - (suggested) -> Accepted, possibly edited, becoming a Field of the Draft; or -> Rejected: the Analyst decides each one.

## Relationships

- Case 1 - 1..n Source File (inside the Case aggregate).
- Case 1 - 0..n Document (inside the Case aggregate); Source File 1 - 1..n Document by Page Range.
- Document n - 0..1 Document Class by identity plus Class Version (0 when Unknown).
- Document Class n - n Data Class by identity (e.g. Party used by Treść odwołania and Pełnomocnictwo).
- Document Class 1 - 0..n Class Version (0 while Draft); each Document references exactly one.
- Document 1 - 0..1 JSON Export (none when Failed).
- Source File n - 0..n Source File in other Cases by identical content (Duplicate Warning only).
- Case 1 - 0..n Cross-Document Conflict (inside the Case aggregate); Cross-Document Conflict n - 2 Document of the same Case.
- F1 Report n - n Document Class by identity; compares Training Set Documents with the Expected JSON Model.
- F1 Report n - 1 Class Version of the chosen Document Class; two F1 Reports of one Document Class are compared side by side.
- F1 Report 1 - 0..n Miss; Miss n - 1 Training Set Document.
- Class Export 1 - 1 Document Class, 1 - 0..n Data Class by name; an import creates 1 Draft and reuses or creates Data Classes by name.

## Sources

- `UZP - Pełna treść zadania konkursowego.pdf`: the challenge, the three base Document Classes, the required pipeline (accept PDF, recognize Document Class, extract, JSON per Document per the Expected JSON Model), open-source and no-GPU constraints, bonus for configurable classes and transparency, Training Set and Test Set, judging criteria of §8 (superseded by the Regulamin), the pain of data scattered across Documents (§1, behind Cross-Document Conflicts) and optional own quality tests (§4, behind the F1 Report comparison).
- `UZP - Regulamin zadania konkursowego.pdf`: binding judging criteria (Stage 1 F1 100%, Stage 2 F1 50% / extensibility with new Document Classes 50%), Test Set of at least 10 Cases, jury, prize and the hand-over deliverables (architecture, extraction configuration of a Document Class, adding a new Document Class; behind the Class Export).
- `grilling.md`: the team's answers (rounds 1-11) on Case and Document structure, Unknown, splitting, Document Class and Data Class configuration, Class Versions, Evidence, Corrections, Case lifecycle, Failed Documents, duplicates, archiving, F1 normalization and the demo; rounds 12-21 on Class Trial and Draft, Suggested Fields, Cross-Document Conflicts (comparison, pairing, dismissal, recalculation), F1 Reports per Class Version, Misses and F1 counting, Class Export and import, and the demo data and backup.
- `feature-ideas.md`: Batch 1, six ideas, all `add`: Class Trial, F1 Report comparison of two Class Versions, Misses, Suggested Fields, Cross-Document Conflicts, Class Export and import.
- Not present: the Expected JSON Model (`oczekiwane-json`) and the Training Set from the UZP GitHub repo; Field lists of the base Document Classes, Party and Payment are open until they are added.
