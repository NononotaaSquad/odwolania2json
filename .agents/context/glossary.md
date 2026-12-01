# Glossary

Agents: use one canonical name per concept identically across Kotlin models/DTOs, TypeScript types, API paths, and UI copy. When a new domain concept appears or conflicts with an entry below, clarify it with the team and update this file immediately. Keep this file free of implementation details and workflow rules.

## Language

**Analyst**:
The UZP employee who uploads Cases, reviews, corrects and approves them, and configures Document Classes and Data Classes. The only actor.
_Avoid_: user, operator, reviewer, admin, UZP analyst

**Case**:
One appeal case before KIO, created by one upload of one or more Source Files; holds the Documents read from them. UI: "sprawa".
_Avoid_: appeal case, sprawa odwoławcza, upload, batch, odwołanie

**Case Label**:
The name of a Case in the list, derived from the extracted odwołujący vs zamawiający, the procurement name if extracted, and the upload date; editable by the Analyst.
_Avoid_: case name, title, sygnatura

**Case Status**:
Where a Case is in its lifecycle: Processing, To review or Approved.
_Avoid_: state, stage

**Approval**:
The Analyst's confirmation that a Case is reviewed; a Case keeps the history of all its Approvals.
_Avoid_: sign-off, acceptance, zatwierdzenie

**Reopen**:
Returning an Approved Case to To review so it can be corrected and approved again.
_Avoid_: unlock, revert

**Source File**:
A PDF the Analyst uploaded into a Case; born-digital or scanned; may hold one or several Documents.
_Avoid_: file, upload, attachment, plik, załącznik

**Document**:
One logical document of a Case, a Page Range of a Source File, with one Document Class or Unknown and its Extracted Values. UI: "dokument".
_Avoid_: file, page set, attachment, pismo

**Page Range**:
The pages of a Source File that make up one Document.
_Avoid_: split, segment, boundaries

**Document Status**:
Where a Document is in its lifecycle: Processing, Extracted or Failed.
_Avoid_: state

**Failed**:
A Document whose Classification or Extraction could not complete (e.g. LLM timeout, password-protected PDF); has a failure reason and no JSON Export.
_Avoid_: error, broken

**Document Class**:
Editable configuration of one kind of document: name, Description, Key Phrases and Fields; Draft, active or Archived; the base ones are Treść odwołania, Pełnomocnictwo and Potwierdzenie przelewu.
_Avoid_: document type, rodzaj dokumentu, typ dokumentu, klasa dokumentu, template, schema

**Draft**:
A saved, editable Document Class not yet activated: never used for Classification of Cases, has no Class Version, can be tried in a Class Trial; activation creates v1; deleting it erases it.
_Avoid_: unsaved class, inactive class, work in progress, szkic

**Class Trial**:
Running Classification and Extraction of a Draft or unsaved edits of a Document Class on a sample PDF to see the result before saving or activating; creates no Case, Document or Class Version.
_Avoid_: test run, preview, dry run, sandbox, try-out

**Suggested Field**:
A Field proposed from one example PDF when creating a Document Class, with name, description, Value Type, Repeatable and Required flags; the Analyst accepts, edits or rejects it. A Description and Key Phrases are suggested alongside.
_Avoid_: proposed field, auto field, generated field, recommendation

**Class Export**:
The readable file of one Document Class with its Description, Key Phrases, Fields and the Data Classes it uses; importing it into another installation creates a Draft.
_Avoid_: class file, configuration export, backup, JSON Export (that is a Document's JSON)

**Unknown**:
The outcome for a Document that matches no Document Class; it has no Extracted Values and its JSON Export has type `unknown`.
_Avoid_: unrecognized, other, unclassified, nieznany

**Treść odwołania**:
Base Document Class: the document with the content of the appeal filed with KIO.
_Avoid_: appeal, appeal document, dokument z treścią odwołania, odwołanie

**Pełnomocnictwo**:
Base Document Class: the power of attorney appointing a pełnomocnik.
_Avoid_: power of attorney, POA

**Potwierdzenie przelewu**:
Base Document Class: the bank transfer confirmation in the Case.
_Avoid_: transfer confirmation, payment confirmation, przelew

**Odpowiedź na odwołanie**:
Document Class added live in the demo: the zamawiający's written response to the appeal.
_Avoid_: response, appeal response

**Data Class**:
A reusable, shared group of Fields used by several Document Classes, such as Party or Payment; a change applies to every Document Class that uses it.
_Avoid_: field group, klasa danych, section, block, entity

**Party**:
Data Class for a participant named in a Document, with a Party Role.
_Avoid_: participant, person, entity, wykonawca (as a separate concept)

**Party Role**:
The role a Party plays: odwołujący, zamawiający, przystępujący or pełnomocnik. In a Pełnomocnictwo, the Party granting the power is the odwołujący.
_Avoid_: party type, kind, mocodawca

**Payment**:
Data Class for a payment named in a Document (e.g. kwota); its Fields come from the Expected JSON Model.
_Avoid_: płatność, transfer, wpis, fee

**Field**:
One named item of a Document Class or Data Class, with a description, a Value Type, and the Repeatable and Required flags.
_Avoid_: attribute, property, pole, key

**Value Type**:
The kind of value a Field holds and its normalized format: date (`YYYY-MM-DD`), amount (PLN, 2 decimals), NIP (10 digits), text.
_Avoid_: data type, format

**Repeatable**:
A Field flag: the Field holds a list of values (e.g. several pełnomocnicy).
_Avoid_: multiple, array, list field

**Required**:
A Field flag: an empty value is flagged for review and warned about at Approval.
_Avoid_: mandatory, obligatory

**Description**:
Plain-language text of a Document Class saying what the document is; the main basis of Classification.
_Avoid_: prompt, instructions, definition

**Key Phrase**:
A word or title expected on the first pages of a Document of a Document Class; a hint for Classification that the Description can override.
_Avoid_: keyword, pattern, title pattern, trigger

**Class Version**:
A numbered snapshot of an active Document Class, including the Data Classes it uses; activating a Draft creates v1, every later change creates a new one, and every Document records the one it was extracted with.
_Avoid_: revision, schema version

**Archived**:
A Field, Data Class or Document Class the Analyst deleted: no longer used for new Documents, kept for the Documents that used it.
_Avoid_: deleted, removed, disabled

**Classification**:
Choosing the Document Class of a Document, or Unknown, from its content.
_Avoid_: recognition, type detection, rozpoznanie

**Classification Reason**:
The short explanation of why a Document got its Document Class, naming the Key Phrases found and any override.
_Avoid_: explanation, rationale, justification

**Extraction**:
Reading the values of a Document's Fields from its pages according to its Class Version.
_Avoid_: parsing, ekstrakcja, OCR

**Re-extraction**:
Running Extraction again for a Document or a whole Case on the Analyst's request, keeping Corrections.
_Avoid_: reprocess, rerun, refresh

**Retry**:
Running a Failed Document's Classification and Extraction again.
_Avoid_: re-extraction, resubmit

**Extracted Value**:
The value Extraction read for a Field of a Document, with its Evidence.
_Avoid_: result, output, extracted field, wartość

**Evidence**:
What backs an Extracted Value: source page, Source Quote and Confidence; shown only in the app.
_Avoid_: provenance, metadata, trace

**Source Quote**:
The exact text fragment of the Document an Extracted Value came from.
_Avoid_: snippet, citation, excerpt

**Confidence**:
A score from 0 to 1 of how sure Extraction is about a value; low ones are flagged for review.
_Avoid_: certainty, probability, score

**Correction**:
The Analyst's value for a Field, replacing the Extracted Value in the JSON Export while the original stays visible.
_Avoid_: edit, override, fix, poprawka

**Cross-Document Conflict**:
Two Documents of one Case holding different normalized values for the same Data Class Field with the same Party Role, or for the same Payment Field; resolved by a Correction that makes them equal, or dismissed by the Analyst as "not a conflict".
_Avoid_: mismatch, inconsistency, discrepancy, conflict (alone), Duplicate Warning

**Duplicate Warning**:
The notice that an uploaded Source File is identical to one already in another Case; it blocks nothing.
_Avoid_: duplicate error, conflict

**JSON Export**:
The downloaded JSON of one Document, exactly in the Expected JSON Model, with Corrections applied and no Evidence.
_Avoid_: output JSON, result file, download

**Expected JSON Model**:
The organizers' specification of the JSON per Document Class (`oczekiwane-json` on the UZP GitHub repo); the reference for F1.
_Avoid_: kanoniczny model JSON, canonical model, spec, schema, oczekiwane-json

**Training Set**:
The organizers' public synthetic Cases with their expected JSON.
_Avoid_: zbiór treningowy, sample data, examples

**Test Set**:
The organizers' hidden set of at least 10 real Cases used to compute F1.
_Avoid_: zbiór testowy, evaluation set

**F1 Report**:
Our comparison of JSON Exports with the Expected JSON Model on the Training Set, showing F1 per Document Class and per Field, after normalizing values to their Value Type; can be run for a chosen Class Version, and two runs of one Document Class compared side by side.
_Avoid_: quality report, test results, score, benchmark

**Miss**:
One value of a Training Set Document where the F1 Report differs from the Expected JSON Model after normalization: a wrong, missing or extra value; shows both values and the Source Quote, and is marked "misclassified" or "failed" when that caused it.
_Avoid_: error, mismatch, failure, false result, diff
