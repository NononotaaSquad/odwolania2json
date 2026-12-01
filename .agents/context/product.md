# Product

Agents: read this file before implementing any feature. Use exact domain names from `.agents/context/glossary.md` and the domain structure from `.agents/context/domain-model.md`. Raw challenge materials (brief, judging criteria, sample data, partner docs) live in `.agents/context/domain/`; when this file is silent, check them before asking. When a rule, step, or edge case is missing here, stop and ask the team instead of guessing.

## Challenge

- Challenge: "Odwołania2json – Od dokumentów do danych. Inteligentna transformacja odwołań KIO do kanonicznego modelu JSON", HackNation 2026.
- Organizer: Ministerstwo Cyfryzacji; operator: PROIDEA; prize sponsor and pilot owner: Urząd Zamówień Publicznych (UZP). One prize: 20 000 PLN gross.
- Task: accept the PDFs of an appeal Case (treść odwołania, pełnomocnictwo, potwierdzenie przelewu), recognize each Document's Document Class, extract the business data relevant to that class, return one JSON per Document conforming to the Expected JSON Model (`oczekiwane-json` folder of github.com/Urzad-Zamowien-Publicznych/hacknation-2026).
- Constraints (task §5): open-source components only, including open-source LLMs; runs on-premise without a GPU (LLM via API).
- Bonus (task §5): new Document Classes configurable without changing source code; transparent extraction.
- Formal deliverables (task §4): project title; GitHub link to a working prototype that lets a user upload documents and read the extraction results. Optional: technical docs, own quality test results.
- Prize hand-over (Regulamin §3.5): source code, run instructions, Docker Compose config, documentation with the architecture, the extraction configuration of a Document Class and how to add a new Document Class. External solutions used must be named in the presentation (Regulamin §4.1).
- Testing (task §6, Regulamin §2.4a): Training Set (synthetic, public) and hidden Test Set of at least 10 real appeal Cases; primary metric F1 on the Test Set.
- Judging criteria, verbatim. Source: `UZP - Regulamin zadania konkursowego.pdf` §2.4 (binding, team decision, answer 4):
  - "Etap 1 – preselekcja. W tym etapie występuje jedno kryterium: i. jakość ekstrakcji danych. Ocena na podstawie jakości ekstrakcji danych mierzona wskaźnikiem F1 (ang. F1-score) obliczanym na nieujawnionym zbiorze testowym zawierającym co najmniej 10 spraw odwoławczych, będącym porównaniem danych otrzymanych z przedstawionych rozwiązań z danymi realnymi znajdującymi się na dokumentach."
  - "Etap 2 – finał. Do prezentacji finałowych zostaną zaproszone maksymalnie trzy zespoły, które uzyskają najwyższe wyniki w Etapie I. Finaliści będą oceniani według następujących kryteriów:"
    - "jakość ekstrakcji danych (F1 Score) – 50%,"
    - "elastyczność i łatwość rozbudowy rozwiązania o nowe klasy dokumentów – 50%. Ocena zostanie dokonana na podstawie przekazanych opisów architektury, kodu źródłowego oraz treści prezentacji zespołu."
- Conflicting version, verbatim. Source: `UZP - Pełna treść zadania konkursowego.pdf` §8 (not followed, answer 4):
  - Etap 1: "1. Jakość ekstrakcji danych (F1 Score) – 100%. Ocena zgodności wyników z danymi referencyjnymi na nieznanym zbiorze testowym."
  - Etap 2: "1. Jakość ekstrakcji danych (F1 Score) – 50%. Ocena zgodności wyników z danymi referencyjnymi na nieznanym zbiorze testowym."; "2. Elastyczność i możliwość rozbudowy rozwiązania – 30%. Łatwość dodawania nowych typów dokumentów i nowych klas danych bez konieczności przebudowy całego systemu."; "3. Architektura i jakość techniczna – 20%. Przejrzystość projektu, modularność, utrzymanie i dokumentacja."
- Jury: at least 3 experts appointed by UZP; decisions final.

## Problem and user

- User: the Analyst, a UZP employee who uploads Cases, reviews and corrects Extracted Values, approves Cases and configures Document Classes and Data Classes (one actor, answer 9).
- Problem: appeal Cases before KIO arrive as PDFs of varied layout, born-digital or scanned; key data sits mostly on the first 3 pages and is written differently across Documents, so IT systems cannot use it.
- Outcome: the Analyst uploads a Case, gets one JSON Export per Document in the Expected JSON Model, sees where each value came from, corrects it if needed, and adds a new Document Class without a code change.
- Added features (feature-ideas.md, Batch 1, all `add`): Class Trial, Suggested Fields, Cross-Document Conflicts, F1 Reports compared across two Class Versions, Misses of an F1 Report, Class Export and import.

## Demo scenario

Stage 2 presentation, about 5 minutes. Wow moment: Steps 7-8 (new Document Class live, no code). Synthetic Documents from the Training Set for the main flow; one real public KIO wyrok, printed, scanned and anonymized (answers 24, 28, 29). Exact training file names are open until the Training Set is in `domain/`.
- The Step 2 Case is one Training Set Case whose pełnomocnictwo the team edited (odwołujący `Budrex Sp. z o.o.`, pełnomocnik `Anna Nowak`, blurred scan), so the Cross-Document Conflicts appear on every run (feature answer 25).
- Step 7 uses PDF A and Step 8 PDF B: two synthetic odpowiedzi na odwołanie written by the team with different zamawiający and odwołujący (feature answer 24).
- Everything runs live; a Draft Odpowiedź na odwołanie and an already processed Case are prepared before the demo and switched to if an LLM call takes longer than about 20 s (feature answer 38).
- Pełnomocnictwo v2 and the F1 Reports for v1 and v2 are prepared before the demo and only opened in Step 9 (feature answers 9, 32).
- Class Export and import are not shown on stage; they appear only in the hand-over documentation (feature answer 4).

1. Class configuration -> Analyst opens the list of Document Classes -> sees Treść odwołania, Pełnomocnictwo and Potwierdzenie przelewu as editable configuration, and the Data Classes Party and Payment they use.
2. Upload -> Analyst uploads 3 PDFs of the team-edited Training Set Case (treść odwołania naming odwołujący `Budex Sp. z o.o.` and pełnomocnik `Anna Nowacka`; pełnomocnictwo reading `Budrex Sp. z o.o.` and `Anna Nowak`; potwierdzenie przelewu) -> a new Case appears with status Processing, then To review, labelled with odwołujący vs zamawiający, the procurement name if extracted, and the upload date.
3. Case review -> Analyst opens the Pełnomocnictwo Document -> sees its Document Class with the Classification Reason, and each Extracted Value with its source page, Source Quote and Confidence; `pełnomocnik: Anna Nowak` with Confidence 0.42 is flagged; two Cross-Document Conflicts with Treść odwołania are flagged: odwołujący `Budex Sp. z o.o.` vs `Budrex Sp. z o.o.` and pełnomocnik `Anna Nowacka` vs `Anna Nowak`.
4. Case review -> Analyst corrects `Anna Nowak` to `Anna Nowacka` and the Pełnomocnictwo odwołujący `Budrex Sp. z o.o.` to `Budex Sp. z o.o.` -> each Field shows the Correction and the original Extracted Value; both Cross-Document Conflicts are resolved and no Conflict remains.
5. Case review -> Analyst approves the Case and downloads the JSON Exports -> no Conflict warning; Case is Approved; one JSON per Document, matching the Expected JSON Model exactly, holding `Anna Nowacka` and `Budex Sp. z o.o.`.
6. Upload -> Analyst uploads the anonymized scan of a real public KIO wyrok -> its Document is Unknown, with a Classification Reason and no Extracted Values.
7. Class configuration -> Analyst creates the Document Class "Odpowiedź na odwołanie" by uploading PDF A (zamawiający `Gmina Wrocław`, odwołujący `Budex Sp. z o.o.`, header `Wrocław, dnia 12 marca 2026 r.`, no KIO filing stamp), accepts the Suggested Description "Pismo zamawiającego odpowiadające na odwołanie, zwykle tytuł Odpowiedź na odwołanie", the Suggested Key Phrase "Odpowiedź na odwołanie" and the Suggested Fields sygnatura (text), Party (Data Class, repeatable), żądania (text, repeatable) and "data złożenia odpowiedzi" (date YYYY-MM-DD, required) with the description "data prezentaty KIO"; runs a Class Trial on PDF A; changes the description to "data w nagłówku obok miejscowości"; runs the Class Trial again; activates -> the Draft is saved; the first trial shows the Classification Odpowiedź na odwołanie with its Classification Reason and Extracted Values with Evidence, with "data złożenia odpowiedzi" empty; the second shows `2026-03-12` with the Source Quote `Wrocław, dnia 12 marca 2026 r.`; activation makes the class active as v1; no code changed, no restart.
8. Upload -> Analyst uploads PDF B, a synthetic odpowiedź na odwołanie with another zamawiający and odwołujący -> it is classified as Odpowiedź na odwołanie, the Classification Reason names the Key Phrase found, and its JSON Export appears.
9. F1 report -> Analyst opens the F1 Report on the Training Set, then the comparison of Pełnomocnictwo v1 and v2 (v2's pełnomocnik description: "the person authorized to act, not the one granting authority"), then the Misses of pełnomocnik in v1 -> sees F1 per Document Class and per Field, computed against the Expected JSON Model; Odpowiedź na odwołanie listed with no F1 and the note that the Training Set has no expected JSON for it; pełnomocnik F1 for v1 and v2 side by side (example 0.71 -> 0.93; on stage the real numbers of the prepared runs); a wrong-value Miss from another Training Set Case, `Budex Sp. z o.o.` expected `Jan Kowal`, with its Source Quote, and that Miss is gone in v2.

## Invariants

- Every Document belongs to exactly one Case; a later upload never joins an existing Case (one upload = one Case).
- No page of a Source File belongs to two Documents; a Page Range edit that would put a page into two Documents is rejected.
- Every Document has exactly one Document Class or is Unknown; a Document Class change on a Document triggers its re-extraction for the new class.
- An Unknown Document has no Extracted Values; its JSON Export has the type `unknown` and no extracted fields.
- A Failed Document has no JSON Export; it shows the failure reason and offers Retry; a failure never changes the other Documents of the Case.
- Approving a Case with any Failed Document is refused until the Analyst retries it successfully or removes it from the Case.
- Approving a Case with an Unknown Document, an empty Required Field or an open Cross-Document Conflict shows a warning; the Case becomes Approved only after the Analyst confirms it.
- Corrections, Document Class changes, Page Range edits and re-extraction are accepted only while the Case is To review; any attempt while it is Processing or Approved is rejected.
- A Correction never erases the original Extracted Value: both stay visible on the Field.
- Re-extraction never overwrites a Corrected value; only uncorrected Fields and Fields new in the Class Version take the new Extracted Value.
- Every Document records the Class Version it was extracted with; editing an active Document Class or a Data Class creates a new Class Version and leaves existing Documents unchanged until they are re-extracted.
- A change to a Data Class applies to every Document Class that uses it, from its next Class Version.
- Deleting a Field, a Data Class or an active Document Class archives it: new Classifications and Extractions no longer use it, and existing Documents keep their values and Class Version.
- A JSON Export contains only what the Expected JSON Model defines: no source page, Source Quote, Confidence or Classification Reason.
- Every value in a JSON Export is normalized to its Value Type: date `YYYY-MM-DD`, NIP 10 digits only, amount in PLN with 2 decimals, person names without titles (e.g. `adw. Anna Nowak` -> `Anna Nowak`).
- Every Extracted Value with a value has a source page, a Source Quote and a Confidence.
- Every Classification has a Classification Reason; when a Key Phrase is found but the Description decides otherwise, the reason names the phrase and why it was overridden.
- Uploading a Source File identical to one already in Case X creates a new Case as usual and shows a warning naming Case X; nothing is blocked.
- Reopening an Approved Case returns it to To review; the Approval history keeps every approval.
- A Draft is never used for Classification of Cases and has no Class Version; activating it creates v1 (feature answer 5).
- A Class Trial creates no Case, no Document and no Class Version, however often it runs (feature answers 1, 5).
- A Class Trial classifies each Page Range of the sample PDF against the active Document Classes plus the trialled configuration and shows the winner with its Classification Reason, and always extracts with the trialled configuration, even when another class wins (feature answers 1, 36).
- Unsaved edits of an active Document Class can be trialled; saving them creates the next Class Version, and Cases keep using the previous one until then (feature answer 12).
- A Draft and a Class Trial change only the Document Class itself; a Data Class change cannot be trialled and is saved only in its own editor, creating new Class Versions for every Document Class that uses it (feature answer 39).
- Deleting a Draft erases it, because no Document ever used it (feature answer 30).
- Document Class names are unique among active and Draft classes; creating or importing a class with a taken name is refused with a message (feature answers 28, 30).
- A Suggested Field, Suggested Description or Suggested Key Phrase becomes part of the Document Class only when the Analyst accepts it; each can be edited or rejected (feature idea 4, answer 20).
- Every Suggested Field has a name, description, Value Type, Repeatable flag and Required flag; anything matching Party or Payment is suggested as that Data Class, never as new Fields (feature answers 15, 35).
- An example PDF that matches an active Document Class shows a warning naming that class and its Classification Reason, and Suggested Fields are still produced (feature answer 31).
- A Cross-Document Conflict is raised only between two Documents of the same Case, for the same Data Class Field with the same Party Role, or for Payment Fields with the same name, when their normalized values differ (feature answer 2).
- Party names are compared ignoring case, spacing, punctuation and legal-form variants (`Sp. z o.o.` = `spółka z ograniczoną odpowiedzialnością`); `BUDEX Sp. z o.o.` vs `Budex spółka z ograniczoną odpowiedzialnością` is no Conflict, `Budex` vs `Budrex` is (feature answer 6).
- Parties are paired by same Party Role and equal NIP when both have one; otherwise only when name similarity (1 - Levenshtein distance / length of the longer name) is at least 0.80; an unpaired Party is never a Conflict (feature answers 11, 22, 27).
- Payments are compared only when each of the two Documents has exactly one Payment; amounts in PLN with 2 decimals must match exactly, so a 0.01 difference is a Conflict (feature answers 23, 29).
- A Correction that makes both values equal resolves the Cross-Document Conflict (feature answer 7).
- The Analyst can dismiss a Cross-Document Conflict as "not a conflict"; it stays dismissed while both normalized values are unchanged, and a new value on either side opens a new Conflict (feature answers 7, 16).
- After any Correction, Document Class change, Page Range edit, Document removal or Re-extraction, the Case's Cross-Document Conflicts are recalculated from current values with Corrections applied; Conflicts whose Document or Field is gone disappear with their dismissals (feature answer 40).
- In a Pełnomocnictwo, the Party granting the power (mocodawca) has the Party Role odwołujący (feature answer 3).
- An F1 Report run for a Class Version classifies and extracts every Training Set Document anew, uses that Class Version for its Document Class and the current active Class Version for the others, ignores Corrections and creates no Case (feature answers 9, 13, 18).
- Repeatable Field items count per item, order ignored: each is a true positive, false positive or false negative (`['Anna Nowak', 'Jan Kowal']` expected vs `['Jan Kowal', 'Budex Sp. z o.o.']` gives F1 0.5); Field and Document Class F1 are micro-averaged over Documents (feature answer 14).
- Every value that differs from the Expected JSON Model after normalization is a Miss of one kind: wrong value, missing value (empty or fewer list items) or extra value (a value or list item not expected) (feature answer 10).
- A Training Set Document classified into another class counts each of its expected values as a missing-value Miss, and values extracted from it count as extra-value Misses for the class it was wrongly given; both are marked "misclassified" (feature answers 13, 18).
- A Training Set Document that fails during an F1 Report run counts each expected value as a missing-value Miss marked "failed" (feature answer 33).
- A Document Class with no expected JSON in the Training Set appears in the F1 Report with no F1 and a note saying so; no F1 is invented (feature answer 19).
- A Class Export holds the Document Class's Description, Key Phrases, Fields and the Data Classes it uses; importing it always creates a Draft (feature idea 6, answers 28, 34).
- On import, a Data Class with the same name as an existing one is reused as it is; a missing Data Class is created from the file (feature answers 28, 34).

## Boundaries and edge cases

- Document outside every Document Class (e.g. a KIO wyrok, a ruling): Unknown, no Extracted Values (answers 3, 29).
- One PDF holding several Documents (e.g. appeal pp. 1-8, pełnomocnictwo p. 9, potwierdzenie przelewu p. 10): split into Documents by Page Range; the Analyst can move pages to a new Document, pick its Document Class, and the affected Documents are re-extracted (answers 6, 31).
- Misclassified Document (blurry pełnomocnictwo read as potwierdzenie przelewu or Unknown): the Analyst picks the right Document Class and the Document is re-extracted (answer 14).
- Low-quality scan: values with low Confidence are flagged for review.
- Required Field left empty by Extraction: flagged for review; does not block Approval, only warns.
- LLM API timeout: the Document is Failed with the reason; Retry; the Case still reaches To review.
- Password-protected or unreadable PDF: the Document is Failed with the reason; Retry or remove from the Case.
- Retry fails again: the Document stays Failed and blocks Approval until removed.
- Wrong value found after Approval (e.g. kwota in a potwierdzenie przelewu): Reopen, correct, approve again.
- Field added to a Document Class after Cases were extracted: old Cases keep their Class Version; re-extraction on request fills the new Field.
- Same Source File uploaded twice: new Case plus duplicate warning, so test runs can be repeated.
- Key Phrase present but content matches another Document Class: the Description wins; the phrase is a hint.
- Several wykonawcy or pełnomocnicy in one Document: Repeatable Fields hold a list.
- Organizers running the Test Set: both upload in the app and processing a folder of Cases into JSON files (assumed, answer 11).
- Class Trial sample that also fits another class (the odpowiedź quotes the appeal's żądania): the winner and its Classification Reason are shown, and Extraction still uses the trialled configuration, so the overlap is visible before activation (feature answer 1).
- Class Trial on a 10-page PDF (response pp. 1-6, pełnomocnictwo p. 7, KIO wyrok pp. 8-10): split by Page Range like an upload; each Page Range gets its own Classification and Extraction with the trialled configuration (feature answer 36).
- Analyst abandons a Draft: deleting it erases it; a later Draft with the same name is accepted only after that (feature answer 30).
- Analyst wants to add a Field such as "adres" to Party while building a Draft: not trialled; Party is edited in its own editor (feature answer 39).
- Example PDF for Suggested Fields is really a pełnomocnictwo: warning naming Pełnomocnictwo and its Classification Reason; Fields still suggested; the Analyst decides whether to continue (feature answer 31).
- Consortium: Treść odwołania names odwołujący `Budex Sp. z o.o.` and `Alfa S.A.`, the Pełnomocnictwo only `Budrex Sp. z o.o.`: one Conflict Budex/Budrex; Alfa missing from the Pełnomocnictwo is no Conflict (feature answer 11).
- Pełnomocnictwo names only `Alfa S.A.` as odwołujący vs `Budex Sp. z o.o.`: names below 0.80 similarity, unpaired, no Conflict (feature answer 22).
- Same NIP, different names (`Budex Sp. z o.o.` vs `PHU Budex Jan Budny`, NIP 8971234567): paired by NIP, a name Conflict (feature answer 27).
- Treść odwołania Payment kwota 15000.00 vs Potwierdzenie przelewu 7500.00: Conflict; vs two transfers of 7500.00: no comparison, no Conflict (feature answers 23, 29).
- Conflict dismissed, then Re-extraction reads the same `Budrex Sp. z o.o.`: stays dismissed (feature answer 16).
- Document with an open Conflict removed from the Case or given another Document Class: the Conflict and its dismissal disappear on recalculation (feature answer 40).
- Approval with an open Conflict: warning with the Unknown and empty Required Field warnings; the Analyst can confirm (feature answer 7).
- New Document Class created after the Training Set was published (Odpowiedź na odwołanie): listed in the F1 Report as "no expected data" (feature answer 19).
- Misclassified or failed Training Set Document in an F1 Report run: counted as Misses marked "misclassified" or "failed" (feature answers 13, 18, 33).
- Prepared v2 run improves pełnomocnik less than the example or not at all: real numbers are shown; the team tunes the description before the demo until v2 removes the Budex/Jan Kowal Miss (feature answer 32).
- Imported class name already taken by an active or Draft class: import refused with a message (feature answer 28).
- Imported class uses a Data Class whose local version has other Fields (e.g. Party with NIP): the local Data Class is reused as it is (feature answer 28).
- Imported class uses a Data Class missing locally (e.g. "Sygnatura KIO"): created from the file (feature answer 34).
- LLM slow or timing out on stage: switch to the prepared Draft and processed Case (feature answer 38).

## Out of scope

- Separate roles or permissions: one actor, the Analyst, uploads, reviews and configures (answer 9).
- Identifying or merging Cases by KIO sygnatura; adding files to an existing Case (answer 5).
- Extra data (page, quote, Confidence, reason) in the JSON Export (answer 21).
- Blocking duplicate uploads (answer 38).
- Hard deletion of configuration that Documents already used (answer 39).
- Closed-source components or LLMs; GPU-only setups (task §5).
- Trialling a Data Class change before it is saved (feature answer 39).

## Open decisions

- Fields, formats and structure of the Expected JSON Model for each base Document Class, and of Party and Payment, are unknown: the `oczekiwane-json` folder and Training Set are not in `domain/` (answers 1, 20, 25, 33, 37, 41) - copy the repo's `oczekiwane-json/*.json` and 2-3 training PDFs per class into `domain/`, then fill the Fields - team - before the first feature.
- Does the Expected JSON Model define the literal and shape of an Unknown Document's JSON? - use type `unknown` with no fields until the spec says otherwise - team - before the first feature.
- How are the JSON Exports of one Case "grouped under the Case" when downloaded (answer 2)? - one JSON per Document, downloaded together per Case; no Case-level JSON - team - before the first feature.
- F1 matching rule: is "normalize per Value Type, then exact match" what the organizers use (answer 44)? - yes, confirm with mentors - team - before the first feature.
- How will the organizers run the Test Set (answer 11, assumed)? - support both upload in the app and a folder of Cases to JSON files; confirm with mentors - team - before the first feature.
- May pages of a Source File belong to no Document (e.g. blank pages)? - no: every page belongs to exactly one Document - team - before the first feature.
- Confidence threshold for flagging a value - 0.7, tuned on the Training Set - team - before the first feature.
- A Correction that does not match its Value Type (e.g. `05.03.2026` for a date) - normalize when unambiguous, otherwise reject with a message - team - before the first feature.
- Can an Approved Case be re-extracted without Reopen? - no: Reopen first - team - before the first feature.
- Must Document Class and Data Class names be unique? - yes, among active ones; decided for Document Classes: unique among active and Draft (feature answers 28, 30); still open for Data Classes - team - before the first feature.
- Fields of the demo class Odpowiedź na odwołanie and the PDF used in Step 8 - sygnatura, Party (zamawiający, odwołujący, pełnomocnik), żądania, data złożenia odpowiedzi, accepted from Suggested Fields of PDF A; PDF A and PDF B written by the team (feature answers 24, 37) - team - before the first feature.
- Which public KIO wyrok is scanned for Step 6, and how it is anonymized - any recent public wyrok, names blurred before scanning - team - before the first feature.
- Limits on a Source File (size, pages) - 20 MB and 100 pages; above that the upload is refused with a message - team - before the first feature.
- Which Party and Payment Fields are compared for Cross-Document Conflicts beyond name, NIP and kwota depends on the Expected JSON Model - every shared Data Class Field present in both Documents - team - before the first feature.
- Does Party have a NIP Field (needed for pairing by NIP, feature answer 27)? - yes if the Expected JSON Model has one; otherwise pair on name similarity only - team - before the first feature.
- Can a Cross-Document Conflict be dismissed while the Case is Processing or Approved? - no: only while To review, like Corrections - team - before the first feature.
- Is a Class Trial result kept after the editor is closed? - no: shown only, nothing stored - team - before the first feature.
- What does activating a Draft require? - a name, a Description and at least one Field; otherwise refused with a message - team - before the first feature.
- Does the plain F1 Report (no Class Version chosen) also re-extract the Training Set and ignore Corrections like a version run? - yes, with the current active Class Versions - team - before the first feature.
- Is the team-edited Step 2 Case (Budrex, Anna Nowak) kept out of the Training Set used by F1 Reports? - yes: only the organizers' Training Set is measured - team - before the first feature.
- Does an import that reuses a local Data Class with different Fields warn the Analyst? - yes: name the Fields that differ, then import - team - before the first feature.

## Backlog

Tasks live in the GitHub Project, sliced with the hamburger method (each user story split into steps, each step into options from crude to complete) into three phases: P1 Minimum (shortest demoable path), P2 Ready product (full demo scenario, invariants, edge cases), P3 Enhancements (extra score). Before starting a task, read its issue; when a task changes scope, update the issue and this file.
