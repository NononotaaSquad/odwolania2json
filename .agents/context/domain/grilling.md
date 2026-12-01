# Domain grilling

Questions Claude asked the team about the domain, and the team's answers, logged by hackathon-console.
`(assumed)` marks Claude's recommendation the team accepted without deciding; `(skipped)` a question still open.
The context docs in `.agents/context/` are written from these answers and the other materials in this folder.

## Round 1 · 2026-12-01 21:00

- **Q:** [Expected JSON model] The task requires JSON 'zgodny z' the oczekiwane-json folder and training sets on the UZP GitHub repo, but none of it is in `.agents/context/domain/`. Can you put it there (the expected JSONs for every document type plus a few sample PDFs) before the next round?
  **A:** Drop the whole repo in: Copy oczekiwane-json and the training PDFs into domain/; next round grills on real fields (team)
- **Q:** [Input unit] A user has an appeal case with 3 PDFs: the appeal, a power of attorney and a transfer confirmation. The task says 'przyjmie dokument PDF' and 'JSON dla każdego dokumentu', yet scoring counts 'sprawy odwoławcze'. What does the user upload, and what do they get back?
  **A:** Case: many PDFs, JSON each: Upload all PDFs of one case together; get one JSON per document grouped under the case (team)
- **Q:** [Unknown documents] A user uploads a PDF that is none of the three types, e.g. a KIO ruling or a contracting authority's response. What should the result be?
  **A:** Mark as unrecognized: Return a JSON with type 'unknown' and no extracted fields; avoids F1 false positives (team)
- **Q:** [Stage 2 weights] The task (§8) gives Stage 2 as F1 50% / flexibility 30% / architecture 20%, the signed Regulamin (§2.4b) as F1 50% / flexibility for new document classes 50%. Which one do we plan for?
  **A:** Regulamin: 50/50: Signed, binding document; plan the demo around adding a new document class live (team)

## Round 2 · 2026-12-01 21:01

- **Q:** [Case identity] A user uploads 3 PDFs for one appeal case. What names the case they are grouped under: the upload itself, a KIO case number (sygnatura, e.g. KIO 1234/26) read from the documents, or a name the user types?
  **A:** One upload = one case: The sources define no case ID; simplest and safe for F1 scoring. (team)
- **Q:** [Multi-document PDF] A scanned PDF holds the appeal (pages 1-8), then the power of attorney (page 9), then the transfer confirmation (page 10). What does the user get back?
  **A:** Split into 3 documents: Detect boundaries and return 3 JSONs; real cases often bundle attachments. (team)
- **Q:** [New document class] In the Stage 2 presentation we add a new document class live. Who does it, and what do they provide?
  **A:** UZP analyst, no code: Gives a class name, how to recognize it and the list of fields with descriptions, all in the app; matches 'bez zmian kodu' in task §5. (team)
- **Q:** [Extraction transparency] A user reads the JSON for a power of attorney and sees 'pełnomocnik: adw. Anna Nowak'. What else must they see for that value?
  **A:** Source page number: Lets the user check the value against the PDF quickly.; Quoted source text: The exact fragment the value came from; strongest proof for judges.; Confidence score: Flags values to double-check; useful on poor-quality scans.; Why the type was chosen: A short reason for the document's classification. (team)

## Round 3 · 2026-12-01 21:03

- **Q:** [Actors and roles] In the UZP pilot, who uploads an appeal case and reads the JSONs? Is it the same person as the UZP analyst who adds document classes (answer 7)?
  **A:** One actor: UZP analyst: The same person uploads, reviews and configures classes; this is the simplest setup and fits a prototype (team)
- **Q:** [Result lifecycle] The analyst sees 'pełnomocnik: adw. Anna Nowak' with confidence 0.42 on a bad scan, but the PDF says 'Anna Nowacka'. What can they do?
  **A:** Correct, then download: Edit the value and the JSON keeps the correction. Shows a human in the loop without touching how F1 is scored (team)
- **Q:** [Test set run] The organizers hold 10+ real appeal cases. How will they run our solution to compute F1?
  **A:** Ask mentors; plan both: The sources don't say. Support upload in the UI and processing a folder of cases into JSON files (assumed)
- **Q:** [Demo: new class] In the Stage 2 presentation the analyst adds a new document class live and uploads an example of it. Which class do we show?
  **A:** Odpowiedź na odwołanie: The contracting authority's response is a real document in an appeal case and has clear fields (signature, parties, requests) (team)

## Round 4 · 2026-12-01 21:04

- **Q:** [Document class model] The analyst opens the class list. Do the three base classes (treść odwołania, pełnomocnictwo, potwierdzenie przelewu) appear there as configuration they can edit, e.g. add a field 'NIP pełnomocnika' to pełnomocnictwo? Or are they fixed?
  **A:** All classes are editable configuration: The base classes are defined the same way as new ones. This is the strongest proof of 'bez zmian kodu' (task §5). (team)
- **Q:** [Misclassification] A blurry scan of a pełnomocnictwo is classified as potwierdzenie przelewu, or as 'unknown'. The analyst notices. What can they do?
  **A:** Change class and re-extract: The analyst picks the right class and the fields are extracted again for it. This mirrors the value correction from answer 10. (team)
- **Q:** [Case lifecycle] The analyst corrected two values in yesterday's case and downloaded the JSONs. Today they open the app. What do they see, and what happens to the values the model first extracted?
  **A:** Case list; corrections keep the original: Cases stay in a list with a status. Each corrected field shows both values, so the change can be traced, which fits the transparency bonus. (team)
- **Q:** [Naming] The sources say 'rodzaj dokumentu', 'typ dokumentu' (task §2) and 'klasa dokumentu' (task §5, Regulamin §3.5), and also 'klasa danych' (task §8). Are the first three one concept? And is 'klasa danych' the same thing, or a group of fields inside a document (e.g. 'Pełnomocnik' with name, title and address)?
  **A:** Document Class; Data Class = field group: 'rodzaj', 'typ' and 'klasa dokumentu' are one term. 'Klasa danych' is a reusable group of fields, like Party or Payment. (team)

## Round 5 · 2026-12-01 21:06

- **Q:** [Case lifecycle] Answer 15 says Cases stay in a list 'with a status'. The analyst uploads 3 PDFs, extraction runs for 40 s, one Document comes back 'unknown', the analyst fixes it and downloads. Which statuses does the Case go through?
  **A:** Processing → To review → Approved: Recommended: approval by the analyst is the final step, and corrections stay allowed until then. (team)
- **Q:** [Class change effects] Yesterday 5 Cases were extracted with pełnomocnictwo. Today the analyst adds the field 'NIP pełnomocnika' to that class. What happens to those 5 Cases?
  **A:** Keep old; re-extract on request: Recommended: each result records the class version it used, and the analyst can re-extract a Case. Predictable and traceable. (team)
- **Q:** [Data Class reuse] Treść odwołania and pełnomocnictwo both name a pełnomocnik (name, title, address). The analyst adds 'NIP' to the Data Class Party. Does every Document Class that uses Party get the NIP field?
  **A:** Shared: change applies everywhere: Recommended: one definition of Party matches 'reusable' in answer 16 and keeps the JSON consistent. (team)
- **Q:** [Expected JSON fields] Answer 1 said the oczekiwane-json files and training PDFs would be copied into domain/, but they are not among the sources read so far. Are they there now?
  **A:** Yes, copied now: Recommended: the next round asks about the real fields, normalization (dates, amounts, NIP) and the Case/Document structure. (assumed)

## Round 6 · 2026-12-01 21:07

- **Q:** [Downloaded JSON shape] The analyst downloads the JSON for a pełnomocnictwo. It must follow oczekiwane-json for F1, but answer 8 also asks for the page, the quoted source text, the confidence and the reason for the class. Where do those extras go?
  **A:** Spec-only export, extras in app: The downloaded JSON matches oczekiwane-json exactly. Page, quote and confidence are shown only in the review screen. Safest for F1. (team)
- **Q:** [Re-extraction vs corrections] The analyst corrected 'Anna Nowak' to 'Anna Nowacka' in a pełnomocnictwo. Later 'NIP pełnomocnika' is added to the class, and the analyst re-extracts the Case. The model again reads 'Anna Nowak'. What does the Document show?
  **A:** Corrections win, new fields added: Corrected fields keep the analyst's value. Only uncorrected and new fields take the new extraction. No work is lost. (team)
- **Q:** [Approved Case] A Case is Approved. A week later the analyst sees a wrong kwota in its potwierdzenie przelewu. What can they do?
  **A:** Reopen to To review: The analyst reopens the Case, corrects the value and approves it again. The history keeps both approvals. (team)
- **Q:** [Demo data] The demo starts with the analyst uploading an appeal case. Which PDFs do we use live, and may real names of wykonawcy and pełnomocnicy be shown on screen?
  **A:** Mix: synthetic + one real: Synthetic for the main flow, plus one real public document to show robustness on a real scan. (team)

## Round 7 · 2026-12-01 21:08

- **Q:** [Expected JSON model] Answer 20 assumed the oczekiwane-json files and training PDFs were copied into domain/, but they are still not among the sources: domain/ holds only the task PDF and the Regulamin. Without them, no field, format or normalization rule (dates, kwota, NIP, sygnatura) can be confirmed. What do you do?
  **A:** Copy them in now: Put oczekiwane-json/*.json plus 2-3 training PDFs per class into .agents/context/domain/; next round grills on real fields (team)
- **Q:** [Class recognition] The analyst adds the Document Class 'Odpowiedź na odwołanie' live (answers 7, 12). Answer 7 says they give 'how to recognize it'. What exactly do they type or attach so that the next uploaded response is classified correctly?
  **A:** Plain-language description: e.g. 'Pismo zamawiającego odpowiadające na odwołanie, zwykle tytuł Odpowiedź na odwołanie'; the model classifies from it; Key phrases / title patterns: Words that must appear on the first pages; transparent and easy to explain to judges (team)
- **Q:** [Case naming] Answer 5 made one upload one Case, and answer 15 shows Cases in a list. The analyst returns to 12 Cases tomorrow. How do they tell them apart in the list?
  **A:** Derived label from extraction: Show odwołujący vs zamawiający (and the procurement name if extracted) plus the upload date; editable by the analyst (team)
- **Q:** [Real demo document] Answer 24 adds 'one real public document' to the demo. KIO publishes its rulings, but appeals, pełnomocnictwa and transfer confirmations are generally not public. Which real document do we show, and how?
  **A:** Real odpowiedź/ruling scan, anonymized: A public KIO document printed and scanned, used for the new 'Odpowiedź na odwołanie'-style class or 'unknown' handling; names blurred (team)

## Round 8 · 2026-12-01 21:09

- **Q:** [Real demo document] Answer 28 picks a public KIO document 'for the new Odpowiedź na odwołanie-style class or unknown handling'. A KIO ruling (wyrok) is not an odpowiedź na odwołanie. On stage, the analyst uploads the real scan. What should the app show?
  **A:** Ruling classified as unknown: A public KIO wyrok shows how a real scan outside every class is handled. Easy to get, honest. (team)
- **Q:** [Class recognition] The analyst gave 'Odpowiedź na odwołanie' a description plus the key phrase 'Odpowiedź na odwołanie'. A scan's first page has the phrase, but the content reads like a pełnomocnictwo. Which Document Class does it get?
  **A:** Description wins, phrase is a hint: The model weighs both. The reason shown names the phrase found and why it was overridden. (team)
- **Q:** [Page split] A 10-page scan is split as appeal pp. 1-9 plus a transfer confirmation p. 10, but page 9 is really a pełnomocnictwo (answer 6). The analyst notices. What can they do?
  **A:** Edit page ranges, re-extract: The analyst moves page 9 into a new Document, picks its class, and the affected Documents are re-extracted (team)
- **Q:** [Demo wow moment] The Stage 2 demo has about 5 minutes. Which moment should make the jury say 'this is the winner'?
  **A:** Live new class, no code: The analyst adds Odpowiedź na odwołanie in the app, uploads it, and the JSON appears. Hits the 50% flexibility criterion. (team)

## Round 9 · 2026-12-01 21:10

- **Q:** [Expected JSON model] You answered 'copy them in' twice (answers 1 and 25), but domain/ still holds only the task PDF and the Regulamin. No oczekiwane-json file and no training PDF is there. How do we continue?
  **A:** you should copy them (team)
- **Q:** [Field definition] Live on stage, the analyst adds the field 'data złożenia odpowiedzi' to Odpowiedź na odwołanie. Besides a name and a description, what do they set for that field?
  **A:** Value type with format: Recommended: e.g. date (YYYY-MM-DD), amount (PLN, 2 decimals), NIP (10 digits), text. Normalizes values for F1.; Repeatable (list): Recommended: an appeal can name several wykonawcy or pełnomocnicy.; Required: An empty required field is flagged for review. (team)
- **Q:** [Approving a Case] The analyst is about to approve a Case. One Document is still 'unknown' and a required field in the pełnomocnictwo is empty. What happens when they click Approve?
  **A:** Allowed, with a warning: Recommended: real cases contain documents outside every class (answer 29), so the analyst confirms they have seen the gaps. (team)
- **Q:** [Extraction failure] The analyst uploads 3 PDFs. The LLM API times out on the second Document, and the third is a password-protected PDF that cannot be read. What does the Case show?
  **A:** Document marked Failed, retry: Recommended: the Case still reaches To review. Each failed Document shows the reason and has a Retry action. Other Documents are not affected. (team)

## Round 10 · 2026-12-01 21:11

- **Q:** [Expected JSON model] Answer 33 asks me to copy oczekiwane-json and the training PDFs. This console cannot reach GitHub or write files outside the reply, so I can't fetch them. domain/ still holds only the task PDF and the Regulamin. How do we get them in?
  **A:** you should run git clone and init (team)
- **Q:** [Duplicate upload] Yesterday the analyst uploaded and approved a Case with appeal.pdf. Today they upload the same appeal.pdf again in a new upload. What happens?
  **A:** New Case, duplicate warning: Processed as usual. The app says the same file is already in Case X, so nothing is blocked and test runs can be repeated. (team)
- **Q:** [Removing configuration] The analyst deletes the field 'NIP pełnomocnika' from the Data Class Party, or deletes the whole Document Class 'Odpowiedź na odwołanie'. 4 Cases already hold values or Documents for it. What happens to those Cases?
  **A:** Archive; old results unchanged: A new class version is created and new uploads no longer use it. Existing Documents keep the version they used (answer 18). (team)
- **Q:** [Demo: F1 evidence] F1 is 50% of Stage 2, and 'own quality test results' are an optional deliverable (task §4). During the 5-minute presentation, how does the jury see our F1?
  **A:** F1 report on training set: The app or a report compares our output with oczekiwane-json and shows F1 per Document Class and per field. Ready before the demo. (team)

## Round 11 · 2026-12-01 21:12

- **Q:** [Expected JSON model] In answer 37 you asked me to run git clone. In this console I can only reply with questions and documents. I can't run commands or reach GitHub, so domain/ still holds only the task PDF and the Regulamin. Who brings the repo in?
  **A:** Finish without the spec: Close the grilling now. Fields stay an open question and will be filled from the repo during implementation (team)
- **Q:** [Naming parties] Answer 27 labels a Case 'odwołujący vs zamawiający'. The task, however, speaks of 'wykonawcy'. On an appeal, is the odwołujący always the wykonawca who filed it, or can a wykonawca also show up in another role, e.g. one who joins the proceedings (przystępujący)?
  **A:** Party with a role: One Data Class, Party, with roles such as odwołujący, zamawiający, przystępujący and pełnomocnik. Odwołujący is a role, not a separate thing (team)
- **Q:** [Approving a Case] A Case has 3 Documents. One is Failed because the LLM timed out (answer 36), and retrying fails again. The analyst clicks Approve. What happens?
  **A:** Blocked until resolved: Approval is refused until the analyst retries the Failed Document or removes it from the Case. A Failed Document has no JSON at all (team)
- **Q:** [F1 matching] oczekiwane-json says 'pełnomocnik: Anna Nowak'. We extract 'adw. Anna Nowak'. The spec says '2026-03-05' and we extract '05.03.2026'. For our F1 report (answer 40), does each of these count as a hit?
  **A:** Normalize, then exact match: Each value type formats its values the way the spec does (date YYYY-MM-DD, NIP digits only, names without titles). Then values are compared exactly. Confirm the rule with mentors (team)

## Round 12 · 2026-12-01 21:18

- **Q:** [Class Trial] In Step 7 the Analyst runs a Class Trial of the unsaved Odpowiedź na odwołanie on the synthetic odpowiedź. That PDF quotes the appeal's żądania, so it could also match Treść odwołania. What does the trial show?
  **A:** Classify against all, then extract: Classification runs over the active classes plus the draft and shows the winner with its Classification Reason. Extraction always uses the draft, so overlap is visible before activation. (team)
- **Q:** [Cross-Document Conflicts] In one Case, Treść odwołania has odwołujący 'Budex Sp. z o.o.' and Pełnomocnictwo has 'Budrex Sp. z o.o.'. Which values does the app compare across the Documents of a Case to raise a Cross-Document Conflict?
  **A:** Same Data Class Field, same role: Compares the normalized values of a shared Data Class Field (e.g. Party name, NIP) with the same Party Role, and Payment Fields, across Documents. New classes get it automatically. (team)
- **Q:** [Cross-Document Conflicts] The example calls the Party in Pełnomocnictwo the 'mocodawca'. Our Party Roles are odwołujący, zamawiający, przystępujący and pełnomocnik. Is the mocodawca the same as the odwołujący?
  **A:** Same as odwołujący: In a Case's Pełnomocnictwo the mocodawca is the odwołujący, so it gets Party Role odwołujący. 'Mocodawca' goes to Avoid in the glossary. (team)
- **Q:** [Demo placement] The demo lasts about 5 minutes. Where do the added features appear on stage?
  **A:** Full weave: Step 3: Budex/Budrex Conflict on the Pełnomocnictwo. Step 7: Suggested Fields from the synthetic odpowiedź, Class Trial, fix, activate. Step 9: compare Pełnomocnictwo v1 and v2 and open one Miss. Export/Import only in hand-over docs. (team)

## Round 13 · 2026-12-01 21:19

- **Q:** [Class Trial] In Step 7 the Analyst accepts the Suggested Fields for Odpowiedź na odwołanie, runs a Class Trial, sees 'data złożenia odpowiedzi' empty, fixes the Field description and runs the trial again. Until they press activate, what is the class?
  **A:** Draft, no Class Version: New state Draft: saved and editable, never used for Classification of Cases, no Class Version until activation creates v1. Trials don't add versions. (team)
- **Q:** [Cross-Document Conflicts] Treść odwołania names the odwołujący 'BUDEX Sp. z o.o.' and the Pełnomocnictwo 'Budex spółka z ograniczoną odpowiedzialnością'. Is that a Cross-Document Conflict?
  **A:** No: compare after name normalization: Ignore case, spacing, punctuation and legal-form variants (Sp. z o.o. = spółka z ograniczoną odpowiedzialnością). Budex vs Budrex is still a Conflict. (team)
- **Q:** [Cross-Document Conflicts] The Analyst sees the Budex/Budrex Conflict but leaves both values as extracted and presses approve. What happens, and can a Conflict be dismissed without a Correction?
  **A:** Warn; dismiss allowed: Open Conflicts join the Approval warning, like Unknown and empty Required Fields. The Analyst can mark a Conflict 'not a conflict', which clears it. A Correction that makes the values equal resolves it. (team)
- **Q:** [F1 v1 vs v2] The Step 9 example raises Pełnomocnictwo 'pełnomocnik' from F1 0.71 to 0.93 by adding 'name without titles such as adw. or r.pr.' to the description. But person-name normalization already strips titles before the comparison, so that fix would change nothing. Which v1 -> v2 change do we show?
  **A:** Pełnomocnik vs mocodawca description: v1 often reads the mocodawca as pełnomocnik. v2's description says 'the person authorized to act, not the one granting authority'. The Miss shows 'Budex Sp. z o.o.' expected 'Anna Nowak'. (team)

## Round 14 · 2026-12-01 21:21

- **Q:** [F1 v1 vs v2] In Step 9 the Analyst compares Pełnomocnictwo v1 and v2. Today an F1 Report compares JSON Exports of Training Set Documents. Where do the v1 and v2 JSON Exports come from, and are the two reports made live on stage?
  **A:** Re-run per version, prepared: Each run extracts the Training Set with the chosen Class Version, ignores Corrections, creates no Cases; v1 and v2 reports are run before the demo and only opened on stage. (team)
- **Q:** [F1 Misses] The Expected JSON Model lists two pełnomocnicy, 'Anna Nowak' and 'Jan Kowal'; our JSON Export has 'Anna Nowak' and 'Budex Sp. z o.o.'. In another Document our kwota is empty while '600.00' is expected. Which of these are Misses?
  **A:** Wrong value: Our value differs from the expected one after normalization (Budex in place of Jan Kowal).; Missing value: Expected has a value, ours is empty or has fewer list items (kwota empty).; Extra value: Ours has a value or list item the Expected JSON Model does not. (assumed)
- **Q:** [Cross-Document Conflicts] A consortium appeals: Treść odwołania names two odwołujący, 'Budex Sp. z o.o.' and 'Alfa S.A.'; the Pełnomocnictwo names only 'Budrex Sp. z o.o.' as odwołujący. Which Conflicts does the Case show?
  **A:** Pair closest, ignore missing: Budrex is paired with its closest name, Budex → one Conflict; Alfa absent from the Pełnomocnictwo is not a Conflict (one firm may grant its own power). (team)
- **Q:** [Class Trial] In Step 9 the Analyst changes the pełnomocnik description of the active Pełnomocnictwo. Can they run a Class Trial of that change on a sample PDF before saving, given that saving immediately creates v2?
  **A:** Yes, trial unsaved edits: Edits of an active class can be trialled before saving; saving creates v2; Cases keep using v1 meanwhile. (team)

## Round 15 · 2026-12-01 21:22

- **Q:** [F1 Class Versions] The Pełnomocnictwo v2 report re-extracts the Training Set. One blurry Training Set pełnomocnictwo gets classified as Potwierdzenie przelewu. Does the run classify each Document first, or take its Document Class from the Expected JSON Model, and does a misclassified Document count in the report?
  **A:** Classify, misclass = Misses: Recommended: like the Test Set run. Each expected value of a misclassified Document is a missing-value Miss, marked 'misclassified'. (team)
- **Q:** [F1 Misses] The Expected JSON Model lists pełnomocnicy ['Anna Nowak', 'Jan Kowal'] and ours lists ['Jan Kowal', 'Budex Sp. z o.o.']. How do list items count towards the Field's F1?
  **A:** Per item, order ignored, micro: Recommended: each item is a true positive, a false positive or a false negative, regardless of order. Here TP 1, FP 1, FN 1, so F1 0.5. Field and class F1 are micro-averaged over Documents. (team)
- **Q:** [Suggested Fields] The Analyst uploads the synthetic odpowiedź and gets Suggested Fields. The PDF names the zamawiający 'Gmina Wrocław' and the odwołujący 'Budex Sp. z o.o.'. Is that suggested as two text Fields, 'zamawiający' and 'odwołujący', or as the existing Data Class Party, which is Repeatable and carries a Party Role?
  **A:** Reuse Data Classes first: Recommended: anything matching Party or Payment is suggested as that Data Class. Only the rest, such as 'data złożenia odpowiedzi', becomes a new Field. (team)
- **Q:** [Cross-Document Conflicts] The Analyst marks the Budex/Budrex Conflict 'not a conflict', then requests Re-extraction of the Case. Extraction again reads 'Budrex Sp. z o.o.'. Does the Conflict come back?
  **A:** Dismissal kept for same values: Recommended: it stays dismissed while both normalized values are unchanged. A new value on either side opens a new Conflict. (team)

## Round 16 · 2026-12-01 21:23

- **Q:** [Cross-Document Conflicts] In Step 3 the Pełnomocnictwo reads pełnomocnik 'Anna Nowak' (Confidence 0.42). Suppose the Treść odwołania of the same Case names the pełnomocnik 'Anna Nowacka'. Then a Nowak/Nowacka Conflict exists next to Budex/Budrex, and the Step 4 Correction makes the two values equal. What does the demo Case contain?
  **A:** Two Conflicts, Correction resolves one: Treść odwołania says 'Anna Nowacka'. Step 3 shows Budex/Budrex and Nowak/Nowacka, and Step 4 clears the second live, at no extra demo time. (team)
- **Q:** [F1 v1 vs v2] The F1 run for Pełnomocnictwo v2 classifies every Training Set Document. A Potwierdzenie przelewu Document gets classified as Pełnomocnictwo, and Treść odwołania is at v3. Which versions do the other classes use in this run, and do values extracted from the wrongly classified Document count against Pełnomocnictwo?
  **A:** Others current; wrong ones are extra: Other classes use their current active Class Version. Values extracted from a Document of another expected class count as extra-value Misses for Pełnomocnictwo, marked 'misclassified'. (team)
- **Q:** [F1 for new classes] Odpowiedź na odwołanie is created live in Step 7. The organizers' Expected JSON Model and Training Set hold nothing for it. What does the F1 Report show for it in Step 9?
  **A:** Listed as 'no expected data': The class appears in the report with no F1 and a note that the Training Set has no expected JSON for it. Nothing is invented. (team)
- **Q:** [Suggested Fields] In Step 7 the Analyst uploads the synthetic odpowiedź to start Odpowiedź na odwołanie. Besides the Fields (sygnatura, Party, żądania, data złożenia odpowiedzi), what else is suggested before the Class Trial?
  **A:** Description of the class: Suggests e.g. 'Pismo zamawiającego odpowiadające na odwołanie...', which the Analyst edits.; Key Phrases: Suggests e.g. 'Odpowiedź na odwołanie' from the title on page 1. (assumed)

## Round 17 · 2026-12-01 21:24

- **Q:** [F1 Misses demo data] In Step 4 the Analyst corrects the Pełnomocnictwo pełnomocnik to 'Anna Nowacka' (that is what Treść odwołania says). In Step 9 the Miss reads 'Budex Sp. z o.o.' expected 'Anna Nowak'. If both come from the same Training Set Case, the Expected JSON Model can't name the pełnomocnik both 'Anna Nowak' and 'Anna Nowacka'. Which is it?
  **A:** Miss from another Case: The Step 9 Miss comes from a different Training Set Case with its own pełnomocnik, e.g. 'Jan Kowal'. The Step 2-5 Case keeps Nowacka. No clash. (team)
- **Q:** [Cross-Document Conflicts] Treść odwołania names odwołujący 'Budex Sp. z o.o.'; the Pełnomocnictwo of the same Case names odwołujący 'Alfa S.A.' only. With 'pair closest, ignore missing', is Alfa paired with Budex as a Conflict, or treated as a different firm that isn't in the other Document?
  **A:** Pair only when similar: Pair names only when they are at least 80% similar after normalization (Budex/Budrex yes, Budex/Alfa no). Alfa is unpaired, so no Conflict. (team)
- **Q:** [Cross-Document Conflicts] Treść odwołania has a Payment with kwota 15000.00 (the wpis). The Potwierdzenie przelewu of the same Case has kwota 7500.00. Is that a Cross-Document Conflict?
  **A:** Yes, exact after normalization: Payment Fields with the same name are compared after normalization to PLN with 2 decimals; any difference, even 0.01, is a Conflict. (team)
- **Q:** [Suggested Fields demo] In Step 7 the Analyst gets Suggested Fields from the synthetic odpowiedź and runs a Class Trial on it. In Step 8 they upload 'a synthetic odpowiedź na odwołanie' to show Classification. Is it the same PDF or a second one?
  **A:** Two different PDFs: PDF A (Gmina Wrocław vs Budex) feeds Suggested Fields and the trial. PDF B, another zamawiający and appellant, is uploaded in Step 8 to prove the class generalizes. (team)

## Round 18 · 2026-12-01 21:26

- **Q:** [Cross-Document Conflicts demo data] Step 3 needs a Case where Treść odwołania says 'Budex Sp. z o.o.' and 'Anna Nowacka' and the Pełnomocnictwo reads 'Budrex' and 'Anna Nowak'. The Training Set isn't in domain/, so we can't check that any synthetic Case contains these differences. Where do the Step 2 PDFs come from?
  **A:** Team-edited Training Set Case: Recommended: take one Training Set Case and edit its pełnomocnictwo (Budrex, Anna Nowak, blurred scan), so the Conflicts appear on every run. (team)
- **Q:** [Cross-Document Conflicts at Approval] In Step 4 the Correction to 'Anna Nowacka' resolves Nowak/Nowacka, but Budex/Budrex is still open. In Step 5 the Analyst presses approve. What does the jury see?
  **A:** Correct Budrex to Budex first: Recommended: the Analyst corrects the Pełnomocnictwo odwołujący to 'Budex Sp. z o.o.' in Step 4 too. No Conflicts remain, so approval is clean. (team)
- **Q:** [Cross-Document Conflicts pairing] Treść odwołania names odwołujący 'Budex Sp. z o.o.', NIP 8971234567. The Pełnomocnictwo names odwołujący 'PHU Budex Jan Budny', NIP 8971234567. The names are less than 80% similar, but the NIPs match. Are they the same Party, and what is the exact 80% similarity?
  **A:** Pair by NIP first, then name: Recommended: same Party Role and equal NIP pair the Parties (here a name Conflict). Without NIP on both sides, pair on name similarity of 1 - Levenshtein/longer length ≥ 0.80. (team)
- **Q:** [Class Export/Import] A UZP pilot imports the exported 'Odpowiedź na odwołanie' file. That installation already has an active 'Odpowiedź na odwołanie', and its Party Data Class has a NIP Field our export lacks. What happens?
  **A:** Import as Draft, reuse by name: Recommended: a clashing name is refused with a message (names are unique among active classes). Data Classes with the same name are reused as they are, and the class arrives as a Draft to trial and activate. (team)

## Round 19 · 2026-12-01 21:27

- **Q:** [Cross-Document Conflicts] Treść odwołania has one Payment with kwota 15000.00. The Potwierdzenie przelewu of the same Case shows two transfers, 7500.00 and 7500.00. Which Payments are compared, and is this a Cross-Document Conflict?
  **A:** Compare only one-to-one: Compare only when each Document has exactly one Payment. Here there are two, so there's no Conflict and no false alarm. (team)
- **Q:** [Class Trial Draft] The Analyst creates a Draft 'Odpowiedź na odwołanie', trials it twice and then abandons it. Later a colleague starts another Draft with the same name. What happens to the first Draft, and is the second name accepted?
  **A:** Delete erases; names unique: A Draft was never used by a Document, so deleting it erases it. Names must be unique among active and Draft classes, so the second Draft is refused with a message. (team)
- **Q:** [Suggested Fields] In Step 7 the Analyst uploads a PDF to start a new Document Class, but it is really a pełnomocnictwo, so it matches the active Pełnomocnictwo. What does the Analyst see?
  **A:** Warn, still suggest: A warning names the matching class and its Classification Reason. Fields are still suggested, and the Analyst decides whether to continue. (team)
- **Q:** [F1 v1 vs v2 demo] The Step 9 numbers (pełnomocnik 0.71 -> 0.93) are examples. The v1 and v2 reports are run before the demo. Suppose the prepared v2 run raises pełnomocnik only from 0.80 to 0.82, or not at all. Which Misses do we open, and what goes on stage?
  **A:** Real numbers; Miss from v1: Show whatever the prepared runs give. Open the Budex/Jan Kowal Miss in the v1 report and show it is gone in v2. Tune the description before the demo until v2 fixes it. (team)

## Round 20 · 2026-12-01 21:30

- **Q:** [F1 Class Versions] During the prepared Pełnomocnictwo v2 run, one Training Set pełnomocnictwo hits an LLM timeout and would be Failed in a Case. How does that Document count in the v2 F1 Report?
  **A:** Missing-value Misses, marked 'failed': Matches how misclassified Documents count; the report stays honest and the Miss says why. (team)
- **Q:** [Class Export/Import] A UZP pilot imports the exported 'Odpowiedź na odwołanie'. It uses Party, which they have, and a Data Class 'Sygnatura KIO' that their installation does not have. What happens?
  **A:** Create missing Data Class: The missing Data Class is created from the file; existing ones with the same name are reused, and the class arrives as a Draft. (team)
- **Q:** [Suggested Fields] Suggested Fields from PDF A propose 'data złożenia odpowiedzi' (date). Step 7 needs it Required. Is the Required flag suggested too, or always set by the Analyst?
  **A:** Suggested, Analyst can change: Every Suggested Field also gets a Required flag, e.g. Required for a date on page 1, and the Analyst can change it. (team)
- **Q:** [Class Trial] The Analyst drops a 10-page PDF into the Class Trial of the Draft Odpowiedź na odwołanie: the response on pp. 1-6, a pełnomocnictwo on p. 7, a KIO wyrok on pp. 8-10. What does the trial show?
  **A:** Split like an upload: Each Page Range gets its own Classification, and Extraction runs with the Draft on each; it shows exactly what a real Case would get. (team)

## Round 21 · 2026-12-01 21:31

- **Q:** [Class Trial demo] In Step 7 the Field 'data złożenia odpowiedzi' was suggested from PDF A, and it is then tried on that same PDF A. Its first trial has to come back empty, so what in PDF A makes it empty, and which change to the Field description fixes it?
  **A:** Header date vs filing stamp: PDF A has only 'Wrocław, dnia 12 marca 2026 r.' in its header and no KIO filing stamp. The Analyst sets v0 to 'data prezentaty KIO', and the fix is 'data w nagłówku obok miejscowości'. Repeatable because the team writes PDF A. (team)
- **Q:** [Demo live failure] On stage, Step 7 calls the LLM three times: Suggested Fields, the first Class Trial and the second Class Trial. Step 3 also depends on fresh Extraction. Suppose the LLM API is slow or times out during the 5 minutes. What does the jury see?
  **A:** Live, prepared backup ready: Run everything live. Keep a Draft Odpowiedź na odwołanie and an already processed Case from before the demo to switch to if a call takes longer than about 20 s. (team)
- **Q:** [Class Trial scope] While building the Draft Odpowiedź na odwołanie, the Analyst wants to add 'adres' to the Party Data Class and try it in a Class Trial. Party is also used by Treść odwołania and Pełnomocnictwo. Can that Data Class change be trialled before it is saved?
  **A:** No: Data Class edited apart: A Draft and a Class Trial change only the Document Class itself. Party is changed in its own editor, and saving creates new Class Versions for everything that uses it. Simplest rule. (team)
- **Q:** [Cross-Document Conflict lifecycle] In the Step 3 Case, Budex/Budrex is open. The Analyst then changes the Pełnomocnictwo's Document Class to Potwierdzenie przelewu, or removes it from the Case. What happens to the Budex/Budrex Conflict and to any dismissal?
  **A:** Recalculated, stale ones vanish: After any Class change, Page Range edit, removal or Re-extraction, the Case's Conflicts are recalculated from current values (Corrections applied). Conflicts whose Document or Field is gone disappear, along with their dismissals. (team)
