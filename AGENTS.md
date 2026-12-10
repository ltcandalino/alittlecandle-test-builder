# AGENTS.md: working notes for AI agents (Claude Code, Cowork, others)

Read this first. It records how the project is built, what's done, what's next, and the rules for
changing it, so a new session can pick up without re-discovering everything.
**Keep it current:** update "Status" and "Backlog" here, and add an entry at the end of `WORKLOG.md`, at the end of every working session.

## The user

Leigh Candalino, high school math teacher (Geometry, Algebra 1, Algebra 2, Pre-Calculus).
Not a developer: explain changes in plain language, name the buttons she'll click, and keep
technical detail out of her way. Prints paper tests. Previously used ExamView/ExamGen.

## Rules for every change

1. Edit `src/`, then `python3 build.py`. Commit the rebuilt `ALittleCandleTestBuilder.html` and
   `docker/index.html` with the source change.
2. Run `npm test` (full suite, see Testing). Add or update tests for what you changed. Look at the
   PDFs in `tests/out/` when layout changed. Run `npm run test:docker` when `docker/` changed, and
   `npm run test:db` when `docker/server.js` or `docker/db.js` changed (CI runs both databases too).
3. Add a line under **[Unreleased]** in `CHANGELOG.md` (Added / Changed / Fixed / Removed).
4. Significant change → update `README.md`, the matching page(s) in `wiki/`, and `docker/README.md`
   if the server or setup changed. Never edit the GitHub wiki directly (the workflow overwrites it).
5. Update this file's Status / Backlog, and add a dated entry at the end of `WORKLOG.md` (the work log; not loaded every session).
6. Commit with a clear message. On her Mac (Claude Code) `git push` and `gh` work (signed in as
   ltcandalino); the cloud sandbox has no GitHub access, so there the user pushes herself.
7. **Keep everything on the newest versions (security).** The image must scan clean: CI runs Trivy (fails on
   fixable HIGH/CRITICAL, SARIF to the Security tab) and rebuilds weekly; locally `docker scout cves <image>`.
   The Dockerfile is two-stage so npm/yarn/corepack aren't in the final image, and runs `apk upgrade`.
   `:latest` = newest release only (tags; the weekly cron checks out the newest `v*` tag and republishes it); master
   pushes publish `:edge`. Her local site uses `:latest`, so unreleased work doesn't reach it (or her public site) until a release.
   Also watch CI after every push (`gh run list`): a red run went unnoticed for hours on 2026-11-13. Node = current LTS (Docker `FROM`, CI
   `node-version`, README). GitHub Actions = newest major. Dependabot opens weekly PRs for Actions,
   Docker and npm; review and merge them after CI passes. pdf.js isn't covered: at the start of a
   session compare `npm view pdfjs-dist version` with `vendor/pdfjs/VERSION.txt` and copy
   `legacy/build/pdf.min.mjs` + `pdf.worker.min.mjs` from `npm pack pdfjs-dist@<v>` when newer.
   Same for `vendor/fonts/` (`npm view @fontsource/atkinson-hyperlegible-next version`, `@fontsource/opendyslexic`).
   Run `npm outdated` / `npm audit` too.
8. Saved user data must keep loading: when settings or question fields change, migrate old data
   (`migrateSettings`, `normalize` in `src/app.js`) instead of breaking it.
9. Releases follow semantic versioning (MAJOR breaks saved data/backups/server setup, MINOR adds
   features, PATCH fixes). Use `python3 scripts/release.py major|minor|patch`; every release needs
   notes under [Unreleased] first. The tag drives the Docker image tags and the GitHub Release.
10. **The Docker image never contains user data** (questions, banks, accounts, pictures): only `server.js`, `db.js`,
   `index.html`, drivers. `docker/.dockerignore` is an allow-list and CI checks `/app` and `/data` in every build.
   Never bake sample banks or her private fixtures into images or the app HTML.
11. Keep README, `wiki/`, `docker/README.md` and this file current with every significant change (her request 2026-11-14).
   Issue forms live in `.github/ISSUE_TEMPLATE/` (bug, import problem, feature, question); keep their options in step
   with the app's tabs.

## Her standing rules for bank pictures (all chats follow these; other files point here)

**Picture storage (agreed 2026-11-29, from the Combine Banks and Image rules chats).** Her words: "Let's do the SVG with real text for
now. Century Schoolbook on computers without it should be Georgia. I want to have the ability to change to LaTex in the future. So, the
rule for now should be to have both stored but one used." and "I want the PNG files removed once I have confirmed that the text version
is correct."
1. Each picture is drawn in LaTeX; the `.tex` file is the master copy. It is made into an SVG that holds the drawing once, with labels as
   real text (not three copies with letter outlines, as before).
2. Fonts: labels follow each person's **Picture labels** setting (Arial, Century Schoolbook or Times). Where Century Schoolbook isn't on
   the computer, Georgia is used. π, μ and σ always stay in Times.
3. Both stored, one used: each SVG carries its LaTeX code and the `scripts/pictures.sty` version inside it. The app shows, prints and
   downloads the SVG; the LaTeX waits for later use (a LaTeX download from each picture's own TikZ code is a later step, not built now).
4. In a bank file, each SVG is stored as plain text, not base64.
5. Size check: each SVG is measured against the PNG it replaces; any SVG that is larger is flagged for her.
6. PNG removal: only after she confirms a picture's text version is correct, its PNG is copied to `Backups/` and removed from the bank
   folder, and the bank file is rebuilt without it. Nothing is removed for a picture she hasn't confirmed.
7. Pictures already done (AP, GEO2024-2026, Algebra I NG, Algebra II NG and the later SVG banks) are remade this way and shown to her
   again before any PNG is removed.
Open before any bank or app change: how each person's label font reaches an SVG shown as `<img>` (fallbacks for Arial and Times too);
labels must not overlap in any of the three fonts or Georgia; the hidden LaTeX must stay inert and survive `sanitize`, server picture
storage, sync, saved tests, Copy to mine and bank files; plain-text SVG must work in `bank-file.cjs`, `importBankData` and sync
(`hostImages`). First step: about 5 sample pictures in all three fonts plus Georgia with old and new file sizes, for her review.
How pictures are drawn (style, labels, dots, grids) stays in `IMAGE-RULES.md`; how banks are converted stays in
`~/Documents/TestBuilderResource/CONVERSION-RULES.md`.

## Repo map

| Path | What |
|---|---|
| `src/app.js` | The whole UI and logic (~150 KB, vanilla JS, no framework, no build step besides concatenation). |
| `src/bnk.js` | ExamView `.bnk` parser → `BNK.parse(buf, name)` → `{title, questions, warnings, found}`. The app no longer imports .bnk (her rule 2026-12-06); kept in the build for `scripts/bank-folder.cjs` and the reader tests. |
| `src/pdfimp.js` | PDF import helpers on pdf.js: `PDFIMP.open/cropAll/clip/thumb/imgHtml`. |
| `src/docx.js` | Word import: `DOCX.parse(buf, name)` → `{questions, header}`. |
| `src/export.js` | Downloads. `makeExporter(api)` (app.js passes the functions it needs) → `EXP.sections(kind)`, `EXP.docx(kind)`, `EXP.latex(kind)` (zip: .tex + images/), `EXP.zip` (CompressionStream deflate-raw + CRC32), `EXP.download`. Writers walk the paper HTML by class (`cl-*`, `pt-*`, `rv-*`, `ls-*`); `inlines()` turns text + m-ov/m-acc/m-frac/m-sqrt into runs → OMML. |
| `src/sync.js` | `CLOUD` module: login + sync against a Supabase-style REST API (Supabase or our Docker server). |
| `src/icon.svg` | Favicon (candle): `build.py` adds it as `<link rel=icon>` (data URL). |
| `src/logo.png` | Her logo (112 px copy of her 701 px original), embedded by `build.py` as `BRAND_LOGO` for the header mark. |
| `src/icons.js` | `LESSON_ICONS` {compass, ruler, trace}: base64 PNGs from the user's Lesson template. |
| `src/style.css` | App styles + print styles. |
| `vendor/pdfjs/` | pdf.js 6.5.438 legacy build (inlined as `text/plain` scripts). |
| `vendor/fonts/` | Atkinson Hyperlegible Next + OpenDyslexic woff2 (latin, 400/700, normal/italic, fontsource 5.3.0); `build.py` embeds them as `@font-face` data URLs (~830 KB). |
| `build.py` | Concatenates everything into `ALittleCandleTestBuilder.html` (no config) and `docker/index.html` (loads `config.js`). |
| `docker/server.js` | Node server (26 LTS in the image), scrypt. Serves the app + a Supabase-subset API. |
| `docker/db.js` | Database layer: SQLite (`node:sqlite`, default) / PostgreSQL (`pg`) / MySQL-MariaDB (`mysql2`) via `DATABASE_URL`; `?` placeholders, `get/all/run/tx`, dialect upserts, one-time copy from SQLite. Drivers in `docker/package.json`, loaded lazily. |
| `docker/` | Dockerfile, compose (app + Caddy for HTTPS), Caddyfile, README (setup guide for the user). |
| `supabase/` | Alternative hosting: GitHub Pages + Supabase (`setup.sql`, `config.example.js`). Not in active use. |
| `PLAN.md` | Approved feature plan: accommodations, display settings, saved tests. |
| `PRODUCT.md` | Product record for design work (users, goals, principles), written with her via `/impeccable init`. |
| `DESIGN.md` | App screen design system ("The Teacher's Desk": tokens, Candle Purple, rules), from `/impeccable document`; sidecar `.impeccable/design.json`. Printout styles follow her Word templates instead. |
| `EXAM-FORMAT.md` | Her rules for how tests and quizzes are laid out (measured from her Unit 4 exam + her answers 2026-11-24), and where the app differs. |
| `IMAGE-RULES.md` | Draft rules for drawing every bank picture in LaTeX → SVG: survey, measured Regents style, patterns, what the app needs first. `scripts/pictures.sty` + `scripts/picture-svg.sh` (dvilualatex → dvisvgm, once per label font) + `scripts/picture-merge.py` (three fonts → one SVG); trial in `~/Documents/TestBuilderResource/Picture trial/` (exam content, not in the repo). |
| `wiki/` | User guide, published by `.github/workflows/wiki.yml`. |
| `.github/workflows/docker.yml` | Build, smoke-test and push image to `ghcr.io/<owner>/<repo>`. |
| `tests/*.test.cjs` | Test suite (node:test + Playwright), helpers in `tests/helpers.cjs`, sample files in `tests/fixtures/`. |
| `scripts/` | `merge-banks.cjs` (several bank files → one bank file with a new bank name, ids kept, fields merged by label), `release.py`, `release-notes.py`, `docker-test.sh`, `bank-file.cjs` (bank folder → app bank file .json: LaTeX back into m-* spans, tables, pictures as data URLs), `bank-folder.cjs` (ExamView bank → bank folder: Markdown + LaTeX, pictures cut from Regents PDFs found by their cover page, review.html; run `python3 build.py` first). Her files: `~/Documents/TestBuilderResource/` (`ExamView banks/`, `Bank folders/`, `Bank files/`, `Regents exams/Algebra 1|Algebra 2|Geometry/` with exams, scoring keys `-sk`, rating guides `-rg`, `Curriculum/`); the scripts default to it. **Rules for converting** .bnk/PDF → bank files: `~/Documents/TestBuilderResource/CONVERSION-RULES.md` (private, kept current by the Convert to JSON chat). |
| `VERSION` | Semantic version; `build.py` injects it (`APP_VERSION`, `<meta name="version">`); server reads it from index.html. |
| `.github/workflows/` | `docker.yml` = CI (tests → image to GHCR), `release.yml` (GitHub Release from CHANGELOG), `wiki.yml`. |

## Architecture notes

### App (`src/app.js`)
- Global `state` {questions, selected, settings, courses, course, courseTests, …} saved to IndexedDB
  (db `test-builder`, key `state` or `state:<uid>` when signed in); UI prefs in localStorage `tb-ui`.
  `persist()` is debounced 1.2 s and flushed on unload.
- Tabs: Question bank (`renderBank`), Build & print (`renderBuild`, `drawSel`, `drawPreview`),
  Import & backup (`renderIO`).
- Courses: each course has its own questions and its own `settings` (stored in `state.courseTests`,
  swapped by `switchCourse`).
- Places per course: `q.places {course:{unit,section[,topic,subtopic]}}`; `pl(q,c)` returns all four (`PL_F`); a place with no topic/subtopic keys
  (`plTopic`) uses the question's own. `uniq`, `matches`, cards, `topicRows`, `getF`/`setF`, the editor (`ed._pt`) and `bank-file.cjs` (`topic in <course>:`) follow it (2026-12-06).
- Units: `q.unit` may list several units ("10, 11"); `unitsOf(q)` splits it; `uniq('unit')`, `matches` (Unit filter) and Browse banks use each unit. Section stays one value (her book section, e.g. 11.2).
- Question fields: courses[] (shared banks: one copy in several courses; `course` mirrors courses[0] for
  older copies; use `coursesOf`/`inCourse`/`setCourses`/`dropCourse`, never compare `q.course`), bank, source, unit, section, part, topic, subtopic, standard, cluster,
  ref (MMYYQQ → month/year/qnum 1–50 via `parseRef`/`fillMeta`; month ∈ 01/06/08), nyStd (old 2005 NY codes, split out of
  `standard` by `splitNY`; ExamView import does it automatically), extra {fieldId: value} (her own fields, defined in
  `state.fields` [{id,label}], synced in app_state; `extra` is left off entirely when empty so sync signatures don't
  change), notes, points, type
  (`mc` `bm` `tf` `sa` `es`), html, choices[], answer, inImage, lockChoices, space, lines, answerArea.
  Question HTML is sanitized (`sanitize`) on import/edit.
- Bank tools (section "her own fields, bulk changes, clean-up, bank files" in app.js): `getF`/`setF` ('x:<id>' for her
  fields), `bulkBox` (**Change these…**, replaced "Set unit / section", button id still `#setUnit`), `openCleanup`
  (**Check & clean up**, `NEEDS`/`needs`, `unitGuesses`), `ui.need` + `data-xff` selects in More filters, `fLabels()`
  for chips. Bank files: `{app,kind:'bank',version:1,bank,courses,fields,questions}`, `bankFileData`/`importBankData`
  (same id → update, fields matched by label, html sanitized), `saveBankFiles` (showDirectoryPicker, else downloads). A file's `replaces` [bank names]
  (the ExamView banks it was made from, or its own older names; "X (2)" counts as X): `replaceCopies` removes her questions in those banks (and in the file's own bank) that
  the file has (same ref + ≥60% shared words, no ref ≥80%, `overlap`), swaps their ids in `selected`/`settings`/`savedTests`, moves notes/extra;
  unmatched ones are reported (`unmatched`). Only listed banks: the same question in two bank files (Korpi AB/BC, Passwater) is on purpose.
- `window.__tb` exposes state/normalize/render/printJobs and `fn` (most internal functions) for tests.
- Review in Word (her choices 2026-11-29): `section()` `rv` = review paper (not key): single spacing (`lines` 1), `.cl-name` + `.rv-title`
  moved into the first-page header after the course line (test bar sz 12, ind -180), later pages keep course + italic right label; `rvTable`
  replaces the one big `table.rv`: headings are bold centered paragraphs (no `tblHeader`), each run of questions a `bare` table [576|730, rest]
  with `numPr` numbers, `text()` for the question (parts inline), the `.rv-ref` paragraph after the first paragraph, `examChoices` (abstractNum 1
  is always lowerLetter for reviews, `this.rv`), two empty paragraphs after multiple choice.
- By topic (was the Topics place 2026-11-28; moved into Pick as sub 'topics' 2026-12-01, `OLD_PLACE.topics`; `renderTopics`; How many? boxes `tpN`/`tpDraw`/`tnCell`/`drawTpAdd`, rows carry `ids`): `topicRows(course)` groups that course's questions by unit (each of
  `unitsOf`), section, topic, subtopic with NG questions (`isNG`: bank name has `_NG_`), all questions, NG points only (her rule), and how many are in `state.selected`; `topicsCard`/`wireTopics`
  (`ui.refCrs`; a subtopic sets the Pick filters and `ui.crs`, then `go('pick','search')`).
- **Documents (Plan 6, 2026-12-02):** rail place `start` (first, no step number; Alt+1–3 = numbered steps) drawn by `renderStart`: card
  New document (`nd` {name,course,type,from}, `#ndName/#ndCrs/#ndFrom/[data-ndtype]/#ndGo` → `newDoc`) and Your documents (`table.docs`,
  `ui.dlCrs`/`ui.dlQ`, `data-dopen/dren/ddup/ddel`). `newDoc` copies settings from the newest saved doc of that course+type minus `PER_DOC`
  (or the source doc), new seed, `saveTest({asNew})`. `autoSave()` (in `persist`) writes settings/selected/course into `curDoc()`; frozen
  question copies refresh only while never printed; with no doc and questions picked it creates one. `dropEmpty` removes an empty doc on
  New/Open. `openSaved` freezes only printed docs. Document line `#docline` (`drawDocLine`, inserted by `showPlace` on pick/setup/print):
  Change panel (`ui.dlEdit`: `#dlName`, `docCrsHtml`, `[data-doctype]`), `#dlNew`, the as-printed note (`.sv-frozen`, `#svLatest`).
  `drawSaved`, `#savedCard`, print sub `saved` are gone; recap row Saved → start. Search/Browse `#fcrs` is a checkbox: `ui.crs` '' or
  '__any' (`pickCrs`). `normalize` saves a document in progress without a valid `savedId`. `ui.tab` defaults to `start`.
- **Banks + course per document (design release 4, 2026-12-02):** rail place `bank` is labeled **Banks** (subs all, fields). `bank:all` with no
  `ui.bkOpen` is drawn by `renderIO` (Your banks card `yourBanksCard` with `#bkCrs` = `ui.bkCrs`, `bkCrs()`; team and shared cards moved here from
  Pick/Import); `data-bkopen` opens a bank (`ui.bkOpen` = your bank's name or `'__all'`), drawn by `renderBank` with `.bk-head`/`#bkBack`.
  `bankView()`, `bankQs(b)` (own questions in that bank, in `bkCrs()`; `__all` = all), `viewQs()` (open bank else `cq()`), `viewCrs()` (`bkCrs()`
  on Banks, else `state.course`: used by `pl` default, `setF`, editor places/courses). Bank ⋯ menus act on the whole bank (`bankByKey(b).qs`);
  Delete bank/question with a course chosen drops that course, with Any course deletes. `state.course` = the document's course: no header picker;
  `docCrsHtml()` (`[data-doccrs]`, document-level change listener) on Set up › Document and By topic; `switchCourse` keeps settings + questions.
  `normalize` turns each other course's `courseTests` document with questions into a saved document (skips when a saved one of that course has the
  same `selected`), then `courseTests={}` (still synced, empty). Saved documents list every course; `openSaved` takes the document's course.
  Import: `impCourse()` (`#impCrs`, `ui.impCrs`). Tests: `gotoTab(page,'bank')` opens All questions in the document's course, `('bank','list')` the list.
- Pick rows (2026-12-01, design review 2026-12-02 her ★ choices): while `picking()`, `drawList` shows `qRow` rows + `#pkPrev` (qCard of `pkCur`), `listBlock()`, `wireCards(root)`; keys ↑↓ Space Enter on `#qlist`; `#docbar` (`docBar`/`drawDocBar`, drawn by `renderTabs`) replaces Next on Pick. Question bank keeps `qCard`.
- Plan 5 release 4 (2026-11-28): picture size = `settings.picSize` + `picSizes[id]` (S .5, M .75, L 1); `buildVersion` uses `picScaled(q)`
  (a copy with `scalePics` widths, `<br>` before a picture that follows words), so every output follows. Two columns = `settings.columns` '2'
  (`colsOn`, reviews/lessons, not the accommodated copy): `fitCols(m)` (from `fitExam`, so preview, `fitPrint`, `fitHtml`/downloads) measures
  rows (review) or blocks after `.ls-target` (lesson) at column width and packs them into `.cb` bands (two `.cc`, break-inside:avoid,
  `.cb-new` starts a page; a wide table → `table.rv.cb-w` across both). `pvBlocks` carries a table's page start to its first row.
  Word: a band is a two-cell `cantSplit` row; LaTeX: two minipages, review tables as tabular (`inCol`), big pictures on their own line.
- Plan 5 release 3 (2026-11-28): `docParts(qs)` {keyOf, keys, explicit} is the one place for a document's parts in print order (used by
  `buildVersion`, `selGroups`, `lessonHtml`); `inPartOrder` applies `settings.partOrder[docType]` (her drag on a `.sel-h` heading, `movePart`,
  `wireParts`; parts without questions keep their place). `partName` renumbers "Part N" names by position. `bmOpen(q)` (bimodal without
  choices) → `partKeyOf` short-answer part, `qBody` Short answer spacing, SA badge. Lesson: Notes + Essential Concept go with examples,
  Success Criteria with practice.
- Plan 5 release 2 (2026-11-28): `pickQ()` is the question pool on 1 Pick questions (Search, Browse banks, facets, counts): `ui.crs`
  '' = the document's course, a course name, or '__any' (`pickCrs`, `crsSelect`, `#fcrs`); `crsOf(q,c)` = in her course or, for a colleague's
  question, in `q.ownerCourses` (their own courses, kept by `sync.js` on pull; LOCAL_ONLY). Elsewhere `cq()` (her course) is unchanged.
  `browseBanks` puts colleagues' public banks on their own card ('sh:<owner>|<bank>', `matches` understands it). `switchCourse` keeps
  borrowed questions on the test.
- Plan 5 release 1 (2026-11-28): `shownFields()` = her fields minus `hidden` ones (filters, editor, Change these…, cards, chips use it; the
  editor keeps hidden values on save; normalize and bank files keep `hidden`, `importBankData` copies a file's `hidden`). Filters: main row
  `fq fu fsec ft fsub`, the rest via **+ Add a filter** (`moreFilters` builds them in her order, shows a filter when set or in `ui.addF`, `#addF` lists those with >1 value, `ui.moreF` = Show all filters, `F_ID` key→select id; since 2026-12-02); `need` only off `picking()` (`filtered`/`facetPool` ignore it there).
  `TIME_LINE` (timeLabel) on the accommodated copy; `settings.infoAll` puts teacher + calculator on every copy. Reviews/lessons use
  `pageGeom` `1in .75in` (w 504), Word `wide` sections, LaTeX geometry; keys keep 0.5in. `splitParts`/`partsHtml`: `(a)` `a)` `a.` parts
  on every document type (review/lesson non-MC via `partsHtml`).
- Drawn pictures (SVG, `IMAGE-RULES.md`): one file holds three label fonts; `picFont()` adds `#schoolbook`/`#times` from `settings.picFont` (Page style **Picture labels**) in `testHtml`, `keyHtml`, `qCard`; stored html keeps the plain address. `svgSize` (inside `pngSize`) reads width/height in pt. Server serves `.svg` with a sandbox CSP; Word/LaTeX draw them at 300 dpi.
- `sanitize` parses into an inert `<template>` (so `onerror` never runs), drops script/style/svg/etc.,
  and allows images that are `data:`, `https:`, or this server's own picture URLs on `http:`.

### Documents and printing
- `settings.docType`: `test` | `quiz` | `review` | `lesson`. `buildVersion(v)` orders items
  (exam parts via `partKeyOf`; review `reviewKind` open→mc; lesson `roleOf` warmup→example→practice;
  bonus last). `testHtml` dispatches to `examHtml` / `reviewHtml` / `lessonHtml`; `qBody` renders the
  answer area; `labelItems` sets printed numbers and answer-key labels.
- Accommodated copy: `settings.accom` {on,font,size,spacing,perPage,version} (read via `accom()` with
  `ACC_DEFAULT`); `accHtml` = `testHtml(buildVersion(v))` + `accBreaks` (page break every N `pt-q`/`rv-q`,
  not `pt-qt`!), `accStyle` (--ptf/--pts/--accz) + `accClass` (.acc-z zooms .q-img/.pt-space, .acc-sp);
  print job `label` 'Accommodated copy', `printJobs('acc')`; preview `ui.pv==='acc'`.
- Saved tests: `state.savedTests` [{id,name,course,created,savedAt,printedAt,settings,selected,questions}];
  `questions` = frozen copies. `settings.savedId` links the current test; `settings.frozen` makes `selQ`
  (used by `selectedQs`) prefer the frozen copies. `saveTest` (also on every print), `openSaved(id, 'latest')`,
  `savedDiff` via `paperSig` (ignores picture addresses). Synced in `app_state` (`statePart`), pictures hosted
  before the state push. normalize keeps frozen-only ids in `selected`.
- Downloads (Plan 2): Format menu `ui.fmt` (`outFmt()`: pdf | docx | print); `printNow` saves the test then
  prints or calls `EXP.download('docx', kind)`. Word: one section per version/acc/key (`titlePg`, page numbers
  restart, keys get a blank header; tests/quizzes move `.cl-name/.cl-title/.cl-acc` into the first-page header, footer `v. N`;
  `p()` writes every paragraph 0/0 indent, 0/0 spacing, line 276 = 1.15: indents become tab stops, gaps ≥120 twips become an
  empty paragraph via the `BLANK` marker; `span.m` → `{math:'eq'}` → one `<m:oMath>` via `omRuns`, sup/sub on the last token), a paragraph style per section carries its font/size, underscore tab
  leaders for lines, header parts get their own .rels. Check visually with LibreOffice
  (`soffice --headless --convert-to pdf`), swapping "Century Schoolbook" → "Times New Roman" in a copy first
  (LibreOffice can't draw the Office copy of that font on her Mac). QuickLook/textutil don't draw equations.
  LaTeX: `TexWriter` (exam class headers per section via `\setcounter{page}{1}` + `\firstpageheader`, tgschola,
  `\newunicodechar` only for symbols used, `UNI` map, longtable for review/key, cells top-aligned with
  `minipage[t]` + `\vspace{0pt}` when a row has blocks). TeX Live is on her Mac: export tests compile with
  pdfLaTeX when it's on PATH (`/Library/TeX/texbin`); CI skips that part.
- **Preview pages** (her request 2026-11-17): `drawPreview` → `drawSheets(p, html, v)` lays the document out once off screen in `#pvMeasure` (7.5in, flow-root), `pvBlocks` collects unsplittable blocks (break-inside:avoid, `tr`, leaves; skips table-column), `pvBreaks` places breaks like print (avoid-after/before, `acc-break` forced, taller-than-a-page cut), then each `.pv-page` (8.5×11in) shows its slice in `.pv-win` with the print header (`headers()`, `topFor`) and footer (v. N / page number / lesson footer). `pvFit` zooms to the card width (ResizeObserver); re-run after pictures/fonts load. Name clash warning: `drawPages` is the bank list pager.
- Per-question lesson roles, example concepts and bonus flags live in settings
  (`roles`, `concepts`, `bonus`, keyed by question id).
- **Print uses `window.print()` with CSS `@page` margin boxes** (Chrome/Edge 131+). Headers are SVG
  data URLs (`headerSvg`, `lessonFootSvg`) placed in `@top-center` / `@bottom-left`, which allows the
  centered course name + bar + right-aligned label under the bar. `:first` only matches a document's
  first page, so with "Print each version separately" each version is its own print job, chained on
  `afterprint` (`printJobs` → `runJobs`). Header SVGs are preloaded as `<img class="pre-img">` and
  decoded before printing, or nested images (lesson icons) can be missing.
- Page geometry: reviews, lessons, keys `.5in` all round, 540 pt (2026-11-15). Tests/quizzes (`EXAM-FORMAT.md`, 2026-11-24): 1 in / 0.75 in, 504 pt;
  `@page` margins are `1in .25in 1in .625in` and the section is 7 in wide with `margin-left:.125in`, so the boxes in the right margin don't make Chrome
  shrink the page. `pageGeom()` {m,w,left,out,hd,top,bot}; `topFor`, header padding and preview all use it.
- Exam layout: `examHtml` gives each question `x-mc|x-op|x-sh|x-bn` (+ `x-box` = computations box); `examQt` places pictures (`q-two`/`q-side`, `q-mid`),
  credits and (a)(b)(c) `q-part`s; `picIn` needs a picture's size (PNG header, else `picLoad`; `picsReady()` before print/download). `fitExam(m)` on a
  laid-out copy repeats the box (`cl-again`) per page and pads the score box to the page bottom (`scoreBeside` → `.cl-score.over`); used by the preview,
  `fitPrint` (runJobs) and `fitHtml` (downloads). `pvBreaks` must match Chrome. Word: `row`/`qparts`/`bare` tables, boxes are `wps` text boxes (`float`),
  a boxed part is its own section (header with the box); choices are Word lists (abstractNum 1). LaTeX: eso-pic `\compbox` via `\afterpage`, `\scorebox`.
- Review tables have no borders (CSS, Word `nil`, LaTeX no rules); answer keys keep their light lines.
- Answer keys (her choice 2026-12-01, Regents style): `keyHtml` puts answers with a letter (MC, TF, inImage) in `table.pt-kgrid` read down the columns
  (3 columns, 5 without `keyStd`), the rest in `table.pt-kopen` [#, `.pt-kans` answer]; points/unit/standard/exam are `.pt-kref` (small italic) under
  each answer. Word/LaTeX give `pt-kopen` 0.5 in + rest and write `.pt-kref` small italic gray; the answer must stay in its own block (`.pt-kans`), or
  the writers' block path drops the words between math.
- Layouts were matched to the user's Word templates: Geometry Unit Exam, Geometry Unit Review, Lesson.
  Lesson heading fonts are Mac fonts (Papyrus, Noteworthy, Chalkduster, Baskerville, Bradley Hand)
  with fallbacks; purple `#8064A2`; review MC header shading `#E5DFEC`.

### ExamView `.bnk` format (reverse-engineered, see `src/bnk.js`)
- Header `\x1aFSCBNK#W#06#00#` then a zlib stream (`DecompressionStream('deflate')`), UTF-16LE text.
- Records start with the 4-byte bank id followed by `ff ff ff ff`. Header ints: `hh[3]` = answer index
  (MC) or answer space in twips (CR); points; then a strings block.
- Text uses `\x0f` object markers, `\x10` choices start, `\x11` separators, letters `a)`.
- Object table stride 72 bytes (charpos +0, w +12, h +16, offset +68). Objects are DIB images
  (8/24-bit with palette) or equations: stream from byte 44; `0x09` font/style runs (-6 = Symbol),
  `0x01` templates (nslots + selector: 5,0 overline; 6,7 line ↔; 0,30 arc; 1,5 sqrt; 2,0 sup;
  2,1 sub (1,805× in her banks; 3,0 never seen); 0x9e = ∘ composition, 0x80 = ∥, 0xaa = ℓ; 0,0 parens; 2 slots 1,0 fraction), `0x0b E0` = △, `0x06` thin space.

- **Text styles** (`markScripts`): block header S+8 text length, S+20 runs n, S+24 styles m, S+28 fonts; after the text and paragraph data come n runs
  [pos, style, 0] (12 bytes), m styles [size, flags, 0, weight 400|700, font, 0] (24 bytes), font names (64 bytes). Flags 1 bold, 2 underline, 4 italic,
  8 superscript, 16 subscript. All five are read since 2026-12-01 (weight 700 = bold too): 5,717 of 11,838 questions gain italics (mostly variables), 250 bold, 27 underline.

- **Object table** (`block`): a real entry's offset points after the table, inside the block (T), at an equation (byte 48 of the object = 9), a picture
  (int 1, then bitmap header 40 at +12) or a web link (UTF-16 text). Without those checks paragraph records matched and equations came in blank.
  `0x0b E0` = △, `E1` = ▱.

### PDF import
pdf.js runs with a fake worker (module workers from blob URLs fail on `file://`): the worker module
is imported and set as `globalThis.pdfjsWorker`. Question detection: numbered lines, choice labels
`(1)`/`A.`/`a.`, the "Use this space for computations." column; crops at SCALE 2 with a fast trim.

### Word import
In-browser unzip (`DecompressionStream('deflate-raw')`), DOMParser; numbering.xml label formats,
OMML → HTML math, images (srcRect crops, anchored → `q-float`), nested tables (2×2 choices, proofs),
parts and `[N]` credits, exam header info. Non-ASCII characters in `docx.js` are written as `\uXXXX`.

### Sync and server
- `CLOUD` (`src/sync.js`) talks to `/auth/v1/token`, `/auth/v1/user`, `/rest/v1/questions`,
  `/rest/v1/app_state`, `/storage/v1/object/images/<sha256>`. Change detection by signature (fnv of
  canonical JSON without data URLs); soft deletes; `lastPull` from server `updated_at` minus 2 min, so
  it doesn't depend on client clocks. Images are uploaded and referenced by SHA-256 name.
  Pictures from another site (`otherPics`: a storage address not starting with this site's) are copied on push by `copyPic`: fetched
  from that site, else from this site (the server serves a name from any account's folder, CORS `*`), checked against the SHA-256 name,
  uploaded to my folder. Own questions/saved tests with such addresses are pushed until fixed; a failure is tried once per visit (`missing`).
- **Public questions (Plan 3 step 1):** `questions.pub` column (0 never, 1 public, 2 was public), set by the server from
  `data.visibility==='public'`. `GET /rest/v1/questions?shared=1` (sent by `sync.js` only when `selfHosted`) adds colleagues'
  pub>0 rows with `owner`/`owner_email`; pub 2 or deleted come back as `deleted` with empty data. Old apps don't send
  `shared=1`, so they never push someone else's question as their own. In the app a colleague's question has `q.owner` +
  `q.ownerName` (never on your own): `own(q)`; push skips them; pull replaces them; their courses are a per-person overlay
  synced as `app_state.use {id:[courses]}` (`useOf` in statePart). `dropCourse` never deletes them; Change these…,
  clean-up, bank rename/delete and Your banks skip them. **Copy to mine** = `data-dup` with `origin {id,owner,ownerName}`.
  Same id as one of yours → yours wins. Admin deleting an account moves its public questions to the admin.
- **Team banks (Plan 3 step 2):** tables `user_groups`, `group_members`, `team_banks` (id, owner, data JSON {name, groups,
  editors, items [{o,id}]}), and derived `team_access` (bank, user, role 1 see / 2 change) + `team_items` (only items owned
  by the bank's owner or an editor), rebuilt by `refreshTeam()` after every bank/group/user change. API: `/team/v1/people`,
  `/team/v1/banks[/<id>]` (PUT: owner/admin set all, editors only items), `/admin/api/groups[/<id>]`. Shared pulls add
  rows visible through `team_items` with `can_edit`; editors POST `{user_id: owner}` rows (server keeps the owner's bank,
  courses, visibility, adds `changedBy`). `sync.js` `pullTeams()` first: when the bank list changes it does a full pull and
  drops colleagues' questions no longer visible; `ownerCopy`/`sigC`/`meta.fsynced` track editors' unsent edits. App:
  `teams()`, `teamsOf(q)` (by `owner|id`), `teamQs`, `saveTeam`, `shareDialog`, `teamCardHtml`/`wireTeamCard`, `loadGroups`.
- `docker/server.js` implements that subset with `docker/db.js` (SQLite by default, or Postgres/MySQL/MariaDB
  via `DATABASE_URL`; first start on an empty one copies from `DATA_DIR/alctb.db`) + picture files in `DATA_DIR`, scrypt
  passwords, bearer tokens, admin endpoints `/admin/api/users…`, `/healthz`, and generates `config.js`
  with `selfHosted:true` (shows "Manage accounts" for admins). Env: `ADMIN_EMAIL`, `ADMIN_PASSWORD`
  (first start only), `ADMIN_RESET=1`, `PORT`, `DATA_DIR`, `DATABASE_URL`. (The file-based shared
  library and `LIBRARY_DIR` were removed in Plan 3 step 2: team banks replace it.)

## Testing

```
npm install && npx playwright install chromium   # once
npm test               # build + every tests/*.test.cjs (~150 checks, ~45 s)
npm run test:fast      # core + documents
npm run test:server    # server API + two-browser sync
npm run test:docker    # real image on a machine with Docker (scripts/docker-test.sh, log in tests/out/)
npm run test:db        # server + sync tests on Postgres 18, MariaDB LTS, MySQL LTS in Docker (TEST_DATABASE_URL)
```
- `core` pure helpers; `documents` buildVersion/layouts/keys/printJobs/courses; `imports` DOCX/PDF/BNK;
  `ui` real clicks (editor, delete needs a second "Confirm" click, imports, backup downloads, print
  with `window.print` stubbed); `server` API incl. isolation, lockout, admin, restart, ADMIN_RESET;
  `sync` app served by the server, two browser contexts; `print` PDFs in `tests/out/`; `tools` Change these…, clean-up,
  her own fields, bank files (field sync end to end in `sync`; public/team banks in `server` and `sync`).
- Fixtures: `tests/fixtures/sample-exam.docx`, `sample-questions.pdf` (regenerate with
  `make-fixtures.py`, needs python-docx + reportlab). Her real files go in `tests/fixtures/private/`
  (gitignored; on her Mac it has `GEO2024-2026EXAMs.bnk` and `Geometry_Unit_3_Exam_v1.docx`), and are
  tested automatically when present.
- Margin-box headers only render when printing; check real Chrome print preview for layout work.
- Linux check without CI: `docker run node:26`, install python3 + Playwright chromium, `npm test` (the CI
  OOM crash on 2026-11-13 only showed on Linux: never pass Playwright ElementHandles to `assert`).
- Firefox isn't available in the cloud sandbox; the user has reported Firefox slowness before.
- Docker isn't reachable from the cloud sandbox or the desktop bridge VM; the user runs
  `npm run test:docker` on her Mac (Docker Desktop installed 2026-11-12) and the log lands in
  `tests/out/docker-test.log`, which can be read through the connected folder.

## Status (2026-12-09)

- **Current release: v0.45.2** (2026-12-07). Her local site (`docker-app-1`, `localhost:8080`) runs it; update it after a release with
  `cd docker && docker compose pull -q app && docker compose up -d` and check `/healthz`. Her public site is updated by James and lags behind.
  Release history: `CHANGELOG.md` and the git tags; what each session did: `WORKLOG.md`.
- Remote: `git@github.com:ltcandalino/alittlecandle-test-builder.git` (branch `master`), public. `gh` is signed in on her Mac. When SSH to
  github.com times out, push over HTTPS: `git -c credential.helper='!gh auth git-credential' push https://github.com/ltcandalino/alittlecandle-test-builder.git`.
- Claude Code desktop on her Mac (Apple M1 Max) is the main way of working (Node from Homebrew in `/opt/homebrew`, Playwright installed).
  Docker Desktop is installed for local image tests.
- The user keeps original `.bnk`/`.pdf`/`.docx` files on a NAS. Templates and banks are hers; private
  copies for tests live only in `tests/fixtures/private/` on her Mac.

## Backlog / ideas

- [x] CI passes on GitHub (2026-11-12); image `ghcr.io/ltcandalino/alittlecandle-test-builder:latest`
      is published and pullable without login (public).
- [x] Wiki published (2026-11-12); all `wiki/` pages are on GitHub.
- [x] Her Mac is an Apple M1 Max. She reinstalled Homebrew natively in `/opt/homebrew` (the old one was
      the Intel copy in `/usr/local`); Node 26.13.1; 152 tests pass. Update with `brew upgrade node`.
- [x] `~/.zprofile` loads `/opt/homebrew` (she added it; agents may not edit it). If a session's shell
      still can't find `node`, prefix commands with `PATH=/opt/homebrew/bin:$PATH`.
- [x] Updated to Node 26, newest Actions, pdf.js 6.5.438; Dependabot added (2026-11-12).
- [ ] Docker setup on her web hosting/VPS (all-in-one container + Caddy).
- [x] Release v0.6.0 (2026-11-13).
- [ ] Collect her feedback from trying the single-file version.
- [ ] Bank tools (2026-11-14): she wants to try Change these…, Check & clean up, her own fields and bank files on her
      real banks (her local compose changes are uncommitted on purpose). Ideas: auto unit/section from a standard→unit map she provides.
- [x] ExamView **tables** (2026-11-20): `bnk.js` `tableEnd`/`tableHtml`: \x10 starts a table unless followed by a choice label, \x11 cell,
      \x11\x11 row, ends at \x11\x11 + \r/\x10/end; title row → colspan, bold header row (first column when ≤2 rows and >3 cols), unit
      superscripts (mi2). `<table class="q-tbl q-grid">` (sanitize keeps q-grid; CSS ruled + centered; Word/LaTeX 1.5 in per column, centered).
      582 of 11,833 questions in her banks, 264 MC got a lost choice back; nothing else changed. Re-import repairs in place: `repairTables`/`tblKey`.
- [x] Bold/italic/underline in ExamView text (her request 2026-12-01): read by `markScripts` (\ue005–\ue00a), `repairTables` re-import repairs them. Bank files from bank folders still need a rebuild (Convert to JSON chat).
- [x] ExamView equation codes: 3+0x10 ′, 3+0x11 ″, 3+0x17 bar, 3+0x18 hat; font -6 symbols, -10 Greek, -9 script (ℓ). Left: code 2 (13×), 3+0x14 (1×), all in Sequential III (2026-11-24).
- [x] Design review 2026-11-13 (`/impeccable critique`, 27/40, snapshot in `.impeccable/critique/`). She chose
      all 5 issues, work-protection first: (1) DONE editor asks before discarding edits (`requestClose`); (2) DONE
      Restore offers Replace vs Add missing (`restoreChoice`), Backup card first with `ui.lastBackup` line; (3) DONE preview
      before Print (`.printbar` sticky in the Preview card, `printSummary`); (4) DONE `--muted` #5f656c, symbol bar toolbar
      (`wireToolbar`), `:focus-visible`, `aria-current`, editor focus trap, + PLAN Part B Display (`applyDisplay`); (5) DONE `MORE_F` + chips (`chipsHtml`), "Unit 3 · Sec 2",
      `details#pageStyle` (`ui.pageStyle`), one accent color for all selected states (purple #7851a9 since 2026-11-14, was teal). Critique re-run 2026-11-17, polish done 2026-11-20.
- [ ] Design: issue 4 of the 2026-11-17 critique (six Set up sub-tabs) is her decision. A new `/impeccable critique` after Plan 5 would show where the app stands.
- [x] Second-review items done 2026-11-13 (print bar, editor, in-app Help, New scramble confirm).
- [ ] Docker Scout still reports musl CVE-2026-107891 (HIGH): no fixed package in Alpine 3.24 yet; the weekly
      CI rebuild picks it up once published. Trivy doesn't flag it.
- [x] (kept for context) Second review 2026-11-13: 27/40. She chose, before Part A:
      (1) print moment (`harden`): keep the missing-answer warning visible in the print bar with a Fix link,
      disable print at 0 questions, progress strip while chained print windows run, Part directions above
      the print bar; (2) editor (`layout`): Question + answers first, compact row Type/Points/Unit/Section/
      Standard, "More details" fold (open when any filled), caret at end; (3) Help built into the app
      (short panel + link to the wiki); (4) "New scramble" asks first (two-step + Undo).
- [x] PLAN Parts A, B, C all done and released in v0.7.0 (2026-11-13).
- [ ] PLAN.md **Plan 2** (approved 2026-11-13): Format menu + downloads as Word (.docx), LaTeX (.tex zip), PDF (pdfmake)
      from one document description. Word and LaTeX done (2026-11-13). Left: a direct PDF download; later Google Drive/Docs once social sign-in exists.
- [x] PLAN.md **Plan 4** (approved 2026-11-17): stage 1 rail + sub-tabs released v0.13.0; stage 2 bank browser released v0.14.0. Plan 4 done.
- [x] Exam layout from `EXAM-FORMAT.md` (2026-11-24), released in v0.26.0. Waiting for her look in Microsoft Word.
- [ ] Pictures as SVG (`IMAGE-RULES.md`, `CONVERSION-RULES.md` section 6; the Draw bank pictures chat): drawn and in the banks: GEO2024-2026,
      Algebra I NG, Algebra II NG, the 3 AP banks, eMath Algebra 1 and 2. eMath Geometry redrawn with the hybrid rules (2026-11-28), waiting for
      her answer on the 23 pictures eMath didn't draw to scale, then into the bank. Then the older banks, one at a time.
- [ ] Her request 2026-11-29: **answer-key pictures** (pictures inside answers: handwritten scans, answer graphs, and the `images/examview/*-answer*.png` files) are left out of the picture redrawing for now; come back to them later, bank by bank. Geometry CC's are listed in `Picture trial/tools/geocc/answers.json`.
- [ ] Her request 2026-11-29: pictures that are really text (proof tables with Statements/Reasons, like Geometry CC 0116-33-2) become typed text/tables after the picture redrawing; keep the picture until then.
- [ ] Her request 2026-11-29: pictures with photos or real-world drawings (Geometry CC 0117-34, 0618-07, and the kept photo scenes) are not recreated by the drawing rules; decide later how to handle them.
- [ ] Her request 2026-11-26: the app should draw piecewise functions with the big curly brace (LaTeX `\begin{cases}` → app math, print,
      Word, LaTeX). Until then the eMath scripts write pieces inline (`ema1_lib.write`); re-run them once the app can draw it.
- [x] Noticed 2026-11-25: sync (`hostImages`) moves pictures in questions and choices to picture storage, but not pictures in answers. Done 2026-11-30 (`hostQ`).
- [x] PLAN.md **Plan 5** (approved 2026-11-28): all four releases out 2026-11-28 (v0.30.0 to v0.33.0). Two-column Word files not yet opened in Microsoft Word.
- [ ] PLAN.md **Plan 3** (approved 2026-11-14): shared question database. Done: owner + Public/Private per question (step 1, v0.10.0),
      admin-made groups, team banks with editors (step 2, v0.11.0). Left: Share one question, one copy per Regents question,
      personal copies that notice updates, history, comments, review status (another editor marks Ready), offline cache.
- [ ] Her request 2026-12-05: a small **"Support this site"** note, off unless she switches it on (Help panel or page footer), e.g. "This site is
      free. Tips help pay for hosting." with a Ko-fi or PayPal donate link. Wait until NYSED answers her email (free site with released
      Regents questions; is a donation link for hosting costs OK?) and her school district's ethics rules are checked. Keep surplus near zero
      (extra goes to a stated cause, or pause the button once the year's hosting is paid): profit beyond costs could count as commercial use.
- [ ] Her request 2026-12-05: **Terms of Use, Privacy and Copyright complaints pages + footer** (© line, NYSED credit / not affiliated, links).
      Drafts in her claude.ai doc "Site Terms, Privacy and Credits (draft for review)" (https://claude.ai/artifact/Sb43KZGYsc9RmP8V4j1aWG). Build only
      after her lawyer/NYSUT review and with the brackets filled in. The privacy page must match what the server really keeps (check log retention with James).

## Work log

In `WORKLOG.md` (oldest first; add new entries at the end). Read it when you need the history of a decision.
