# Design

Agents: read this file before building or changing any screen. It holds the look, the layout, the components and every screen of the demo. Use the names from `.agents/context/glossary.md` and the Polish UI words from the Copy section of this file. Change a decision here only when the team agrees, then update this file.

## Reference

- Site: https://www.gov.pl/web/uzp/o-kio, Urząd Zamówień Publicznych, Krajowa Izba Odwoławcza page (task owner, prize sponsor, pilot owner). Capture: `.agents/context/frontend/reference/`.
- Taken from it:
  - brand blue `#0052a5` and its hover `#006cd7`;
  - neutrals `#1b1b1b` (text), `#656565` (secondary text), `#f1f1f1` (surfaces), `#e7eaed` (shade), `#767676` (input borders);
  - error red `#cd0a0a`, and the UZP red `#d5233f` only as the 2 px rule under the app name in the sidebar (the UZP logo's red line);
  - Open Sans, small radius, thin grey rules instead of shadows;
  - plain official Polish, bold blue section headings like "Podstawowe informacje o KIO".
- Not taken: the eagle emblem and the gov.pl or UZP logos (the app is not an official service), the top search bar, mObywatel, the long news sidebar, accordion news lists, the cookie dialog, the footer.
- Character: public institution, so the UI is sober, accessible, high-contrast and data-forward. No decorative color and no illustrations.

## Principles

1. Evidence next to every value. An Extracted Value never appears without its source page, Source Quote and Confidence on the same row. A Classification never appears without its Classification Reason. This is how the jury sees why F1 is what it is.
2. Dense and calm for one expert. The Analyst works on a desktop (≥ 1280 px) at a desk for hours. Use tables, 40 px rows, 14 px data text, keyboard editing (Enter saves, Esc cancels) and a selected item in context instead of new pages.
3. Color means state only. Blue is an action or the current item. Amber needs a look (low Confidence, empty Required Field, open Conflict). Red is Failed or refused. Green is Approved or resolved. Everything else is neutral.
4. The original stays visible. A Correction shows the original Extracted Value under it. A second Class Trial shows what changed from the first. A Class Version is always named (v1, v2).
5. Live and honest. Status changes appear by polling with no fake progress. Numbers come from real runs. A Document Class without expected data shows "—" with the reason, never 0.

## Tokens

Set in `frontend/packages/ui/src/styles/globals.css` as hex values. `warning`, `warning-muted`, `success` and `success-muted` are new tokens: map them in `@theme inline` as `--color-warning` etc. This is a shared-package change agreed with the team. `--radius: 0.25rem` (4 px; sm 2.4 px, md 3.2 px, lg 4 px, xl 5.6 px).

| Token | Light | Dark | For |
|---|---|---|---|
| background | #ffffff | #121417 | page, tables |
| foreground | #1b1b1b | #ececec | text, values |
| card | #ffffff | #1a1d21 | the few framed regions (upload zone, trial panel) |
| card-foreground | #1b1b1b | #ececec | text on card |
| popover | #ffffff | #1f2329 | menus, dialogs, sheets |
| popover-foreground | #1b1b1b | #ececec | text on popover |
| primary | #0052a5 | #8ab4f8 | primary buttons, links, current nav item, focus, newer version in charts |
| primary-foreground | #ffffff | #0b1a2e | text on primary (7.7:1 light, 8.2:1 dark) |
| secondary | #eff1f3 | #22262b | secondary buttons, Key Phrase chips |
| secondary-foreground | #1b1b1b | #ececec | text on secondary |
| muted | #f1f1f1 | #22262b | Classification Reason and Source Quote blocks, table header band |
| muted-foreground | #656565 | #a8adb4 | labels, meta, the original value under a Correction (5.2:1 on muted) |
| accent | #e7eaed | #2a3038 | hover and selected rows, the selected Document |
| accent-foreground | #1b1b1b | #ececec | text on accent |
| destructive | #cd0a0a | #ff8a80 | Failed, refused actions, field errors (5.8:1 on white) |
| warning | #8a5a00 | #f2c14e | text and icon of low Confidence, empty Required Field, open Conflict (5.9:1) |
| warning-muted | #fff4d6 | #3a2f12 | background of flagged rows and the Conflict banner |
| success | #1e7a34 | #6fcf8a | Approved, resolved, trialled class won (5.4:1) |
| success-muted | #e6f4ea | #16301e | background of the "no open Conflicts" banner |
| border | #d9dce0 | #33383f | rules between regions and rows |
| input | #767676 | #6b7178 | input and select borders (4.5:1, as gov.pl) |
| ring | #006cd7 | #8ab4f8 | focus ring, 2 px, offset 2 px |
| chart-1 | #0052a5 | #8ab4f8 | newer Class Version / current F1 |
| chart-2 | #808893 | #6b7178 | older Class Version |
| chart-3 | #1e7a34 | #6fcf8a | gain between versions |
| chart-4 | #8a5a00 | #f2c14e | unused, reserved |
| chart-5 | #cd0a0a | #ff8a80 | loss between versions |
| sidebar | #f1f1f1 | #16191d | navigation column |
| sidebar-foreground | #1b1b1b | #ececec | nav text |
| sidebar-primary | #0052a5 | #8ab4f8 | current item marker and text |
| sidebar-primary-foreground | #ffffff | #0b1a2e | text on sidebar-primary |
| sidebar-accent | #e7eaed | #2a3038 | nav hover |
| sidebar-accent-foreground | #1b1b1b | #ececec | text on nav hover |
| sidebar-border | #d9dce0 | #33383f | sidebar edge |
| sidebar-ring | #006cd7 | #8ab4f8 | focus in sidebar |

- One shadow, for overlays only (dialog, sheet, popover, select, toast): `0 8px 24px rgb(0 0 0 / 0.12)`, `0 8px 24px rgb(0 0 0 / 0.5)` in dark. No shadows on page regions.
- Light is the default. Dark follows the system through next-themes. No theme toggle (ADR-0006).

## Typography

- Family: Open Sans via `next/font/google`. Subsets `latin`, `latin-ext`. Weights 400, 600, 700. Bind it to `--font-sans`; `--font-heading` stays `var(--font-sans)`.
- JSON Export preview only: the existing `--font-mono` system stack. No second web font.
- Scale (px / line-height / weight):
  - 12 / 16 / 400: meta, Page Range, badges, chart axes.
  - 14 / 20 / 400: table cells, form controls, Source Quotes. Default in tool screens.
  - 16 / 24 / 400: Descriptions, Classification Reasons, dialog text.
  - 20 / 28 / 600: section headings ("Pola", "Konflikty między dokumentami"), in `primary` like gov.pl's section titles.
  - 24 / 32 / 700: page title (h1).
  - 30 / 36 / 700: big F1 numbers on the comparison only.
- Numbers: `font-variant-numeric: tabular-nums` (Tailwind `tabular-nums`) in every table, Confidence, F1, page numbers and amounts.
- Text never all-caps, except the 12 px column headers, which stay sentence case in 600.

## Layout

- Shell (`app-shell`):
  - Left sidebar, 240 px, `sidebar` background. Top: "Odwołania2json" (16/700), under it "Urząd Zamówień Publicznych" (12, muted-foreground), then the 2 px `#d5233f` rule, 64 px wide.
  - Nav in demo order, lucide icon + label: Klasy dokumentów (`FileCog`) `/document-classes`; Sprawy (`FolderOpen`) `/cases`; Raporty F1 (`ChartColumn`) `/f1-reports`. The current item gets a 3 px `primary` left bar, `primary` text and weight 600.
  - Collapses to icons below 1280 px (shadcn `sidebar` collapsible="icon").
- Page header, in every screen: breadcrumb (12 px), h1 (24/700) with a status badge right after it, a meta line (12 px muted). Actions are right-aligned in one row: exactly one primary button, then outline buttons, then a `…` dropdown for the rest. A bottom border separates the header from the content. Padding 24 px top, 16 px bottom.
- Grid: 4 px base. Spacing steps 4, 8, 12, 16, 24, 32. Page gutter 24 px. Regions are separated by a 1 px `border` or a `muted` band, never by cards inside cards.
- Widths:
  - Tables use the full content width up to 1440 px.
  - Forms and Descriptions max 720 px (about 70 characters).
  - Case review: documents column 280 px | main flexible | no third column.
  - Class editor: configuration 640 px | Class Trial panel the rest (min 400 px, sticky top 16 px).
- Breakpoints: ≥ 1280 full layout (demo projector at 1920×1080, browser zoom 125 %). 1024–1279: the Case review documents column becomes a Select above the main area, and the Class Trial panel moves below the configuration. < 1024: everything stacks; supported, not optimized.
- `/` redirects to `/document-classes` (Step 1).

## Components

- shadcn (base-nova, Base UI), import from `@workspace/ui/components/*`:
  - `table`: Cases, Document Classes, Data Classes, Fields, Extracted Values, F1, Misses. Header row in `muted`, 40 px rows, hover `accent`, selected row `accent` + 3 px `primary` left bar.
  - `badge`: Case Status, Document Status, Class Version, Party Role, Value Type, flags. Variants: `outline` (neutral), `secondary`, plus status classes from tokens: warning = `bg-warning-muted text-warning`, success = `bg-success-muted text-success`, destructive.
  - `button`: one `default` (primary) per screen; `outline` for secondary actions; `ghost` for row actions; `destructive` only inside confirmations.
  - `alert`: Classification Reason (neutral, `muted`), Cross-Document Conflict banner (warning), Duplicate Warning (warning), matching-class warning on Suggested Fields (warning), Failed reason (destructive).
  - `alert-dialog`: Approval warnings, delete or archive confirmations.
  - `dialog`: "Uruchom raport F1", "Importuj klasę", "Wydziel dokument" (Page Range).
  - `sheet` (right, 560 px): Misses of a Field; JSON Export of one Document.
  - `tabs`: Case review main area (Pola | Eksport JSON | Historia zatwierdzeń).
  - `select`: Document Class change, Value Type, Class Version. `switch`: Repeatable, Required. `input`, `textarea`, `label` everywhere with visible labels.
  - `tooltip`: why a button is disabled (e.g. Approval refused while a Document is Failed). `sonner`: results of actions (saved, activated, uploaded, downloaded). `skeleton`: loading. `chart` (Recharts): F1 comparison bars only. `scroll-area`: documents column and the JSON preview. `breadcrumb`, `sidebar`, `separator`, `progress` (upload).
- Registry: `@react-bits/CountUp-TS-TW` only, on `/f1-reports/comparison` for the v2 class F1 and the field F1s (see Motion). Nothing else is added.
- Recurring patterns:
  - Evidence cell: `s. 3` (12 px, tabular), then the Source Quote in `muted` with a 2 px `border` left rule, 14 px, in Polish quotation marks „…”, clamped to 2 lines with "Pokaż całość". Then Confidence as `0,42`; when `lowConfidence`, a warning badge "Niska pewność" with `AlertTriangle`.
  - Correction: the corrected value in 600, under it `Odczytano: Anna Nowak` in muted-foreground with strikethrough, and a badge "Skorygowano".
  - Flags on a field row: amber 3 px left bar + `warning-muted` background for `lowConfidence`, `requiredEmpty` or a Field in an open Conflict. The badges say which one.
- States:
  - Loading: skeletons shaped like the content (table: header + 6 rows of 3 bars; Case review: 5 document items + field table). Never a centered spinner for a whole page. Inline actions show `Loader2` in the button and keep its label.
  - Empty: one line saying what is missing + the action that fills it. Examples: "Nie ma jeszcze żadnej sprawy. Dodaj pliki PDF odwołania, aby utworzyć pierwszą." with the upload zone; "Brak raportów F1. Uruchom raport, aby zmierzyć jakość ekstrakcji na zbiorze treningowym." with "Uruchom raport F1".
  - Error: per `.agents/rules/frontend.md`: title "Coś poszło nie tak", the sentence from `toUserMessage(error)` ending with "(błąd N)", button "Spróbuj ponownie" (refetch). 400 `fieldErrors` go next to their fields; `field: null` goes above the form.
  - Disabled with a reason: a tooltip on the disabled button, e.g. "Zatwierdzenie jest niemożliwe, dopóki dokument jest nieudany. Ponów go lub usuń ze sprawy."

## Motion

- Motion (`motion/react`) for state changes, `tw-animate-css` for overlays. Durations 150–250 ms, ease-out. Everything is off under `prefers-reduced-motion` (Motion `useReducedMotion`; CountUp renders the final value).
- What moves:
  - A new Case row in `/cases`: fade + 8 px slide down, 200 ms. A Case Status badge change: cross-fade, 150 ms.
  - A Document moving from W przetwarzaniu to Wyodrębniony or Nieudany: its badge cross-fades, 150 ms.
  - A Correction saved: the row's amber background fades out, 250 ms.
  - A Conflict resolved: its banner row collapses (height + opacity), 200 ms. When none remain, the banner turns success "Brak otwartych konfliktów między dokumentami", 200 ms.
  - Class Trial result (highlight): Page Range blocks and their values appear with a 40 ms stagger, total ≤ 250 ms. On the second run, every value that differs from the previous run gets a `primary` 2 px left bar and the badge "Zmieniono" (static after a 250 ms fade in), with the previous value struck through below.
  - Sheets and dialogs: tw-animate defaults (slide / fade, 200 ms).
  - F1 comparison (highlight): CountUp of the v2 class F1 from the v1 value, 800 ms, once on load; field F1s 600 ms; Recharts bars `animationDuration={400}`.
- Never moves: page loads, navigation, table sorting, text the jury reads, icons, backgrounds. No skeleton shimmer beyond the default pulse. No looping animation.

## Screens

Hooks come from `@/lib/api/generated/<controller>/<controller>`. Bodies are `data.data`. Polling: `refetchInterval: 2000` while any Case or Document is `PROCESSING`, otherwise off.

### `/document-classes`: Klasy dokumentów

- Steps: 1, 7 (start). Feature: `document-class`.
- Goal: see the configuration as data, not code; start a new class.
- Header:
  - h1 "Klasy dokumentów". Meta: "Konfiguracja klasyfikacji i ekstrakcji. Zmiany nie wymagają zmiany kodu."
  - Primary "Nowa klasa dokumentu" -> `/document-classes/new`.
  - Outline "Importuj klasę" (dialog with a JSON file -> `useImportDocumentClass`; on success, toast plus a list of `dataClassDifferences` as "Klasa danych {name} różni się polami: …"). Not shown on stage.
- Region 1, table "Klasy dokumentów": `useListDocumentClasses()`.
  - Columns: Nazwa (link) | Status badge (Wersja robocza = outline; Aktywna = success; Zarchiwizowana = muted, hidden behind the filter "Pokaż zarchiwizowane") | Wersja (`classVersion` as "v3", "—" for Draft) | Opis (1 line, truncated) | Frazy kluczowe (chips, max 2 + "+N") | Pola (count) | Klasy danych (names from `dataClasses[].name`).
  - Sorted: active first, then Drafts, by name.
  - Demo data: Treść odwołania, Pełnomocnictwo, Potwierdzenie przelewu; after Step 7, Odpowiedź na odwołanie v1.
- Region 2, below, heading "Klasy danych": `useListDataClasses()`.
  - Columns: Nazwa (link to `/data-classes/[dataClassId]`) | Pola (names, comma-separated) | Używana w (from `documentClasses[].name`).
  - Demo data: Strona, Płatność.
- Row click opens the class. Keyboard: arrow keys move, Enter opens.

### `/data-classes/[dataClassId]`: Klasa danych: {name}

- Step: 1 (opened, not edited on stage). Feature: `data-class`.
- Goal: edit shared Fields once for every Document Class that uses them.
- Header:
  - h1 = name. Badge Aktywna or Zarchiwizowana. Meta: "Używana w: Treść odwołania, Pełnomocnictwo, …".
  - Primary "Zapisz zmiany" (enabled when dirty) -> `useUpdateDataClass`. Before saving, an alert-dialog: "Zapisanie utworzy nową wersję klas: {names}. Dokumenty już przetworzone zachowają swoją wersję."
  - `…` menu: "Archiwizuj klasę danych" -> `useDeleteDataClass` with confirmation.
- Body, `useGetDataClass(id)`: a Fields table editor, max 960 px.
  - Columns: Nazwa | Opis (textarea, 2 rows) | Typ wartości (select: tekst, data, kwota, NIP) | Powtarzalne (switch) | Wymagane (switch) | ghost "Usuń" (archives the Field).
  - "Dodaj pole" under the table.
  - For Party: a note line "Rola strony: odwołujący, zamawiający, przystępujący, pełnomocnik."
- Note at the top of the form: "Zmian klasy danych nie można sprawdzić w próbie klasy."

### `/cases`: Sprawy

- Steps: 2, 6, 8. Feature: `case-review`.
- Goal: upload one Case and follow it to Do weryfikacji.
- Header: h1 "Sprawy". Primary "Utwórz sprawę" (enabled once ≥ 1 PDF is selected) -> `useUploadCase({ data: { files } })`.
- Region 1, the upload zone: a full-width framed `card`, 120 px high, dashed `input` border.
  - Text: "Przeciągnij pliki PDF jednej sprawy lub wybierz je z dysku" + outline "Wybierz pliki".
  - Selected files are listed as rows: name, size in MB, remove ×. Below: "Jedno wgranie tworzy jedną sprawę. Limit: 20 MB i 100 stron na plik."
  - A rejected file shows its reason in `destructive` in its row.
  - On success: toast "Utworzono sprawę", the file list clears, and the new row appears in the table. If the created Case has `duplicateWarnings` (read on its detail), the toast shows "Plik {fileName} jest identyczny z plikiem w sprawie {caseLabel}." with the link "Otwórz sprawę".
- Region 2, table: `useListCases()`.
  - Columns: Etykieta sprawy (link, 600) | Status badge (W przetwarzaniu = outline + `Loader2` spinning; Do weryfikacji = warning; Zatwierdzona = success) | Data wgrania ("12.03.2026, 14:05").
  - Newest first. Polls while any row is `PROCESSING`.
  - Demo data: "Budex Sp. z o.o. vs {zamawiający} – {procurement name}, {date}", the KIO wyrok Case, the PDF B Case.
- Row click -> `/cases/[caseId]`.

### `/cases/[caseId]`: {Case Label}

- Steps: 2–6, 8; Steps 3–5 get the most care. Feature: `case-review`.
- Goal: trust or fix every value, see Conflicts between Documents, approve, download.
- Data: `useGetCase(id)` (polls while Processing); `useListJsonExports(id)` on the Eksport JSON tab.
- Selected Document is in the URL as `?documentId=`. The default is the first Document with flags, else the first Document.
- Header:
  - Breadcrumb Sprawy / {Case Label}. h1 = `caseLabel`, then the Case Status badge.
  - Meta: "Wgrano 12.03.2026, 14:05 · 3 pliki źródłowe · 3 dokumenty".
  - Primary depends on status:
    - Do weryfikacji: "Zatwierdź sprawę" -> `useApproveCase`. If `approvalWarnings` is non-empty, an alert-dialog lists them first: "Dokument {name} ma nieznaną klasę."; "Puste pole wymagane: {fieldName} ({document})."; "Otwarty konflikt między dokumentami: {field}." Buttons "Wróć do weryfikacji" / "Zatwierdź mimo ostrzeżeń" (`warningsConfirmed: true`).
    - Approval is disabled with a tooltip while any Document is Failed.
    - Zatwierdzona: "Pobierz eksporty JSON ({n})". It downloads each `jsonExports[].content` as `fileName` and shows a toast "Pobrano {n} plików JSON".
  - `…` menu: "Ponowna ekstrakcja sprawy" (`useReExtractCase`), "Otwórz ponownie" (`useReopenCase`, only when Zatwierdzona).
  - Every edit control is disabled unless the status is Do weryfikacji. The tooltip says "Sprawa jest zatwierdzona. Otwórz ją ponownie, aby wprowadzić zmiany." or "Trwa przetwarzanie."
- Region A, under the header, full width: the Conflict banner, shown only when `crossDocumentConflicts` has items.
  - Open conflicts: warning alert "Konflikty między dokumentami ({n})". One row each: `Strona · odwołujący · nazwa` — Treść odwołania „Budex Sp. z o.o.” ↔ Pełnomocnictwo „Budrex Sp. z o.o.”. Row actions: ghost "Pokaż pole" (selects the Document and scrolls to the row) and ghost "To nie konflikt" (`useDismissCrossDocumentConflict`).
  - Dismissed ones go into a collapsed "Odrzucone ({n})".
  - When no Conflict is open: success banner "Brak otwartych konfliktów między dokumentami".
  - The `Duplicate Warning`, if any, is a warning alert above it, naming the other Case with a link.
- Region B, left column 280 px: Documents grouped by Source File (`sourceFiles[].fileName`, 12 px muted heading).
  - Each item has two lines. Line 1: Document Class name, or "Nieznany" (muted, italic), plus "v1". Line 2: "s. 1–8 · Wyodrębniony", or the Status badge if Processing or Failed.
  - Right side: counts of flags (amber dot + number of low Confidence / empty Required / Conflict fields).
  - Selected = accent + primary bar.
  - Below the list: outline "Wydziel dokument". It opens a dialog: Source File select, "Od strony", "Do strony", Document Class select, then `useCreateDocument`. A page already in another Document is refused with the backend's message.
- Region C, main, Document detail:
  - Title row: class name (20/600) + Class Version badge + "s. 1–3".
  - Actions: Select "Zmień klasę" (Document Classes + "Nieznany"; `useChangeDocumentClass`, toast "Dokument zostanie ponownie przetworzony"), outline "Ponowna ekstrakcja" (`useReExtractDocument`), `…` "Usuń ze sprawy" (`useRemoveDocument`, confirmation).
  - "Uzasadnienie klasyfikacji": `classificationReason` in a `muted` block, 16 px, max 720 px.
  - Tabs: Pola | Eksport JSON | Historia zatwierdzeń.
  - Pola, table of `fieldValues`, grouped by `dataClassName` + `partyRole` + `itemIndex` with group rows like "Strona · odwołujący · 1". Fields without a Data Class are grouped under "Pola klasy".
    - Columns: Pole (name + "wymagane" 12 px if `required`) | Wartość (`correction ?? extractedValue`, the Correction pattern, "—" when empty) | Dowód (`evidence.sourcePage`, `sourceQuote`) | Pewność (`evidence.confidence` "0,42") | ghost "Popraw".
    - "Popraw" turns the value cell into an input (date as `RRRR-MM-DD`). Enter -> `useCorrectFieldValue({ value })`, Esc cancels. A 400 shows its message under the input.
    - Flags per the Components patterns.
  - Unknown Document: no field table. Instead, the line "Dokument nie pasuje do żadnej klasy dokumentu. Nie ma wartości do wyodrębnienia." with the Classification Reason above it and the Select "Zmień klasę" as the action.
  - Failed Document: destructive alert "Przetwarzanie nie powiodło się" + `failureReason` + primary "Ponów" (`useRetryDocument`) + outline "Usuń ze sprawy".
  - Processing Document: a skeleton of the field table + "Trwa klasyfikacja i ekstrakcja…".
  - Eksport JSON: the Document's `content` pretty-printed in mono 13 px, in a scroll-area, with outline "Pobierz {fileName}". The note above: "Eksport zawiera tylko pola oczekiwanego modelu JSON, z uwzględnieniem korekt." Failed: "Dokument nieudany nie ma eksportu JSON."
  - Historia zatwierdzeń: list of `approvals[].approvedAt` ("Zatwierdzono 12.03.2026, 14:32"), or "Sprawa nie była jeszcze zatwierdzana."
- Demo data:
  - Pełnomocnictwo: `pełnomocnik` „Anna Nowak”, Pewność 0,42, Niska pewność.
  - Conflicts Budex/Budrex and Anna Nowacka/Anna Nowak.
  - After Corrections both rows read „Anna Nowacka” / „Budex Sp. z o.o.” with "Odczytano: …", and the banner turns success.
  - Approval without warnings; the JSON Exports hold the corrected values.
  - Step 6: the wyrok Document is "Nieznany" with its reason.
  - Step 8: PDF B is "Odpowiedź na odwołanie v1", its reason names „Odpowiedź na odwołanie”, and the Eksport JSON tab is filled.

### `/document-classes/new`: Nowa klasa dokumentu

- Step: 7 (first half, highlight). Feature: `document-class`.
- Goal: get a working configuration from one example PDF and keep only what the Analyst accepts.
- Header: breadcrumb Klasy dokumentów / Nowa. h1 "Nowa klasa dokumentu". Primary "Zapisz wersję roboczą" (enabled when there is a name, a Description and ≥ 1 accepted Field or Data Class) -> `useCreateDocumentClass` -> redirect to `/document-classes/[id]`. The example PDF stays selected as the Class Trial sample there (kept in feature state).
- Section 1, "Przykładowy dokument": file input (1 PDF) + outline "Zaproponuj konfigurację" -> `useSuggestDocumentClass({ data: { file } })`.
  - While it runs: a skeleton of the three sections below + "Analiza przykładu…". After 20 s the hint "Trwa dłużej niż zwykle." appears.
- If `matchingDocumentClass` is set: warning alert "Ten dokument pasuje do aktywnej klasy {name}." + its `classificationReason` + "Proponowane pola są gotowe poniżej. Zdecyduj, czy tworzyć nową klasę."
- Section 2, "Nazwa i opis":
  - Input "Nazwa klasy" (placeholder empty; demo: "Odpowiedź na odwołanie").
  - "Proponowany opis": the suggested text in a textarea, with buttons "Akceptuj" / "Odrzuć". Editing implies accept. Demo: „Pismo zamawiającego odpowiadające na odwołanie, zwykle tytuł Odpowiedź na odwołanie”.
- Section 3, "Proponowane frazy kluczowe": chips with ✓ accept / × reject, + "Dodaj frazę". Demo: „Odpowiedź na odwołanie”.
- Section 4, "Proponowane pola": table.
  - Columns: Decyzja (segmented toggle-group Akceptuj | Odrzuć, unset by default) | Nazwa | Opis | Typ wartości | Powtarzalne | Wymagane. Every cell is editable once accepted. Rejected rows are muted with strikethrough.
  - `suggestedDataClasses` appear as rows with the badge "Klasa danych" (e.g. Strona, powtarzalne).
  - Demo data: sygnatura (tekst); Strona (Klasa danych, powtarzalne); żądania (tekst, powtarzalne); data złożenia odpowiedzi (data, wymagane, opis „data prezentaty KIO”).
  - Footer count: "Zaakceptowano 4 z 4".

### `/document-classes/[documentClassId]`: {name}

- Step: 7 (second half, wow moment). Also the editor of base classes. Feature: `document-class`.
- Goal: change the configuration, see the effect on a real PDF at once, then activate with no code and no restart.
- Data: `useGetDocumentClass(id)`, `useListDataClasses()`.
- Header:
  - h1 = name. Badge "Wersja robocza", or "Aktywna · v{classVersion}", or "Zarchiwizowana". Meta for a Draft: "Wersja robocza nie jest używana do klasyfikacji spraw."
  - Primary for a Draft: "Aktywuj klasę" -> `useActivateDocumentClass`. Unsaved edits are saved first with `useUpdateDocumentClass`. Toast "Klasa {name} jest aktywna jako v1", and the badge changes.
  - Primary for an active class: "Zapisz jako v{n+1}" (only when dirty) -> `useUpdateDocumentClass`. Toast "Zapisano v{n+1}. Przetworzone dokumenty zachowują poprzednią wersję."
  - Outline "Zapisz wersję roboczą" (Draft, dirty).
  - `…` menu: "Eksportuj klasę" (`useExportDocumentClass`, downloads `{name}.json`), "Usuń wersję roboczą" (Draft) or "Archiwizuj klasę" (active), each with confirmation.
  - A 409 name conflict shows its message above the form.
- Left column 640 px, configuration form:
  - "Nazwa".
  - "Opis" (textarea 4 rows, helper: "Główna podstawa klasyfikacji.").
  - "Frazy kluczowe" (chips + input, helper: "Wskazówka do klasyfikacji; opis ma pierwszeństwo.").
  - "Pola": the same editor as the Data Class Fields. The Field description is a textarea: the demo edits it.
  - "Klasy danych": rows with name + Powtarzalne/Wymagane switches + a link "Edytuj klasę danych" to `/data-classes/[id]`, and the note "Klas danych nie zmienia się w próbie klasy."
  - An unsaved-change indicator in the header meta: "Niezapisane zmiany".
- Right column, Class Trial panel ("Próba klasy"), framed `card`, sticky:
  - File input "Plik próbny PDF" (prefilled with the example PDF after create) and secondary "Uruchom próbę" -> `useTrialDocumentClass({ id, data: { file, configuration } })`, sent with the current unsaved form.
  - Helper: "Próba nie tworzy sprawy, dokumentu ani wersji klasy."
  - Result, one block per `pageRanges[]`:
    - Header "s. {firstPage}–{lastPage}" + badge: success "Wygrywa próbowana klasa" if `trialledClassWon`, else warning "Wygrywa: {documentClassName ?? 'Nieznany'}".
    - The Classification Reason in a `muted` block.
    - The `extractedValues` list: field name, value (or "—" amber "Pusto" for empty Required), evidence (s. N, quote, Pewność).
    - A note when another class wins: "Ekstrakcja użyła próbowanej konfiguracji."
  - Second and later runs: values compared with the previous run of the same file (pure function `diffTrialResults`). Changed values get the "Zmieniono" marker with the previous value struck through. The header shows "Zmieniono {n} wartości względem poprzedniej próby".
  - Running: skeleton blocks + "Trwa próba…". Failure: the standard error block inside the panel.
- Demo data:
  - Trial 1: „data złożenia odpowiedzi” empty, flagged.
  - Description changed to „data w nagłówku obok miejscowości”.
  - Trial 2: `2026-03-12` with „Wrocław, dnia 12 marca 2026 r.” and the "Zmieniono" marker.
  - Then "Aktywuj klasę" -> "Aktywna · v1".

### `/f1-reports`: Raporty F1

- Step: 9. Feature: `f1-report`.
- Goal: open the prepared runs; run a new one when needed.
- Header:
  - h1 "Raporty F1". Meta: "Porównanie eksportów JSON z oczekiwanym modelem JSON na zbiorze treningowym. Korekty nie są uwzględniane."
  - Primary "Porównaj zaznaczone" (enabled when exactly two rows of the same `chosenDocumentClassName` are checked) -> `/f1-reports/comparison?firstF1ReportId=…&secondF1ReportId=…&documentClassId=…`. The older run goes first.
  - Outline "Uruchom raport F1" opens a dialog with "Klasa dokumentu" (optional, "Wszystkie aktywne wersje") and "Wersja klasy". It calls `useRunF1Report`, then toast + new row.
- Table, `useListF1Reports()`. Columns: checkbox | Data uruchomienia ("12.03.2026, 10:15") | Zakres ("Pełnomocnictwo v2" or "Aktywne wersje wszystkich klas"). Row click -> detail.
- Demo data: the plain run; Pełnomocnictwo v1; Pełnomocnictwo v2.

### `/f1-reports/[f1ReportId]`: Raport F1 z {date}

- Step: 9. Feature: `f1-report`.
- Goal: see where extraction is good and where it misses, per class and per Field.
- Data: `useGetF1Report(id)`; Misses `useListMisses(id, { documentClassId, fieldName })` in a sheet.
- Header: h1 "Raport F1 z 12.03.2026, 10:15". Meta: chosen class and version or "aktywne wersje".
- Body: one table grouped by `documentClasses[]`.
  - Class row (600): name + "v{classVersion}" + F1 "0,87" + a 120 px meter bar (primary fill on `muted`).
  - Field rows indented: name (with `dataClassName` prefix, e.g. "Strona · nazwa") + F1 + meter + ghost "Rozbieżności".
  - `noExpectedData` class: F1 "—" and the muted note "Zbiór treningowy nie zawiera oczekiwanego JSON dla tej klasy; F1 nie jest liczone."
- Misses sheet, title "Rozbieżności: {fieldName} ({documentClassName})".
  - Table columns: Dokument zbioru treningowego | Rodzaj (Błędna wartość / Brak wartości / Nadmiarowa wartość) | Nasza wartość | Oczekiwana wartość | Cytat źródłowy | Znacznik (badge "błędna klasyfikacja" / "nieudany").
  - Empty: "Brak rozbieżności dla tego pola."
- Demo data: Odpowiedź na odwołanie with "—" and the note; pełnomocnik Misses with „Budex Sp. z o.o.” vs expected „Jan Kowal”.

### `/f1-reports/comparison`: Porównanie wersji: {Document Class}

- Step: 9 (the closing number). Feature: `f1-report`.
- Goal: prove that a Description change measurably improved a Field.
- Data: `useCompareF1Reports({ firstF1ReportId, secondF1ReportId, documentClassId })`.
- Header: breadcrumb Raporty F1 / Porównanie. h1 "Porównanie wersji: Pełnomocnictwo". Meta: "v1 z {date} i v2 z {date}". No primary action (read-only).
- Region 1, two numbers side by side with a 1 px rule between them:
  - "v{first.classVersion}" F1 (30/700, muted-foreground, static).
  - "v{second.classVersion}" F1 (30/700, foreground, CountUp from the first value).
  - Delta badge "+0,22" success or "−0,05" destructive.
- Region 2, table of `fields[]`:
  - Columns: Pole | v1 | v2 | Zmiana (signed, success/destructive, "—" when either is null). Sorted by largest absolute change.
  - Row action "Rozbieżności v1" / "Rozbieżności v2" opens the same Misses sheet as the report detail, for that report.
- Region 3: Recharts horizontal grouped bars per Field, v1 `chart-2`, v2 `chart-1`, x axis 0–1 with Polish decimals, legend "v1" / "v2". Height 40 px per Field.
- Demo data: pełnomocnik 0,71 -> 0,93 (example; real prepared numbers on stage). The v1 Misses show „Budex Sp. z o.o.” vs „Jan Kowal”; the v2 Misses no longer contain it.

## Copy

- Tone: official, short, impersonal Polish like gov.pl. Full sentences end with a period. Labels and buttons have no period. No exclamation marks, no "Witaj".
- Polish UI words for glossary terms (identifiers stay English):
  - Analyst = Analityk; Case = sprawa; Case Label = etykieta sprawy; Case Status = status (W przetwarzaniu / Do weryfikacji / Zatwierdzona).
  - Approval = zatwierdzenie; Reopen = Otwórz ponownie.
  - Source File = plik źródłowy; Document = dokument; Page Range = zakres stron ("s. 1–8"); Document Status = W przetwarzaniu / Wyodrębniony / Nieudany.
  - Unknown = Nieznany; Retry = Ponów.
  - Document Class = klasa dokumentu; Draft = wersja robocza; Class Version = wersja klasy ("v2"); Archived = zarchiwizowana.
  - Data Class = klasa danych; Party = Strona; Party Role = rola strony (odwołujący, zamawiający, przystępujący, pełnomocnik); Payment = Płatność.
  - Field = pole; Value Type = typ wartości (tekst, data, kwota, NIP); Repeatable = powtarzalne; Required = wymagane.
  - Description = opis; Key Phrase = fraza kluczowa.
  - Class Trial = próba klasy; Suggested Field = proponowane pole.
  - Classification = klasyfikacja; Classification Reason = uzasadnienie klasyfikacji.
  - Extraction = ekstrakcja; Re-extraction = ponowna ekstrakcja; Extracted Value = wartość odczytana ("Odczytano: …").
  - Evidence = dowód; Source Quote = cytat źródłowy; Confidence = pewność.
  - Correction = korekta ("Skorygowano").
  - Cross-Document Conflict = konflikt między dokumentami; Duplicate Warning = ostrzeżenie o duplikacie.
  - JSON Export = eksport JSON; Expected JSON Model = oczekiwany model JSON; Class Export = eksport klasy.
  - Training Set = zbiór treningowy; Test Set = zbiór testowy.
  - F1 Report = raport F1; Miss = rozbieżność (Błędna wartość / Brak wartości / Nadmiarowa wartość; znaczniki "błędna klasyfikacja", "nieudany").
- Open question for the team: the glossary's Avoid lists name Polish words (klasa dokumentu, pole, zatwierdzenie, ekstrakcja, nieznany, płatność, zbiór treningowy, zbiór testowy), but they are the plain Polish UI labels above. Recommended default: keep this table and add "UI:" lines to `glossary.md`.
- Actions say what they do:
  - Cases: "Utwórz sprawę", "Zatwierdź sprawę", "Zatwierdź mimo ostrzeżeń", "Pobierz eksporty JSON", "Otwórz ponownie".
  - Documents and values: "Popraw", "Zapisz korektę", "To nie konflikt", "Zmień klasę", "Ponowna ekstrakcja", "Ponów", "Usuń ze sprawy", "Wydziel dokument".
  - Classes: "Zaproponuj konfigurację", "Akceptuj", "Odrzuć", "Zapisz wersję roboczą", "Uruchom próbę", "Aktywuj klasę", "Zapisz jako v{n}", "Eksportuj klasę", "Importuj klasę".
  - F1: "Uruchom raport F1", "Porównaj zaznaczone", "Rozbieżności".
  - Cancel is always "Anuluj".
- Formats (`pl-PL`):
  - Dates in the UI "12.03.2026"; date-times "12.03.2026, 14:05". Inputs and JSON use `RRRR-MM-DD`.
  - Confidence and F1 with 2 decimals and a comma: "0,42", "0,93".
  - Amounts "15 000,00 zł" (narrow no-break space for thousands).
  - NIP as 10 digits without separators.
  - Pages "s. 3", "s. 1–8".
  - File sizes "4,2 MB". Counts with the noun declined ("1 dokument", "3 dokumenty", "5 dokumentów").
- Errors: only `toUserMessage(error)` under the title "Coś poszło nie tak", ending with "(błąd N)", and the button "Spróbuj ponownie". Field errors show the backend message as-is.
- Translate the English `sr-only` strings in vendored components ("Close" -> "Zamknij").
