# Feature ideas

Features Claude suggested beyond the challenge materials after the domain grilling, and what the team decided,
logged by hackathon-console. `add`: in the demo, in `product.md` and the domain model, with the follow-up
answers in `grilling.md`; `later`: in `product.md`'s Backlog as P3 Enhancements; `drop`: in Out of scope.
`(assumed)` marks Claude's call the team accepted without deciding. Claude never suggests an idea listed here again.

## Batch 1 · 2026-12-01 21:17

- **Analyst runs a Class Trial on a sample PDF**: add (team)
  In the Document Class editor, before saving, the Analyst drops a sample PDF and sees the Classification with its Classification Reason and the Extracted Values with Evidence. No Case is created. Example: while defining Odpowiedź na odwołanie in Step 7, the Analyst tries the synthetic odpowiedź and sees 'data złożenia odpowiedzi' empty. They sharpen the Field description, run the trial again, and only then activate the class.
  Scores on: Elastyczność i łatwość rozbudowy o nowe klasy dokumentów 50% · size M · new terms: Class Trial
  Why: It turns Step 7 into an edit-try-fix loop the jury watches happen. That shows the class is configured and checked without code, which is the 50% criterion in `UZP - Regulamin zadania konkursowego.pdf` §2.4b and the 'konfiguracja nowych klas bez modyfikacji kodu' bonus in `UZP - Pełna treść zadania konkursowego.pdf` §5.
- **Analyst compares F1 Reports of two Class Versions**: add (team)
  The F1 Report can be run for two Class Versions of a Document Class and shows the change in F1 per Field side by side. Example: Pełnomocnictwo v1 has F1 0.71 on 'pełnomocnik'. The Analyst rewrites the Field description to say 'name without titles such as adw. or r.pr.', creating v2, and the report shows 0.93.
  Scores on: Jakość ekstrakcji danych (F1 Score) 50% · size S
  Why: It links the two Stage 2 criteria in one screen: configuration that needs no code change raises F1 in a way the jury can measure. It also delivers the optional 'wyniki własnych testów jakości' from `UZP - Pełna treść zadania konkursowego.pdf` §4 as a before/after result, not a single number.
- **Analyst opens the Misses of an F1 Report**: add (team)
  From any Field in the F1 Report, the Analyst opens the list of Misses: Training Set Documents where the JSON Export differs from the Expected JSON Model. Each Miss shows both values and the Source Quote. Example: kwota '600,00' expected '600.00', or 'adw. Anna Nowak' expected 'Anna Nowak', which points to a normalization rule to fix.
  Scores on: Jakość ekstrakcji danych (F1 Score) 50% · size S · new terms: Miss
  Why: F1 is the only Stage 1 criterion and half of Stage 2 (`UZP - Regulamin zadania konkursowego.pdf` §2.4). Misses show the team which Value Type or Description to fix before the hidden Test Set, and give the jury honest evidence of the errors.
- **Analyst starts a Document Class from Suggested Fields**: add (team)
  When creating a Document Class, the Analyst uploads one example PDF and gets Suggested Fields with a name, description, Value Type and Repeatable flag. They accept, edit or reject each one before activating the class. Example: for Odpowiedź na odwołanie it suggests sygnatura (text), Party (repeatable) and 'data złożenia odpowiedzi' (date).
  Scores on: Elastyczność i łatwość rozbudowy o nowe klasy dokumentów 50% · size M · new terms: Suggested Field
  Why: `UZP - Pełna treść zadania konkursowego.pdf` §9 values 'uniwersalne narzędzie do pozyskiwania ustrukturyzowanych danych z dokumentów PDF', and fewer typed Fields makes Step 7 shorter on stage. It is held for later because it adds a second LLM flow and risks taking attention from the Analyst-defined class.
- **Analyst resolves Cross-Document Conflicts in a Case**: add (team)
  In Case review, values that should match across Documents of one Case but differ are flagged as a Cross-Document Conflict, and the Analyst corrects one side. Example: the odwołujący in Treść odwołania is 'Budex Sp. z o.o.', but the mocodawca in Pełnomocnictwo reads 'Budrex Sp. z o.o.' from a blurry scan.
  Scores on: Jakość ekstrakcji danych (F1 Score) 50% · size M · new terms: Cross-Document Conflict
  Why: `UZP - Pełna treść zadania konkursowego.pdf` §1 names the pain directly: data 'rozproszone pomiędzy wieloma dokumentami i często zapisane w różny sposób'. Catching conflicts raises Correction quality, but which Fields should match depends on the Expected JSON Model, which is not in `domain/` yet.
- **Analyst exports and imports a Document Class**: add (team)
  The Analyst downloads a Document Class with its Description, Key Phrases, Fields and the Data Classes it uses as one readable file, and imports it into another installation as a new active class. Example: Odpowiedź na odwołanie built in the demo is exported and handed over as the sample extraction configuration.
  Scores on: Elastyczność i łatwość rozbudowy o nowe klasy dokumentów 50% · size S
  Why: `UZP - Regulamin zadania konkursowego.pdf` §3.5 asks for the extraction configuration of a Document Class and how to add a new one as hand-over documentation. This file is that artifact and also lets the UZP pilot move classes between environments. It does not add a demo moment, so it is held for later.
