# AGENTS.md: working notes for AI agents (Claude Code, Cowork, others)

Read this first. It records how the project is built, what's done, what's next, and the rules for
changing it, so a new session can pick up without re-discovering everything.
**Keep it current:** update "Status", "Backlog" and "Work log" at the end of every working session.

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
5. Update this file's Status / Backlog / Work log.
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
| `src/bnk.js` | ExamView `.bnk` parser → `BNK.parse(buf, name)` → `{title, questions, warnings, found}`. |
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
  (same id → update, fields matched by label, html sanitized), `saveBankFiles` (showDirectoryPicker, else downloads).
- `window.__tb` exposes state/normalize/render/printJobs and `fn` (most internal functions) for tests.
- Review in Word (her choices 2026-11-29): `section()` `rv` = review paper (not key): single spacing (`lines` 1), `.cl-name` + `.rv-title`
  moved into the first-page header after the course line (test bar sz 12, ind -180), later pages keep course + italic right label; `rvTable`
  replaces the one big `table.rv`: headings are bold centered paragraphs (no `tblHeader`), each run of questions a `bare` table [576|730, rest]
  with `numPr` numbers, `text()` for the question (parts inline), the `.rv-ref` paragraph after the first paragraph, `examChoices` (abstractNum 1
  is always lowerLetter for reviews, `this.rv`), two empty paragraphs after multiple choice.
- Topics place (2026-11-28, her request; `RAIL` 'topics', `renderTopics`): `topicRows(course)` groups that course's questions by unit (each of
  `unitsOf`), section, topic, subtopic with NG questions (`isNG`: bank name has `_NG_`), all questions, NG points only (her rule), and how many are in `state.selected`; `topicsCard`/`wireTopics`
  (`ui.refCrs`; a subtopic sets the Pick filters and `ui.crs`, then `go('pick','search')`).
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
  `fq fu fsec ft fsub`, More filters in her order (`MORE_F`); `need` only off `picking()` (`filtered`/`facetPool` ignore it there).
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
  8 superscript, 16 subscript. Only superscript/subscript are used so far (italic 16,787, bold 1,567, underline 34 runs in her banks are ignored).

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

## Status (2026-11-12)

- **v0.37.0 released 2026-11-30** (saved bank files carry their pictures; sync copies pictures stored on another site; answer pictures hosted). Her local site updated (healthz 0.37.0). Before it, **v0.36.0 released 2026-11-29** (Points filter; Difficulty filter right after it). Her local site updated (healthz 0.36.0). Before it, **v0.35.1 released 2026-11-29** (Reviews in Word: test-like page 1 header with title, single spacing, Word numbering, a. b. c. d. lists, reference under the first line and above pictures; no repeated heading, parts inline). Her local site updated (healthz 0.35.1). Before it, **v0.35.0 released 2026-11-29** (bank files can decide courses, unit and section (exact); a question can have its own unit in one course (places)). Her local site updated (healthz 0.35.0). Before it, **v0.34.2 released 2026-11-28** (courses in alphabetical order; Topics uses the top course picker). Her local site updated (healthz 0.34.2). Before it, **v0.34.1 released 2026-11-28** (Topics: her column order, On document = any saved document, NG columns only for Regents courses, columns fit text). Her local site updated (healthz 0.34.1). Before it, **v0.34.0 released 2026-11-28** (Topics on the rail: NG and all questions, NG points, On this document by unit, section, topic, subtopic). Her local site updated (healthz 0.34.0). Before it, **v0.33.0 released 2026-11-28** (Plan 5 release 4: picture size, two columns for reviews and lessons; Plan 5 done). Her local site updated (healthz 0.33.0). Before it, **v0.32.0 released 2026-11-28** (Plan 5 release 3: move whole parts in 2 Set up › Questions, bimodal without choices = short answer). Her local site updated (healthz 0.32.0). Before it, **v0.31.0 released 2026-11-28** (Plan 5 release 2: Course filter on 1 Pick questions and Browse banks, colleagues' public banks in Browse banks). Her local site updated (healthz 0.31.0). Before it, **v0.30.0 released 2026-11-28** (Plan 5 release 1: Create Document, teacher/calculator on every copy, one time line, filter order, hidden fields, review/lesson test margins, (a) parts; bank files named <bank>_Bank.json name their bank). Her local site updated (healthz 0.30.0). Before it, **v0.29.0 released 2026-11-25** (pictures side by side in one row, tables never split; bank tools for four-part pictures and Markdown tables). Her local site updated (healthz 0.29.0). Before it, **v0.28.0 released 2026-11-25** (drawn SVG pictures: Picture labels setting, server storage, sync, 300 dpi downloads; bank-folder keeps SVGs). Her local site updated (healthz 0.28.0). Before it, **v0.27.0 released 2026-11-24** (ExamView: Greek letters, blank equations/pictures, primes, scripts read; re-import repairs them). Her local site updated. Before it, **v0.26.0 released 2026-11-24** (tests and quizzes follow `EXAM-FORMAT.md` in preview, print, Word, LaTeX). Her local site updated (healthz 0.26.0). Before it, **v0.25.0 released 2026-11-23** (combined bank files move her questions into the new bank: match by course + reference or exact text). Her local site updated.
  Before it, **v0.24.0** (Word: first-page header/footer, Word numbering, 0/0/1.15 paragraphs, all math as equations; (x, y) commas; ExamView written answers, subscripts, ∘, ±, x̄, p̂; → and ∘ buttons). Her local site updated. Before it, **v0.23.1** (tall first question no longer leaves page 1 blank).
  Before it, **v0.23.0** (filters narrow each other). Before it, **v0.22.0** (several units per question). Her public site (updated by James) runs v0.20.1.
  Before it, **v0.21.0** (bank files bring their topics/subtopics/standards to questions you already have). Before it, **v0.20.1** (ExamView ℓ, PDF question numbers past graphs). Before it, **v0.20.0** (bank files update questions by bank + reference). Before it, **v0.19.0** (reorder by drag or number in printed order, Sort menu). Before it, **v0.18.0** (ExamView tables read + re-import repair, ∥ instead of €). Before it, **v0.17.0** (print only from 3 Print, click-to-pick, Select all/Deselect all, Search first, Duplicate / Copy to mine for banks). Before it, **v0.16.0** (preview as letter-size pages). Before it, **v0.15.0** (design review 2026-11-17 steps 1–4: three steps, Print recap, picking only picks, polish). Before it, **v0.14.0** (Plan 4 stage 2: Browse banks). Before it, **v0.13.0** (left rail, sub-tabs). Before it, **v0.12.0** (Spacing). Before it, **v0.11.1** (tidier Import & backup: one Your banks list with ⋯ menus, CSV removed). Before it, **v0.11.0** (Plan 3 step 2: groups, team banks with editors, Share; ½-inch margins; borderless Review).
  Before it, **v0.10.0** (Plan 3 step 1: public/private banks, Shared with you; `:latest` = releases only). Before it, **v0.9.0** (bank tools, shared library, 9 dropped ExamView questions fixed).
  Before it, **v0.8.3** (no green left). Before it, **v0.8.2** (purple accent). Before it, **v0.8.1** (question numbers up to 50). Before it, **v0.8.0 released 2026-11-14** (Word + LaTeX downloads, her logo, newest-first sort, shared banks). Before it,
  **v0.7.1 released 2026-11-13** (blank first printed page fix). Before it, **v0.7.0**: design-review fixes, Display settings, database choice (SQLite/Postgres/
  MySQL/MariaDB), image scanning, print accommodations, saved tests. GitHub Release with the app HTML and Docker
  zip; images `:0.7.0`, `:0.7`, `:latest` on GHCR. CI green.
- Remote: `git@github.com:ltcandalino/alittlecandle-test-builder.git` (branch `master`), public, first
  push done 2026-11-12. First CI run failed on broken `package.json` (fixed, CI green since); Wiki published after she
  created the first page. No release/tag yet. `gh` is installed and signed in on her Mac.
- Claude Code desktop on her Mac (Apple M1 Max) is now the main way of working (Node 26.13.1 from
  Homebrew in `/opt/homebrew`, Playwright installed).
- The user is trying the single-file version; Docker Desktop is installed on her Mac for local image tests.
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
- [ ] Bold/italic/underline in ExamView text (*nearest tenth*, *not*) could be read too: see Text styles. Her call.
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
- [ ] Her request 2026-11-26: the app should draw piecewise functions with the big curly brace (LaTeX `\begin{cases}` → app math, print,
      Word, LaTeX). Until then the eMath scripts write pieces inline (`ema1_lib.write`); re-run them once the app can draw it.
- [x] Noticed 2026-11-25: sync (`hostImages`) moves pictures in questions and choices to picture storage, but not pictures in answers. Done 2026-11-30 (`hostQ`).
- [x] PLAN.md **Plan 5** (approved 2026-11-28): all four releases out 2026-11-28 (v0.30.0 to v0.33.0). Two-column Word files not yet opened in Microsoft Word.
- [ ] PLAN.md **Plan 3** (approved 2026-11-14): shared question database. Done: owner + Public/Private per question (step 1, v0.10.0),
      admin-made groups, team banks with editors (step 2, v0.11.0). Left: Share one question, one copy per Regents question,
      personal copies that notice updates, history, comments, review status (another editor marks Ready), offline cache.

## Work log

- **2026-11-09 → 11-11**: built the app (bnk/PDF/Word import, metadata, bimodal, courses, classic exam
  layout, performance fixes), Supabase and Docker hosting, logins and sync.
- **2026-11-11**: document types Test/Quiz/Review/Lesson from her Word templates; lesson label "3-4";
  separate compass/ruler/tracing paper options.
- **2026-11-12**: moved into her git repo; CHANGELOG, README process, `wiki/` user guide, GitHub Actions,
  `AGENTS.md`. Full test suite (150 checks) which found and fixed: sanitize could run `onerror`;
  pictures dropped on http:// servers; "GEO" file names not recognized; sync race where an edit during
  an upload was marked synced (sync.js now records the signature of what was actually sent). Added VERSION + version display,
  semantic-version release script, release notes workflow, versioned Docker tags, local Docker test script.
- **2026-11-12 (Claude Code)**: switched to Claude Code on her Mac. Docker test passed on her Mac.
  First GitHub CI run failed: `package.json` test script had unescaped quotes (invalid JSON); fixed,
  152 tests pass locally. Wiki workflow needs the first wiki page created by hand.
- **2026-11-12**: `gh` installed and signed in; CI green, image public on GHCR, wiki published. She asked
  to always use the newest packages (rule 7): Node 22 → 26 LTS, Actions to newest majors, pdf.js 6.5.438,
  Dependabot. Kept images on GHCR (not Docker Hub).
- **2026-11-13**: native Homebrew + Node 26.13.1 on her M1 Mac; released v0.6.0 (CI, Release, image
  tags all green); set repo description/topics.
- **2026-11-13**: design review (27/40), PRODUCT.md, approved PLAN.md. Review fixes 1–2 done: editor discard
  check (backdrop mousedown keeps focus in the dialog), Restore Replace/Add missing with Undo, Backup card first.
  Fix 3: Build & print order Questions → Preview (+ sticky print bar) → Part directions. 157 tests pass.
- **2026-11-13**: fix 4 + PLAN Part B: readable muted color, keyboard symbol bar, focus outlines, Display popover
  (native `popover`; `ui.display` in `tb-ui`; fonts via `--uif` on screen only, `zoom` for size, `.hc`, `.calm`). 162 tests.
- **2026-11-13**: fix 5: bank filters (4 main + More filters + chips + Clear), labeled unit/section, Page style fold,
  one accent color, no side stripes. `.impeccable/critique/ignore.md` accepts the print-template fonts. 165 tests.
- **2026-11-13**: polish pass: phone layout (grid minmax(0,1fr), static header <640px, card actions below), Help link
  to wiki, broader empty state, math paste example, Bimodal hint, red Delete, Copy keeps ref. 165 tests.
- **2026-11-13**: database support: `docker/db.js` (SQLite default, PostgreSQL preferred, MySQL/MariaDB) via
  `DATABASE_URL`, auto-copy from SQLite, compose add-ons, `npm run test:db`, CI `databases` matrix. 36/36 server
  tests on each. Paused mid-way: editor (question first), in-app Help, print-bar docs/changelog (next).
- **2026-11-13**: CI had been red since the first review fix: a test passed an ElementHandle to assert, the
  failure serialization ran the runner out of memory (Linux only), hiding a real bug (Esc missed before the
  editor focused). Fixed both; editor is question-first with a More details fold; in-app Help; Docker image
  two-stage without npm + `apk upgrade` (Scout 1C/7H → 1H unfixable); Trivy + weekly rebuild in CI. 167 tests.
- **2026-11-13**: PLAN Part A: accommodated copy (font, 14/18 pt, spacing, 1-2 per page, version), preview tab,
  print job/button, key label; accommodation PDFs in tests/out checked page by page. 173 tests (Mac + Linux).
- **2026-11-13**: PLAN Part C saved tests (card, auto-save on print, frozen copies + as-printed/latest choice,
  rename/duplicate/delete, dirty check, sync incl. pictures, backups, course rename/delete). 182 tests; test:db green.
- **2026-11-13**: released v0.7.0 (CI, Release, image tags all green).
- **2026-11-13**: fixed blank first printed page (`.pt-version:first-child` never matched: runJobs puts a <style>
  first in #printRoot; now `:first-of-type`); ui tests check break-before in print media. compose uses GHCR by default.
- **2026-11-13**: released v0.7.1 (CI, Release, image tags green; image checked for the fix).
- **2026-11-13**: favicon (candle, `src/icon.svg`). Plan 2 step 1: Format menu + Word export (`src/export.js`),
  checked with LibreOffice renders and a round trip through our Word importer (which now splits tab-separated
  choices). 190 tests. Her local test edits to docker/docker-compose.yml are uncommitted on purpose.
- **2026-11-13**: Plan 2 step 2: LaTeX export (exam class zip), compiled and checked page by page; fixes for
  fraction size and picture/number alignment in table cells. Export tests compile with pdfLaTeX locally.
- **2026-11-14**: her logo in the header (`src/logo.png`, 40 px); bank Sort adds "Newest added first" (reverse bank
  order: new questions are appended) and "Exam date, newest first". 193 tests.
- **2026-11-14**: shared banks: `q.courses` (normalize migrates `course`), bank **Courses…** checkboxes on Import &
  backup, editor course checkboxes, Delete on a shared question/bank/course drops only the current course, CSV
  `A; B`. Released in v0.8.0 (CI, Release, image tags green).
- **2026-11-14**: question numbers in references up to 50 (was 36); `fillMeta` re-reads refs left blank by the old limit.
- **2026-11-14**: accent color green → her purple #7851a9 (`--accent`, tints, hc #4e2f78, favicon); paper/key colors unchanged.
- **2026-11-14 (cloud session)**: she reported the Algebra I 2018–2019 bank (`AICCSS2018-2019EXAMs.bnk`) freezing her browser on import. Not reproducible in Chromium (parse 0.3 s, import + bank render + sync all fast, no dialogs, pictures ≤600 px); asked which browser. Found and fixed a real bug in it: equation code 13 is "next line" and was dropped (`bnk.js` now emits `<br>`). Bank added to `tests/fixtures/private/`; new import tests: no skipped equation codes, two-equation choices keep their line break. Note: `export.test.cjs` Word/LaTeX tests fail only in the cloud sandbox (old Playwright download name, no TeX).
- **2026-11-14 (cloud session, cont.)**: subtopic report on AICCSS2023-2024: newer banks' fields are
  `"2pt multiple choice", ref, "AI", standards, topic, subtopics…, "EXAM 0123AI"`; old classifier took the points label
  as topic. New `BNK.classify` (skips points label, EXAM, course codes AI/AII/A1/A2/GEO/GE/IA/MA/MB/PC, lone "NY:"),
  `BNK.repairFields` run in `normalize` fixes saved questions. Freeze found: AIICCSS2018-2019 record 34 has 0x18 instead
  of ff ff ff ff at the fields block; the old search hit a garbage length and `u16str` stopped advancing (infinite loop).
  Fields block is at record+516 in all 36 banks checked; reader uses that, validates the length, and the string loop
  always advances. New `tests/banks.test.cjs` reads each private bank in a worker with a 30 s limit (a hang fails instead
  of freezing the run) and checks fields. Import tests relaxed for her full collection ("undefined" is real math text,
  -1 answers are flagged "no answer", missing-picture check instead of "has pictures").
- **2026-11-14**: no green left: `--es` #4e2f78, `--tf` plum #9b3b77, saved dot, key highlight #e9e0f4, keynote, icon tints.
- **2026-11-14 (cloud session via her Mac)**: bank tools she asked for after seeing her AICCSS2018-2019 metadata (mixed
  "A.REI.A.1, NY: A.N.1" standards, 3 MC without answers, 1 without a standard, empty unit/section/cluster): **Change these…**
  (bulk edit, undo), **Check & clean up** dialog + **Needs attention** filter, **Old NY standard** field (`nyStd`, ExamView
  import splits automatically), **her own fields** (`state.fields`, `q.extra`; editor, filters, bulk, CSV, sync, backups),
  **bank files** (.json per bank; save to a chosen folder / open), **shared library** on the server (`LIBRARY_DIR`, NAS
  mount documented in docker/README). New `tests/tools.test.cjs`, library tests in server/sync tests. 228 tests; the 3
  export tests fail in the cloud sandbox only (same on the commit before). Released in v0.9.0.
- **2026-11-14 (her Mac)**: ran the full suite with her whole private collection (1470 checks). Fixed: `bnk.js` object-table search
  matched question text as a table entry (offset out of the file), dropping 9 questions in 5 old banks; entries are now validated.
  Line-break test no longer flags m∠A=m∠B=m∠C chains or worked fractions; bank-files test waited on the earlier "Saved" message.
  Export tests pass on the Mac. Released v0.9.0 (CI, Release, image tags green). Plan 3 approved. Library in her compose file still needs her NAS path.
- **2026-11-14**: released v0.9.0. Her requests: GitHub issue forms (bug, import problem, feature, question) + SECURITY.md;
  the image must never hold user data (CI now checks `/app` and `/data`); docs/wiki always current (rules 10–11).
  Private vulnerability reporting is off on the repo (she decides). Plan 3 step 1: public/private questions, Shared with
  you card, Copy to mine, admin keeps public questions of removed accounts. New wiki page Sharing-with-Colleagues.
  1475 checks + test:db (Postgres, MariaDB, MySQL) green.
- **2026-11-15**: `:latest` only for releases (`:edge` for master; weekly cron rebuilds newest tag); re-ran v0.9.0 to reset
  `:latest`. Her sign-in trouble was test@example.com (her local admin is test@test.com). Released v0.10.0 (CI, Release,
  `:latest` = 0.10.0 checked).
- **2026-11-15**: Plan 3 step 2: groups (admin), team banks with editors, Share dialog, editors' edits synced to owners,
  full pull when sharing changes. Kept personal banks as they are (team banks are the lists). 1484 checks + test:db green.
  The file-based shared library (empty on her site, NAS never set up) is removed: team banks replace it.
- **2026-11-15**: her request: a team bank takes several of her banks. **Your banks in it…** fold with a checkbox per bank
  (all courses; partly-in shows mixed; untick takes it out) replaces the one-at-a-time menu; `ui.tbBanks` keeps it open. 1479 checks.
- **2026-11-15**: her request: ½-inch margins on every document type (print, Word, LaTeX; preview sheet too) and no borders
  on Review tables. Checked the print PDFs and the compiled LaTeX page by page. 1479 checks.
- **2026-11-16**: feature request form gained Where / Which documents / Done when / Example / Leave alone. MySQL CI race in the
  team bank test fixed (wait for the redraw). Nightly CI failed once on a Trivy DB download 404 (mirror.gcr.io), not our code.
  Released v0.11.0 (CI, Release, `:latest` = 0.11.0 checked).
- **2026-11-16**: Import & backup: ExamView banks and Courses moved to the right column; the Spreadsheet (CSV) card and
  `parseCSV`/`toCSV`/`fromCSV` removed at her request (backups and bank files keep math and pictures; CSV couldn't).
- **2026-11-16**: her request (tidier Import & backup): Your banks is one list (`yourBanksCard`/`wireBanksCard`): tick boxes
  (`data-bf`, saving none ticked = all), `#bankFind`, first `BANKS_SHOWN` (10) + **Show all** (`ui.allBanks`), row ⋯ menu
  `details.bmenu` (`ui.bOpen` keeps it open after a re-render) with Also use in / Make public / Rename / Delete. The Bank files card
  and `bankCoursesHtml` are gone. 1476 checks.
- **2026-11-17**: released v0.11.1 (CI, Release, `:latest` = 0.11.1; her local site updated). Public site waits for James.
- **2026-11-17**: her request: **Spacing** fold on Build & print (`spacingSection`, `data-sp`, `ui.spaceFold`). `settings.spacing[docType]`
  {es, sa, bm, gap}: '' = each question's own, number = inches, 'lN' = N lines (`SPACE_OPTS`, `spaceOf`, `areaHtml`). `qBody` applies
  it on every document type; `gapHtml` adds an empty `.pt-gap` strip after each question, which Word/LaTeX already turn into
  space (generic empty-div-with-height rule). `migrateSettings` moves the old `reviewSpace` into `spacing.review`. 1479 checks.
- **2026-11-17**: released v0.12.0 (CI, Release, `:latest` = 0.12.0; her local site updated). Public site still waits for James.
- **2026-11-17**: Plan 4 stage 1 (her design, ideas 1 + 3): left rail (`RAIL`, `renderTabs`, `#shell`/`#tabs.rail`, `ui.railMin`,
  Alt+1–4) with places `ui.tab` = pick/arrange/format/print/bank/io ('build' maps to arrange) and sub-tabs `ui.subs[place]`
  (`subsOf`, `curSub`, `go(place,sub)`). Panels carry `data-show="place:sub"`; `renderBank/IO/Build` wrap `_render*` + `showPlace()`
  (sub-tab row, hides other panels, one column when the preview isn't shown). Build page split into cards (Document, Versions,
  Spacing, Accommodations, Page style, Saved, Order, Part directions | preview); folds removed. Tests: `goPlace`, `gotoTab(page,
  tab, sub)` opens the first sub-tab by default ('build' = format:doc). Help, wiki, issue forms updated. 1480 checks.
- **2026-11-17**: released v0.13.0 (CI, Release, `:latest` = 0.13.0; her local site updated). Public site still waits for James.
- **2026-11-17**: Plan 4 stage 2: **Browse banks** (first sub-tab of 1 Pick questions): `renderBrowse`/`_renderBrowse`, `browseBanks()`
  (banks by name + team banks as 'team:<id>'), `ui.brBank/brUnit/brSec` ('__none' = no unit/section, brSec '' = whole unit); at the
  question level it reuses `drawList` (`browsing()` makes `filtered()` use the bank/unit/section instead of the Search filters).
  Add N at random with Undo; banks without units skip the tree (`flat`). `.shell>main{width:100%}` (grid item shrank). 1481 checks.
- **2026-11-17**: released v0.14.0 (CI, Release, `:latest` = 0.14.0; her local site updated). Public site still waits for James.
- **2026-11-17**: design review (`/impeccable critique`, 26/40, snapshot 2026-11-17T03-01-23Z). Her picks: related settings + Next
  first, three steps, all five priority issues. Step 1 done: places pick/setup/print (+bank/io); `OLD_PLACE`/`OLD_SUB` + `oldPlace()`
  map saved 'build'/'arrange'/'format' tabs and subs into setup; setup subs questions/doc/versions/spacing/acc/page; Part directions
  card shows with page; time select moved to the Accommodations card (`.acc-time`), bmMode to Spacing (`.sp-bm`); `.nextbar` Next
  button added by `showPlace` (next Set up sub, then 3 Print; Pick → Set up); Alt+1–3 ignored in inputs. Next: Print finish line
  (clarify), picking-only Search (distill), polish.
- **2026-11-17**: review step 2: 3 Print recap card `#recap` (data-show print:preview) drawn by `drawRecap()` from `recapRows()` (each row
  `data-rc="place:sub"` → `go`), warnings = `printCheck()` + backup (`downloadBackup()` now shared with Import & backup), receipt
  `.rc-done` when the saved test was printed in the last 12 h and isn't dirty (`whenPrinted`); `drawPrintBar` calls `drawRecap`;
  empty test → **Go to 1 Pick questions**; on Print the print-bar warning and the empty-preview button are hidden (recap says it).
  CI flake in the team-banks sync test was a real race: `saveTeam` re-rendered from stale `state.teamBanks` when `CLOUD.sync()` only
  queued (busy); now it applies the saved bank locally before syncing.
- **2026-11-17**: review step 3: `picking()` (place pick): `qCard` shows only Edit (or nothing for read-only colleagues' questions); the
  toolbar drops Check & clean up / + New question and the subbar's Change these… becomes a hint with `#toBank` → Question bank. 1484 checks.
- **2026-11-17**: review step 4 (polish): rail buttons have `aria-label` with counts, `.ri` icon wrapper with `.rn` step number and
  `.rdot` (no recent backup, `backupStale`) shown when folded; bank cards lose the stripe/eyebrow (tags for shared/team); section counts
  spelled out; red Delete for courses/banks/team banks/fields/groups; `.pv-h` keeps Show answers out of the h2; every `.filebtn` button is
  `tabindex=-1 aria-hidden` and its file input carries the name (was a dead tab stop). All four review steps done; re-run critique next.
- **2026-11-17**: released v0.15.0 (CI, Release, `:latest` = 0.15.0; her local site updated). Public site still waits for James.
- **2026-11-17**: re-ran critique (27/40; her picks pending). `/impeccable document` wrote `DESIGN.md` + `.impeccable/design.json` with her choices: North Star "The Teacher's Desk", friendly/personal/crafted, Candle Purple, nearly flat.
- **2026-11-17**: her request: preview as letter-size pages (`drawSheets`, `pvBlocks`, `pvBreaks`, `.pv-page`). Breaks checked against Chrome's printed PDF for test, quiz, review, lesson (same questions on every page). 1486 checks.
- **2026-11-17**: released v0.16.0 (CI, Release, `:latest` = 0.16.0; her local site updated). SSH to github.com timed out; pushed over HTTPS with `git -c credential.helper='!gh auth git-credential' push https://github.com/...`. Public site still waits for James.
- **2026-11-20**: `/impeccable polish` on the 2026-11-17 critique: print bar + format note only on 3 Print (`data-show="print:preview"`), Set up preview has `#toPrint` **Review & print**; Pick cards tick on click (`tick`, `pickAnchor`, Shift = range over shown cards), no bank tag while `browsing()`; empty Set up › Questions → `#selPick`, empty Print hides `.pvcard`; phone rail wraps; bigger tap targets. Tests go to 3 Print before clicking `[data-print]` (`gotoTab(page,'print')`). Issue 4 (six Set up tabs) left for her decision. 1488 checks.
- **2026-11-20**: her requests: Select all / Deselect all (`#selAll`/`#selNone`, all filtered, Undo) replace Add all shown; Pick sub-tabs Search first, Browse banks last; copies: `copyQ` (new id, drops owner/canEdit/visibility, colleague → `origin` + this course), `bankByKey` (name | 'team:<id>' | 'sh:<owner>|<bank>'), `freeBankName` ("(copy)", "(copy 2)"), `copyBank` with Undo via a document-level `[data-copybank]` click; buttons in Your banks ⋯ (Duplicate), Shared with you, Team banks (not your own), Browse banks top bar, Copy to mine on Pick cards. 1492 checks.
- **2026-11-20**: released v0.17.0 (CI, Release, `:latest` = 0.17.0; her local site updated). Public site still waits for James.
- **2026-11-20**: bank-folder trial (her request: better pictures, LaTeX math, mass changes): GEO2024-2026EXAMs → `~/Downloads/BNKv6/GEO2024-2026EXAMs bank folder/` (questions/*.md with YAML front matter + `$LaTeX$`, images/*.png cropped at 300 dpi from her Regents PDFs in ~/Downloads matched by ref MMYYQQ, images/examview/ originals, review.html with KaTeX, make/ scripts). Crop: PDFIMP.open + found[num] stemBox, prose lines masked, edge frames ignored, next page when "continued on the next page"; 85/85 matched. Found + fixed: ExamView 0x80 in equations is ∥ (was €), `bnk.js` + normalize repair. Not in the app yet: import/export of bank folders, KaTeX rendering, LaTeX→OMML for Word.
- **2026-11-20**: her review of the bank folder: fixed crops (prose mask reaches 0.45 line height above for overlines), `\dfrac` for fractions, π as `$\pi$`, no `\,` before `}`, tables as Markdown pipe tables (0825-26, 0126-20 + its lost choice and answer, hand-copied from the PDFs in convert.cjs `FIX`), review page draws tables and spaces choices 1.5 (wider with fractions). `textcmp.cjs` compares every question's words with the PDF: only those two lost text.
- **2026-11-20**: ExamView tables read (see Backlog). Checked: all private banks old vs new (only table questions change), app card + print preview, LaTeX compiled with pdfLaTeX, Word via LibreOffice (Times copy).
- **2026-11-20**: released v0.18.0 (CI, Release, `:latest` = 0.18.0; her local site updated). Public site still waits for James.
- **2026-11-20**: her request: reorder by drag or number + Sort (2 Set up › Questions). `selGroups()` = printed order before shuffling (review open→mc via `reviewKind`, lesson roles, grouped test parts like `buildVersion`, bonus last); `drawSel` rows have `data-drag` handle (HTML5 drag within the same group `data-g`, ↑ ↓ keys) and `data-num` box (clamped to the group); `moveSel` rewrites `state.selected` in group order; `sortSel` + `SEL_SORTS` (`#selSort`), all with Undo. ↑ ↓ buttons removed.
- **2026-11-20**: released v0.19.0 (CI, Release, `:latest` = 0.19.0; her local site updated). Public site still waits for James.
- **2026-11-20**: her picks: current Regents banks next, she downloads the PDFs, app support after. `scripts/bank-folder.cjs` replaces the one-off scripts (finds exam PDFs in ~/Downloads by cover page course + date, skips keys/rating guides; crops question and answer-choice pictures, picks the piece shaped like the bank's picture; tables → Markdown, `"title ||"` spans; keeps ids on re-runs; `\$` = money; log3 → `\log_3`). Folders in ~/Downloads/BNKv6: GEO2024-2026 (redone, same as reviewed), AI2026-2027 and AII2025-2027 (ExamView pictures until she adds Algebra I Jan + June 2026 and Algebra II June 2026 PDFs; then re-run).
- **2026-11-20**: she put the exam PDFs inside each bank folder (`Algebra 1 Regents Exams/`, `Algebra 2 Regents Exams/`; run with `--pdfs`). Covers can split "ALGEBRA I" into pieces: course matched with `\b` on the whole cover. Answer-choice pictures (graphs, small tables; labels under the picture) found as separate ink blobs (6 px cells, ≤4 pt gaps, light gray counts) and given to the nearest (1)–(4) label, labels painted out. AI2026-2027: 21/21 pictures from PDFs; AII2025-2027: 11 from PDFs + 2 fall samples from ExamView.
- **2026-11-20**: her review of AI2026-2027: table title stays the first row (`title |||` span), bold kept as in the bank (`**…**`, header cells not bold by default; first column bold for across tables), single letters used as variables in text become math (`$x$`; not "a", not after a number like "5 m", not capitals). Review page applies bold/italics after drawing math. All three folders rebuilt.
- **2026-11-20**: her request: bank files from the bank folders now (option 1; LaTeX in the app later). `scripts/bank-file.cjs`; folders keep `space`/`answerArea`/`lines`. `importBankData` matches a missing id by bank + ref when the ref is unique on both sides: keeps the existing id and her unit/section/topic/standards/notes/extra/visibility. Files in ~/Downloads/BNKv6: `GEO2024-2026EXAMs bank file.json` (6.8 MB), `AI2026-2027EXAMs bank file.json`, `AII2025-2027EXAMs bank file.json`. Checked: bnk import then bank file → 148 updated, 0 added.
- **2026-11-20**: released v0.20.0 (CI, Release, `:latest` = 0.20.0; her local site updated). Public site still waits for James.
- **2026-11-20**: her request: more banks. All 18 current-framework and Common Core Regents banks for Algebra I, Algebra II, Geometry are bank folders + bank files in ~/Downloads/BNKv6 (PDFs: `AI2026-2027EXAMs bank folder/Algebra 1 Regents Exams`, `AII2025-2027EXAMs bank folder/Algebra 2 Regents Exams`, `BNKv6/Geometry Regents Exams`). Tool: Common Core titles match covers (prefer the cover that says COMMON CORE on a shared date); answer-choice pictures: every ink piece goes to a label in its column, trying "label under picture" and "label at/above picture", keeping the way whose shapes fit the bank; question pictures may be several parts with no sentence between; titles under graphs kept (a sentence = line with words starting at/left of the text margin, or ≥45 chars); a crop whose shape differs >25% from the bank's is NOT used (bank picture kept) unless the bank's is blank; questions without a ref are named qNNN; stale .md removed. App: ExamView 0xaa = ℓ (normalize repairs ª), `pdfimp` margin from lines ≥3 chars and question numbers lined up with the previous one (`numX`). Missing PDFs: Algebra I June 2021; Geometry CC Aug 2015–Aug 2016, Jan–Aug 2017, June 2018.
- **2026-11-20**: released v0.20.1 (CI, Release, `:latest` = 0.20.1; her local site updated). Public site still waits for James.
- **2026-11-21**: new exams without a bank: Geometry Aug 2026 fill-in spreadsheet `Regents exams/Geometry/Geometry August 2026 questions.xlsx` (# , start, type, credits + MC answers from the scoring key, Cluster from rating guide p.12 written G.CO.B; purple columns for her: unit, section, standard, topic, subtopic, answer/notes). Paused: she wants topics/subtopics re-based on NGLS or a textbook; proposed Unit/Section/Topic/Subtopic from her Scope & Sequence (= Big Ideas Geometry chapters/sections), standards/clusters official, JMAP topic kept in her own field, via a one-row-per-JMAP-topic mapping sheet. Moved all bank work from ~/Downloads/BNKv6 to ~/Documents/TestBuilderResource (her request; her EMathGeometryExams&Reviews folder left in BNKv6).
- **2026-11-21**: topics plan. Her Curriculum folder: `CURRICULUM MAP NGLS GEOMETRY 2024 - 2025.pdf` (11 units + lessons, standards per unit, Big Ideas pages) and `Pacing Guides Geometry - Multiple Resources .xlsx` (sheet JMAP: JMAP topic/subtopic → cluster, standard, her unit; covers 984/1023 Geometry questions; one row says Unit 20; 13 topics in several units). Her choice: a topic keeps ALL its units. Made `Curriculum/Geometry JMAP topics to your lessons.xlsx` (110 rows: units + suggested unit.lesson, 36 flagged; sheets Your lessons, How to check); generator + her lesson list in `Curriculum/tools/` (kept out of the repo). Next after her review: apply to the 5 Geometry bank folders (Unit/Section/Topic from her lessons, JMAP topic/subtopic into her own fields) and teach the app several units per question (unit "2, 4, 5" with matching sections; filters/Browse banks match any).
- **2026-11-21**: her topic style (from her Excel notes on the 40-question sample): short general skills, no parentheses/theorem names/"real-life", compositions say rigid motions or similarity transformations, coordinate proofs say "special parallelogram". Read Big Ideas "What You Will Learn" for all 58 sections (`Curriculum/Big Ideas Geometry Textbook/geo_pe_CC_SS.pdf`, no Ch. 2). `Curriculum/tools/vocab.py`: 44 topics / 106 subtopics with book sections + rules (JMAP label + question text) → all 1,023 Geometry questions labeled (94 subtopics used), spot-checked per subtopic. Review workbook `Curriculum/Geometry new topics - all questions.xlsx` (By subtopic, All questions, list). Waiting on her review before writing labels into the bank folders / bank files.
- **2026-11-21**: she approved the Geometry labels. All 1,023 question files in the 5 GEO bank folders now have the new topic/subtopic; JMAP's moved to `JMAP topic`/`JMAP subtopic` (her own fields; `Curriculum/tools/apply_labels.py`). `bank-folder.cjs` keeps topic/subtopic/unit/section/notes and unknown keys on re-runs (`TOOL_KEYS`/`KEEP_KEYS`); `bank-file.cjs` turns unknown keys into app fields (`f_<name>`, matched by label on import). App: `importBankData` ref-match now takes the file's topic/subtopic/standards, keeps her unit/section/source/notes when the file has none. 5 GEO bank files rebuilt. Units (multi-unit) not applied yet.
- **2026-11-21**: Algebra I/II topics drafted the Geometry way from her curriculum maps (`Curriculum/CURRICULUM MAP ALGEBRA 1 2023 - 2024.pdf` = her high school map, 11 units by book chapter; NOT the middle school `Algebra 1 Next Generation Standards Curriculum 2023.pdf`; `Algebra 2 NGS Curriculum Map.pdf`) and Big Ideas TEs (`BigIdeasAlgebra1TE/` 2019, `BigIdeasAlgebra2TE/` 2024; her A2 map follows the older chapter order: book 8→her 10, 9→11, 10→9, 11→8). `Curriculum/tools/a1vocab.py` (29 topics/93 subtopics, 1,198 questions) and `a2vocab.py` (23/77, 966), each with book section + her unit; review workbooks `Curriculum/Algebra 1|2 new topics - all questions.xlsx`. Waiting on her review; then apply like Geometry (`apply_labels.py` with the algebra vocab).
- **2026-11-21**: she approved the Algebra labels (A1 units from her HS map; combine functions = Unit 5; the one surface-area question → Expressions › interpret an expression in context; Geometry Review dropped). `apply_labels.py <vocab> <qs.json>` wrote topic/subtopic + JMAP fields into all 2,164 question files of the 13 Algebra folders (re-run safe); 13 Algebra bank files rebuilt, every question checked. Units not written yet (each Algebra subtopic has one unit in `a1vocab.unit`/`a2vocab.unit`). Bank files need the unreleased `importBankData` change (next release) to replace old topics.
- **2026-11-21**: released v0.21.0 (CI, Release, `:latest` = 0.21.0; her local site updated). She can now open all 18 rebuilt bank files (5 Geometry, 13 Algebra) to get the new topics.
- **2026-11-21**: her public site was updated by James on 2026-11-20 and runs v0.20.1 (she reported it). James updates it; it needs v0.21.0 before the new bank files bring topics there.
- **2026-11-21**: her request: units + sections in all banks. `Curriculum/tools/unitsec.py` maps every subtopic of each course to ONE (unit, lesson number) from her maps (Geometry lessons.py UNITS; A1 = bullets per unit of the HS map; A2 = her lesson numbers, older book order); '' lesson when a subtopic spans several. Written into all 3,187 question files (unit/section before topic; bank-folder.cjs keeps them), all 18 bank files rebuilt (3,185 with a unit; 2 A2 inequality questions have none). Review list: `Curriculum/Units and lessons for every subtopic.xlsx`. Geometry multi-unit (her earlier choice) is still not in the app; each subtopic has one primary unit for now.
- **2026-11-21**: she asked to use the units from the reviewed "<course> new topics - all questions.xlsx" workbooks instead: `Curriculum/tools/unitsfromsheet.py` (Geometry = all Pacing Guide units of the JMAP topic, e.g. "1, 5, 8" with sections in the same order when all known; Algebra = aXvocab.unit; section from unitsec.py when same unit). Folders verified equal to the workbooks; 18 bank files rebuilt; the separate units list was removed. 86 Geometry questions have several units, which the app still treats as one text value: next step is teaching the app several units per question (filters/Browse banks match any).
- **2026-11-21**: her correction: section = the Big Ideas book section (e.g. 8.4, ranges like 4.1–4.5 kept as written), NOT her lesson numbers (a lesson isn't a section). `unitsfromsheet.py` now writes unit + Book section exactly as in the three workbooks (verified equal); 18 bank files rebuilt. `unitsec.py` lesson numbers are no longer used.
- **2026-11-21**: her request: several units per question. `unitsOf`, Unit menu lists single units, filter/Browse banks match any unit, card "Units 10, 11", editor hint. Test in ui.test.cjs (several units per question). Wiki Question-Bank, CHANGELOG.
- **2026-11-21**: released v0.22.0 (CI, Release, `:latest` = 0.22.0; her local site updated). Public site (James) still v0.20.1.
- **2026-11-21**: eMath N-Gen Geometry PDFs (`~/Documents/TestBuilderResource/EMathExams&Reviews/GeometryNG/`, 77 files: assessments A/B, mid-unit quizzes, unit reviews; keys inside ("wKEY") or separate "Answer-Key" files). Their math is MathType: symbols/overlines don't survive as text, so the app's PDF Text mode garbles math and drops diagrams. Sample converted here by hand: Unit 1 Assessment Form A → `Bank folders/eMath N-Gen Geometry bank folder` (15 questions, LaTeX, 11 diagrams cut at 300 dpi from test pages with `Curriculum/tools/emcrop.cjs` + boxes json, key explanations in notes / answer notes, source "Unit 1 Assessment Form A #n", ids qemu01asmtaNN) + bank file; `emprint.cjs` prints test + key from the app into the folder for review. New Geometry subtopics: classify angles (1.5), use angle addition and bisectors (1.5), use midpoints and segment bisectors (1.3). Keep this bank Private (key copyright). Waiting on her review before the other 76 files.
- **2026-11-21**: her request: rest of eMath Unit 1. Converted Assessment Form B (15), Mid-Unit Quiz A (7) and B (7; its PDF has only key pages, so diagrams were cut from the key with answer labels blanked), Unit Review (25; free response has no points in the PDF → 2 each; #16–17 short answer; #24–25 keep their drawing space via `notrim`). Shared writer `Curriculum/tools/emath_lib.py` (label tuples PLP, PAIRS, …) + one `emath_<file>.py` per PDF; `emcrop.cjs` gained `blank` and `notrim`; `montage.cjs` (scratch) shows all crops at once. Bank file: 69 questions, 50 pictures. Review PDFs (test + key per file, printed from the app with the matching doc type) in the bank folder. Next: Unit 2 (keys are separate "Answer-Key" files from Unit 2 on).
- **2026-11-22**: her request: section without the chapter ("1.1" → "1", "4.1–4.5" → "1–5"). `Curriculum/tools/shortsec.py` rewrote all 3,239 sections in the 19 bank folders and reports where the book chapter isn't her unit (811 questions: A1 units ≠ book chapters, A2 book 2024 order ≠ her map, a few Geometry); `unitsfromsheet.py` and `emath_lib.py` write short sections now. All 19 bank files rebuilt.
- **2026-11-22**: her rule for sections: in each Curriculum Map, the bullets under a unit are its sections in order (sub-bullets belong to the bullet above); not book sections. `unitsec.py` holds that position per subtopic (A2 renumbered by position: 2.1, 2.2, 2.4 → 1–3; 7.1, 7.2, 7.5 → 1–3; 8.5 → 4; ch. 11 Regression Equations = 7; focus/directrix not in her map → none). `unitsfromsheet.py` writes it again (Geometry multi-unit: one section per unit, only when all known) and `emath_lib.py`/`emath_u1a.py` use `mapsec`. `shortsec.py` (book section without chapter) is no longer used. 19 bank files rebuilt.
- **2026-11-22**: her rule: a question is labeled with the LAST unit it uses (and that unit's section); earlier units go in her own field "Also uses" ("Unit 10 · Sec 3"); filtering/Browse show it only under the labeled unit (so units are single again; the app's "10, 11" support stays but is unused). Subtopics spanning several sections get a section per question from their words (`unitsfromsheet.py` `decide`/`other_unit`/`seq_kind`: solids → volume lesson, transformation words, arithmetic vs geometric from the terms, substitution vs elimination, …). Left without a section where her map has no bullet: 36 Geometry, 15 Algebra 1 (graph a polynomial, solve by graphing, combine functions), 38 Algebra 2 (focus/directrix, three-variable systems). 86 Geometry questions have Also uses. 19 bank files rebuilt.
- **2026-11-22**: "Rationalize" questions were labeled rational vs. irrational (the rule matched "rational" inside "rationalize"); `a1vocab.py` now matches whole words. Jan 2025 #30 and Fall 2023 sample #3 relabeled Radicals › simplify and operate with radicals (Unit 1 · Sec 3); AI2023-2025 bank file rebuilt.
- **2026-11-22**: eMath Unit 2 converted (her request "Unit 2 and keep going"): Assessment A (13 q), B (13), Mid-Unit Quiz A (7; no Form B exists), Unit Review (30; free response 2 pts, 4 for 30's (a)–(d)); keys are separate PDFs. Not done: `Geometry-Unit-2-Spiral-Review` (a mixed spiral review, not converted). `emath_lib.py` gained Unit 2 label tuples and `msec` (her last-section rule per question). eMath bank file: 132 questions, 88 pictures. Flagged in notes: Form B #6 eMath key says (3) 67° but the question gives 53° (key used x − 21); Form B #3 lists m∠Q twice. `emprint.cjs` headers now use the unit from the id prefix.
- **2026-11-22**: eMath Unit 3 converted: Assessment A (14 q, 45 pts; the student copy says /44, key says /45), B (15, 42), Mid-Unit Quiz A (7, 18), Unit Review (26; proofs/two-part 4 pts, others 2). Questions with an earlier unit's skill carry `also` → her field "Also uses" (emath_lib writes it). Form B #4's answer box is hidden under the key's note; its note says (4). Spiral reviews still skipped. eMath bank file: 194 questions, 138 pictures. Next: Unit 4.
- **2026-11-22**: eMath Unit 4 (Constructions) converted: Assessment A and B (12 q, 40 pts each), Mid-Unit Quiz A (5, 12), Unit Review (26; 2 each, #18 3; #1 MC). All constructions: crops keep the blank drawing space (`notrim`, space 0.25); answers are written construction steps (the keys are drawings). eMath bank file: 249 questions, 188 pictures, 12.6 MB. Next: Unit 5.
- **2026-11-22**: eMath Unit 5 (Coordinate Geometry) converted: Assessment A and B (15 q, 46 pts each), Mid-Unit Quiz A (7, 20; no Form B), Unit Review (28; free response 2, 4 for the ones with parts). Questions get her unit for the skill (slopes/lines Unit 3, distance/midpoint Unit 1, reflections/rotations Unit 4, isosceles with coordinates Unit 5, altitude by Pythagoras Unit 9) with Also uses. New Geometry subtopics in `vocab.py`/`unitsec.py`: Equations of Lines › find the slope of a line, write an equation of a line (Unit 3 · Sec 5). Crop boxes kept in `Curriculum/tools/emath_u5{a,b,q,r}_boxes.json`. eMath bank file: 314 questions, 220 pictures, 15.5 MB. Next: Unit 6.
- **2026-11-22**: her request: Search filters narrow each other. `facetOn` (set while the Search toolbar renders) makes `uniq`/`uniqX` list values from `facetPool(key)` = questions matching every other filter (search text ignored) plus the current pick (`facetPick`); `FKEY` maps standard→std, subtopic→sub. Select changes call `refilter(el)` (renderBank + refocus). Editor lists and Pick at random still list everything. Test in ui.test.cjs (filters narrow each other).
- **2026-11-22**: released v0.23.0 (CI, Release, `:latest` = 0.23.0; her local site updated). Public site (James) still v0.20.1.
- **2026-11-22**: AP work (outside the repo): `~/Documents/TestBuilderResource/APResources/` holds the official AP Central PDFs for 6 courses (index.md), `AP math curriculum outline.xlsx` (units/topics/objectives + her short subtopics, tools/ in that folder), and the first AP bank: `Bank folders/AP Precalculus bank folder` (2024–2026 FRQs 12 × 6 pts + CED samples 24 MC × 1 pt and 4 FRQ; also `AP Calculus bank folder`: 2023–2026 AB/BC FRQs 36 × 9 pts + CED samples 22 MC and 4 FRQ, field On exam; `AP Statistics bank folder`: 2023–2026 FRQs 24 × 4 pts + CED samples 24 MC and 4 FRQ (10 pts); unit/section = CED topic number, standard = objective code, cluster = AP question type) + bank file. Fixed in the app: `isTall` now adds `htmlInches(q.html)` (text length, `<br>`, picture height from the PNG header) to the answer space; > 7 in → `.long` (may break), so a tall first question no longer leaves page 1 blank.
- **2026-11-22**: released v0.23.1 (CI, Release, `:latest` = 0.23.1 checked). Her local site still needs the update; public site (James) still v0.20.1.
- **2026-11-23**: eMath Unit 6 (Quadrilaterals) converted: Assessment A and B (15 q, 44 pts each), Mid-Unit Quiz A (6, 20; no Form B), Unit Review (30; free response 2, 4 for proofs and parts). Mostly her Unit 7 (quadrilaterals; Polygon Angles, Parallelograms, Special Parallelograms, Trapezoids and Kites, Quadrilaterals proofs, coordinate quadrilaterals); midsegments Unit 6, rhombus/square lengths by Pythagoras and the triangle-inequality midsegment questions Unit 9 (last-unit rule), with Also uses. Fill-in proofs are Markdown tables with blank cells. `emath_lib.py` gained `cpic()` for picture answer choices (crops named `qNNcK.png`). Flagged in notes: Form A #14 key step 5 reason says CPCTC (should be Given). Boxes in `emath_u6{a,b,q,r}_boxes.json`. eMath bank file: 380 questions, 256 pictures, 17.3 MB. Next: Unit 7.
- **2026-11-23**: eMath Unit 7 (Dilations and Similarity) converted: Assessment A and B (13 q, 40 pts each), Mid-Unit Quiz A (6, 18; no Form B), Unit Review (36; free response 2, 4 for constructions, proofs and parts). Her units: dilations Unit 4 · Sec 5, similar triangles/proofs/side splitter Unit 8 (AA = Sec 2, SAS/SSS = Sec 3, Side Splitter = Sec 4), centroid Unit 6 · Sec 4, partitioning Unit 3 · Sec 5, altitude-to-hypotenuse Unit 9 · Sec 3, with Also uses. Dilation constructions use `notrim` crops. Flagged in answers: both Assessment proofs' keys write ≅ for ∼ (step 6); Review #31 text says AC = x + 3 but the diagram and key use AD; Review #34 asks about AM but means BM. Boxes in `emath_u7{a,b,q,r}_boxes.json`. eMath bank file: 448 questions, 305 pictures, 21.0 MB. Next: Unit 8.
- **2026-11-23**: eMath Unit 8 (Right Triangle Trigonometry) converted: Assessment A and B (15 q, 40 pts each), Unit Review (30; free response 2, 4 for parts and multi-step). The file named `Unit-8-Mid-Unit-Quiz.Form-A` is really the Unit 8 Exit Tickets (no Unit 8 quiz exists): converted as `Unit 8 Exit Tickets` (8 q, 2 each, ids qemu08exitNN). Her Unit 9 sections: special right triangles 2, tangent 5, sine/cosine 6 (a question using both → 6), cofunctions 7, inverse angles and area with trig 8 (msec); similar triangles Unit 8; rhombus/parallelogram questions Also use Unit 7. Tables (sine tables) are Markdown. Flagged: Form B #7 key writes tan(13°) = BA/15 (should be /12); Form B #14 key writes XZ·tan(21°) but uses sin. Boxes in `emath_u8{a,b,e,r}_boxes.json`. eMath bank file: 516 questions, 352 pictures, 25.2 MB. Next: Unit 9.
- **2026-11-23**: eMath Unit 9 (Circle Geometry) converted: Assessment A and B (13 q, 45 pts each), Mid-Unit Quiz A (8, 20; no Form B), Unit Review (40; free response 2, 4 for parts, proofs and multi-step). Her Unit 10 sections (tangents 1, constructing tangents 2, arcs 3, chords 4, inscribed angles/quadrilaterals 5, angles 6, segments 7, coordinate plane 8, equations 9); tangent-line slopes = Sec 8 with Also uses Unit 3 · Sec 5; trig/Pythagoras/altitude parts Also use Unit 9. `emath_lib.py` gained circle labels, `arcs()` (`~AB~` → arc over AB in questions, "arc AB" in answer text) and `picw()` (picture at its printed size). Flagged: Form B #1 asks for central angle ∠WZX (130°, choice 4) but the eMath key says (3) 65°: bank uses (4); Form B #3 key writes √72 for √108; Review #31 says tangent "at A and B" (means D) and key step 1 names NP and QR. Boxes in `emath_u9{a,b,q,r}_boxes.json`. eMath bank file: 590 questions, 413 pictures, 28.9 MB. Next: Unit 10.
- **2026-11-23**: eMath Unit 10 (Geometric Measurement and Modeling) converted: Assessment A and B (14 q, 43 pts each), Mid-Unit Quiz A (8, 22; no Form B), Unit Review (29; free response 4 each). Her Unit 11 sections (circumference/arc length 1, circles/sectors 2, polygon and composite area 3, cross sections/rotations 4, prisms/cylinders 5, pyramids 6, cones 7, spheres 8); density and composite solids get the section of the last solid used (msec); polygon areas by trig Also use Unit 9; dilation-area questions stay Unit 4 · Sec 5; grid perimeters Unit 1 · Sec 3. New labels in `emath_lib.py`. Flagged: Form B #11 key work says 717.1075 but answers 716 (716 with AC rounded, 717 unrounded: accept both); Review #19 key writes 84.45 oz for 85.45. Boxes in `emath_u10{a,b,q,r}_boxes.json`. eMath bank file: 655 questions, 458 pictures, 32.2 MB. Next: Unit 11 (if it exists).
- **2026-11-23**: eMath Geometry Midterm Form A converted (19 q, 50 pts; ids qemmidaNN, source "Midterm Form A #n"): each question labeled with her unit for its skill (Units 1–7 and 10). Flagged: #16(a) says "points B and C" (means Y and Z). `emprint.cjs` leaves the unit number blank for ids without one. eMath bank file: 674 questions, 468 pictures, 32.9 MB. All eMath Geometry files done except the two spiral reviews (skipped on purpose).
- **2026-11-23**: her Word requests: first page of each test/quiz version has its own header (course, Name/Date, title line + unit title, teacher/calculator/extended time, matching her Geometry Unit Exam template's header2) and footer (v. N); body paragraphs indent 0/0, spacing 0/0, line 1.15 (blank paragraphs between questions, each `<br>` line in a question its own paragraph on the question's tab stop); every math span is one Word equation (letters italic, words upright, x² real superscript). Word import strips leading tabs (choices starting with a tab). Checked in LibreOffice on a 12-question Geometry test. 1600 tests.
- **2026-11-23**: her follow-up: question numbers in Word are a real numbered list (`numbering.xml`, one abstractNum: %1. bold, ind 576/576; a `w:num` with `startOverride` per run of numbers, so each version and the bonus restart; `this.list`/`this.nums` in DocxWriter); other lines in a question keep a real left indent again (the indent→tab conversion is gone). Symbol bar: → and ∘ (`SYMS`, bigger glyph for ∘); LaTeX `UNI` ∘ = \circ; `bank-file.cjs` `\circ` → ∘ (`^\circ` → °). 1600 tests.
- **2026-11-23**: her report: GE Aug 2013 #36 (`081336ge`, GE2013-2014) showed r x-axis ž T7,5. ExamView 0x9e in equations = ∘ (every ž in all banks was a composition; normalize repairs saved ž → ∘); template 2,1 = subscript (was joined as plain text: log2x, an, 7C5). `repairTables` (re-import of a bank she has) now also fixes questions whose new version has `<sub>` and whose plain words match (edited ones kept). The bank folders/bank files from Common Core banks have the same lost subscripts (~110 Algebra questions, Geometry none): re-run `bank-folder.cjs` + `bank-file.cjs` for them (not done yet, her call). 1702 tests.
- **2026-11-23**: her requests before importing/deploying: (1) `commaSpace` (app.js, after `sanitize`): a space after commas in text, not in thousands (`\d,\d{3}`) unless a bracketed pair like (0,200); run by `sanitize`, `normalize` (html, choices, string answers) and `importBnks`; Word `omRuns` keeps the space. (2) BFW Stats & Prob with Applications 4e: 45 .bnk → one bank file `Bank files/BFW Stats Prob Applications 4e bank file.json` (1,473 q, AP Statistics course, unit/section from Learning Target, source = file + #, her fields Difficulty / Learning target / Thinking level; tools `Curriculum/tools/bfw_read.cjs` + `bfw_bank.cjs`). Reader fixes found on the way: equation code 3 + 0x17 = bar (x̄), 3 + 0x18 = hat (p̂, combining U+0302; Word m:acc, LaTeX \hat); open-response answers = a second text block at S+T (`block()` in bnk.js), HTML answers shown via `ansHtml`/`isHtmlAns` (sanitized), editor `#e-ans` is contenteditable when the answer is HTML. Two BFW quizzes copied to `tests/fixtures/private/`. 1834 tests. BFW topic = chapter title, subtopic = lesson title from her `Curriculum/CollegeStatisticsPacingGuide.xlsx` (copied to `tools/bfw_lessons.json`, 71 lessons; every question matched).
- **2026-11-23**: her OK: rebuilt the 13 Algebra bank folders + bank files (backup compared file by file: no label changed; 110 questions got subscripts/hats, comma spacing, 487 open questions got JMAP's written answers). `bank-folder.cjs` writes a rich answer as an `## Answer` section (LaTeX, pictures in images/examview/<name>-answer*.png; plain one-line answers stay `answer notes:`), p̂ → `\hat{p}`; `bank-file.cjs` reads `## Answer` back into q.answer (HTML) and `\hat`. bnk.js: 0x9c in an equation = ± (only one in all banks).
- **2026-11-23**: her OK: rebuilt the 5 Geometry bank folders + files the same way (backup compared: no label changed; 219 open questions got written answers; ExamView's ASCII `~` for "similar" is now `\sim` (LaTeX read `~` as a space, so △ABC ∼ △EDC lost its sign on review pages); ∘ → `\circ`; empty equations vanish instead of `$$` (the old `$$` cleanup glued `$\angle$$s$` into `\angles`)). Known gap: 3 questions whose ExamView equation can't be read (empty): GEOCCSS2014-2016 0815-09, GEOCCSS2017-2018 0818-24, GEOCCSS2023-2025 0624-20.
- **2026-11-23**: released v0.24.0 (CI, Release, image 0.24.0, `:latest` on her local site checked: healthz 0.24.0). Public site (James) still v0.20.1.

- **2026-11-23**: her request: consolidate banks, starting with Algebra I CC: `scripts/merge-banks.cjs` made `Bank files/Algebra1CC2013-2024 bank file.json` (948 q from the 5 AICCSS files). Her local server holds these banks from ExamView imports (other ids; checked read-only in the container DB), so opening it would have added 948 copies: `importBankData` now also matches by course + reference (`sameKey`, or course + type + plain text when no ref) when exactly one of hers and one in the file match (`crsN`/`fileC`, `usedH`). Her site has an older duplicate of the one no-ref question (AI 2013-2015 "What is the value of x… (x−2)/3 + 1/6 = 5/6", id qmwgzfdwvila9u without unit) that will stay in the old bank for her to delete. Needs a release to reach her site. 1835 tests.
- **2026-11-23**: released v0.25.0 (CI, Release green; her local site healthz 0.25.0). Public site (James) still v0.20.1.
- **2026-11-23**: merged the 4 GEOCCSS bank files into `Bank files/GeometryCC2014-2025 bank file.json` (875 q, fields JMAP topic/subtopic + Also uses); her site holds them from ExamView (0 shared ids, refs unique), tested: opening it on v0.25.0 updates 875, adds 0.
- **2026-11-23**: merged the 5 AIICCSS bank files into `Bank files/Algebra2CC2015-2026 bank file.json` (919 q). JMAP gives two different 2018-2019 questions ref 081924aii (black bears / inverse of x/(x+2)). Her site: the 2026 bank is there twice ("… (2)" = older import, no units: she should delete it first, or its 37 refs are ambiguous and the combined file adds the 2026 questions as new) and 2018-2019 has 224 (the 081924aii pair twice; 2 old copies will be left in that bank to delete).
- **2026-11-24**: her request: read her Geometry Unit 4 exam (`~/Documents/TestBuilderResource/Templates/`, Word + PDF) and write formatting rules: `EXAM-FORMAT.md`, with her answers. It overrides earlier choices for tests/quizzes (½-in margins 2026-11-15; 1.15 body and the teacher line on every copy 2026-11-23). No app change yet.
- **2026-11-24**: her go-ahead: built the exam layout (see Architecture notes) in preview, print, Word, LaTeX. Checked page by page with a copy of her Unit 4 structure and 19 GEO2024-2026 questions (print PDF, LibreOffice, pdfLaTeX, accommodated copy). Not checked in Microsoft Word itself. `labels` default is now lowerdot (saved courses keep theirs). Spotted: a GEO2024-2026 question prints "333 cm3" (lost superscript in the bank).
- **2026-11-24**: released v0.26.0 (CI, Release green; her local site healthz 0.26.0). Public site (James) still v0.20.1.
- **2026-11-24**: her request: fix "333 cm3" and check her banks. Cause: `bnk.js` never read text styles (1,480 superscript/subscript runs in 102 banks). Fixed (old vs new: 336 questions, only <sup>/<sub> added), `repairTables` also repairs superscripts, answers, and keeps her pictures. Rebuilt the BFW bank file (285 questions), 17 Regents bank folders + files, and the 3 combined files; compared with a backup: no labels or words changed. The 13 Algebra folders also got the equation-gluing fix made for Geometry on 2026-11-23 (100+ written answers). `bfw_read.cjs` path updated (she moved the BFW .bnk files to ExamView banks). Her site needs the bank files opened again; not released yet.
- **2026-11-24**: her OK: Greek letters and blank equations. Bigger than expected: font -10 (Greek) was read as Latin (π → p in almost every bank) and a wrong object-table match left ~2,500 equations/pictures blank, mostly written answers (2,066 questions). Both fixed plus primes (3+0x10/0x11), ▱, web links; reader warnings 519 → 14; old vs new on 102 banks: 2,751 questions changed, nothing lost. `repairTables` (re-import) now fixes Greek, primes, blanks, scripts where the words are unchanged. Rebuilt all 18 Regents folders/files, the 3 combined files and BFW; compared with a backup (no labels changed, 0 blank equations left). The seven known-blank questions are all filled from ExamView itself. Not released yet.
- **2026-11-24**: released v0.27.0 (CI, Release green; her local site healthz 0.27.0). Public site (James) still v0.20.1.
- **2026-11-24**: merged the 2 Next Gen Algebra I bank files into `Bank files/Algebra1NG2023-2027 bank file.json` (250 q: 5 fall 2023 samples + June 2024–June 2026, 35 each; fields JMAP topic/subtopic; no shared ids, refs or texts). Tested on v0.27.0: over the ExamView imports or the 2 bank files it updates 250, adds 0. Her own site not checked or changed.
- **2026-11-25**: the user's request: rules to draw all bank pictures in LaTeX as SVG. `IMAGE-RULES.md` draft 1: all 2,922 different pictures sorted by eye into 35 types (2,509 drawable, 339 typed math/tables, 22 calculator screens, 39 scenes, 13 photos), style measured from the vector data of the 80 Regents PDFs, 56 trial pictures beside the originals (`~/Documents/TestBuilderResource/Picture trial/`), SVG traced through the app (kept by `sanitize`, print, bank files; server upload refused, Word/LaTeX at 96 dpi). `tests/pictures.test.cjs` (skipped without TeX Live). No app change, no picture replaced.
- **2026-11-25**: the user's decisions: label font is each user's setting (Arial, Century Schoolbook, Times), every picture at exam size (replaces a first pick of Arial at today's width). `pictures.sty` draws per `\picfont`, `\V{}` marks letters, `picture-merge.py` puts the three fonts in one SVG shown by `:target` (tried in Chrome only). Trial redrawn in all three fonts. The app setting itself is not built (section 6).
- **2026-11-25**: the user's OK: GEO2024-2026 drawn (88 of 105, 79 converted from the exam PDFs' vector data; see `IMAGE-RULES.md` section 3), waiting for review in `Picture trial/GEO2024-2026/`. `picture-svg.sh` also takes a folder of single pictures. Nothing in the bank replaced.
- **2026-11-25**: the user's changes to GEO2024-2026: 0126-15 arrows, 0625-22 one point P, π always in Times (`pictures.sty`). `picture-svg.sh` refuses two lines in one arrowed `\draw`.
- **2026-11-25**: the user approved the 88 GEO2024-2026 pictures. Nothing replaced in the bank or app; 6 decisions left in `IMAGE-RULES.md` section 7.
- **2026-11-25**: the user chose app changes first: **Picture labels** setting (Page style), SVG pictures stored by the server (sandbox CSP), moved by sync, kept by Picture…, 300 dpi in Word/LaTeX, sized from the SVG. Left for the replacement step: `bank-folder.cjs` keeping SVGs, a trial bank + backup. Not released.
- **2026-11-25**: GEO2024-2026 picture trial bank file (course "Picture trial", ids + `pt`, refs + `-trial`: without new refs, opening it in Geometry updated all 148 real questions by course + ref). Checked: adds 148, changes 0; trial test PDFs in the three label fonts. See `IMAGE-RULES.md` section 3.
- **2026-11-25**: `bank-folder.cjs` keeps `images/<name>.svg` (drawn pictures) on re-runs, width from the SVG. Tried on a copy of the GEO2024-2026 folder: 88 kept, no other line changed. Her real bank folder untouched.
- **2026-11-25**: released v0.28.0 (CI, Release, image 0.28.0 green; `:latest` = 0.28.0 checked). Pushed over HTTPS (SSH timed out). Her local site not updated by the agent (her rule for this session). Public site (James) still v0.20.1.
- **2026-11-25**: the user's request: draw the next bank. Algebra I Next Generation (AI2023-2025 + AI2026-2027): 61 of 68 pictures converted from the exam PDFs (54 match 95%+, the rest explained), 7 tables and 20 answer pictures not drawn; review PDF in `Picture trial/Algebra I NG/`, tools in `Picture trial/tools/algebra1/`. What the converter learned: `IMAGE-RULES.md` section 3. Nothing in the banks replaced.
- **2026-11-25**: the user's Algebra I NG changes: open dot in 0125-24-4, stray y under h(x)/f(x) (0825-27, 0626-26), 0626-31 grid attached to its axes, and 0624-14, 0125-16, 0625-19 split into four pictures each (one per choice I–IV / A–D). 0625-12 was already whole in the new drawing (the bank's cut is cut off). 70 SVGs now.
- **2026-11-25**: the user approved the 70 Algebra I NG pictures. Nothing replaced in the banks.
- **2026-11-25**: the user's request: put the approved pictures in the banks. Trial first in `Picture trial/Replace/` (copies of GEO2024-2026, AI2023-2025, AI2026-2027 folders + their bank files): SVGs in `images/`, 0825-18 table as `images/<name>.md`, 0825-09 as four drawn tables (her choice) (bank-folder.cjs/bank-file.cjs learned `.md` tables and `-1…-4.svg` four-part pictures), choice tables (0625-23-3, 0126-13) drawn instead (Word/LaTeX can't hold a table in a choice). App: adjacent pictures print in one row (`.q-row`, four two by two, examQt), `htmlInches` counts them as rows, `.pt .q-grid` never breaks. Checked: opening the new files over the old updates 88 + 46 and adds 0; trial test in print, Word (LibreOffice), LaTeX. Found, not fixed: 0625-23 choice 2 lost its minus (−2x² + 8x), 0825-09 has a stray · after the question.
- **2026-11-25**: her OK: replaced. Backup of the 3 folders + `GEO2024-2026EXAMs`/`Algebra1NG2023-2027` bank files + the 2 AI Archive files in `~/Documents/TestBuilderResource/Backups/2026-11-25 before drawn pictures/`; the trial versions copied in (identical); opening the new files over the backup updates 88 + 46, adds 0. Not released: v0.28.0 shows the four-part pictures stacked; the next release puts them in rows.
- **2026-11-25**: released v0.29.0 (CI, Release, image green; `:latest` = 0.29.0 checked). Her site: update, then open the two new bank files.
- **2026-11-25**: the user's request: draw the next bank. Algebra II NG (AII2025-2027): 13 of 13 question/choice pictures (11 from the June 2026 PDF, 2 Fall 2025 samples by hand), review PDF in `Picture trial/Algebra II NG/`, tools in `Picture trial/tools/algebra2/`; converter learned the symbol font (π μ σ), question picture + picture choices, raw curve points. Waiting for review; nothing replaced.
- **2026-11-25**: her Algebra II changes: 0626-13 doubled x/y, 0626-28 μ σ in Times (`pictures.sty`: π μ σ always Times), 0626-36 tick not an arrowhead. The fixes also correct 9 approved Algebra I pictures already in the banks (before/after: `Picture trial/Algebra I NG/Algebra I fixes.pdf`); bank update waits for her OK.
- **2026-11-25**: her OK: Algebra II NG pictures approved (not in the bank yet); the 9 fixed Algebra I pictures are in the AI bank folders, Archive files and `Algebra1NG2023-2027 bank file.json` (only 062513, 062519, 012607 changed; backup `Backups/2026-11-25 before Algebra I fixes/`). Her site needs that bank file opened again.
- **2026-11-25**: her OK: Algebra II NG pictures in `AII2025-2027EXAMs bank folder` + bank file (9 questions changed, pictures only; opening it over the old adds 0, updates 9; trial test `Picture trial/Algebra II NG/Trial test - Algebra II.pdf`). Backup `Backups/2026-11-25 before Algebra II pictures/`. All three current Regents banks (Geometry, Algebra I, Algebra II NG) now have drawn pictures.
- **2026-11-25**: the user's choice: AP banks next. Round 1: 21 of 62 converted (`Picture trial/AP/`, tools `Picture trial/tools/ap/`); labels in the 2025-26 AP PDFs are outlines (kept as drawn); 37 are images in the PDFs (hand drawing, round 2), 4 scenes kept. Waiting for review.
- **2026-11-25**: her AP changes done: apc25-4 title below (AP grids now drawn line by line, no plane), apcced-21 raindrop (circle/ellipse only when the arcs really lie on one), st26-6a/6b grids attached and square legend, stray question text left out. Updated `Picture trial/AP/AP pictures.pdf`; waiting for her review; round 2 (37 hand-drawn) not started.
- **2026-11-26**: AP round 2: the 37 raster-only AP pictures drawn by hand (formulas from the questions, else measured off the 300 dpi bank pictures; tools `Picture trial/tools/ap/hand.py`, `h_*.py`). All 58 drawable AP pictures in `Picture trial/AP/AP pictures.pdf`, waiting for her review; 4 scenes kept; nothing in the banks replaced.
- **2026-11-26**: her AP change: st26-5 b arrow spans the whole Football column (was stopping at the h line). Review PDF updated; waiting for her review.
- **2026-11-26**: her OK: the 58 AP pictures are in the 3 AP bank folders (SVG beside the PNG, width from the SVG = exam size) and the 3 AP bank files (rebuilt with `bank-file.cjs`; 46 questions changed, pictures only; opening them over the old adds 0). Backup `Backups/2026-11-26 before AP pictures/`; trial `Picture trial/AP/Trial test - AP.pdf`. Her site needs the 3 AP bank files opened.
- **2026-11-25**: the user made the 6 decisions (section 7): start font Arial, BFW keeps its colors, typed math/tables become text, handwritten answer scans kept for now, calculator screens redrawn, older ExamView banks later.
- **2026-11-26**: her request: one current rule list for converting .bnk files and PDFs → `~/Documents/TestBuilderResource/CONVERSION-RULES.md` (from AGENTS, `IMAGE-RULES.md` and the other chats; newer rules win). Her answers: bank files named `<Course>_<Framework>_<Years> bank file.json` (bank names inside unchanged), pictures cut first and drawn later, eMath Algebra 1 and 2 next. Master brought up to date with the picture-rules branch and pushed. New chat "Convert to JSON" started.
- **2026-11-26**: Convert to JSON chat, eMath N-Gen Algebra (her answers: skip Spiral Reviews and Exit Tickets; one Private bank per course, files `Algebra1_NG_eMath` / `Algebra2_NG_eMath`; new subtopics only after her OK). Sample: Algebra 1 Unit 1 (Assessments A, B, Quizzes A, B, C, Unit Review: 83 questions, 2 pictures) in `Bank folders/eMath N-Gen Algebra 1 bank folder` + `Bank files/Algebra1_NG_eMath bank file.json`, review PDFs printed from the app, labels in `Curriculum/eMath Algebra 1 Unit 1 labels - review.xlsx` (6 new subtopics waiting for her OK). Tools `ema1_lib.py`, `ema1_u01.py`, `ema1_sheet.py`; `emath_lib.write` takes a folder and section map, `emprint.cjs` takes COURSE/UNIT. Nothing in the repo or her site changed.
- **2026-11-26**: her OK on the 6 new Algebra 1 subtopics (now in `a1vocab.py`/`unitsec.py`). eMath Algebra 1 Unit 2 converted (Assessments A, B, C, Quizzes A, B, C, Unit Review: 97 questions, 5 pictures; bank file now 180 questions). Form C's student copy prints Form A's figure: the key's figure is used and flagged. One more new subtopic waiting for her OK (tell an equation from an expression). Kept outside the repo.
- **2026-11-26**: her OK on "tell an equation from an expression". eMath Algebra 1 Unit 3 converted (Assessments A, B, Quizzes A, B, C, Unit Review: 77 questions, 34 pictures; bank file 257 questions, 41 pictures). Fixed: words inside `\text{}` lose their spaces in the app, so set-builder words and units are written outside the math (Unit 2 area units too). Two new subtopics waiting for her OK (find key features of a function; use set and interval notation). Kept outside the repo.
- **2026-11-26**: her OK on the two Unit 3 subtopics. eMath Algebra 1 Unit 4 converted (Assessments A, B, Quizzes A, B, C, Unit Review: 82 questions, 37 pictures incl. answer-choice graphs; bank file 339 questions, 78 pictures). Piecewise rules written inline (the app can't draw \\begin{cases}); her map bullets saved in `Curriculum/tools/a1map.json`. New subtopic "find the slope of a line" waiting for her OK. Kept outside the repo.
- **2026-11-26**: her OK on "find the slope of a line"; her request: the app should draw the piecewise brace later (Backlog). eMath Algebra 1 Unit 5 converted (Assessments A, B, Quizzes A, B, C, Unit Review: 76 questions, 21 pictures; bank file 415 questions, 99 pictures). New subtopic waiting for her OK: Systems › decide whether a point is a solution. Kept outside the repo.
- **2026-11-26**: her OK on Systems › decide whether a point is a solution. eMath Algebra 1 Unit 6 converted (Assessments A, B, Quizzes A, B, C, Unit Review: 81 questions, 10 pictures incl. Review #14's choice tables; bank file 496 questions, 109 pictures). Two new subtopics waiting for her OK. Kept outside the repo.
- **2026-11-26**: her OK on the two Unit 6 subtopics (write an exponential function from points, a table, or a graph 6 · 3; apply a percent increase or decrease 6 · 5). eMath Algebra 1 Unit 7 (Polynomials) converted (Assessments A, B, Quizzes A, B, C, Unit Review: 87 questions, 4 pictures; bank file 583 questions, 113 pictures). No new subtopics. Kept outside the repo.
- **2026-11-26**: eMath Algebra 1 Unit 8 (Quadratic Functions) converted (Assessments A, B, Quizzes A, B, C, Unit Review: 90 questions, 21 pictures; bank file 673 questions, 134 pictures). Labels split between her Unit 8 (graphs, vertex) and Unit 9 (solving, nonlinear systems). New subtopic waiting for her OK: Solving Quadratic Equations › write a quadratic equation for a situation. Kept outside the repo.
- **2026-11-26**: her OK on "write a quadratic equation for a situation". eMath Algebra 1 Unit 9 (Roots and Irrational Numbers) converted (Assessments A, B, Quizzes A, B, C, Unit Review: 80 questions, 6 pictures; bank file 753 questions, 140 pictures). Labels split between her Unit 1 (numbers, radicals) and Unit 9 (square roots, completing the square, quadratic formula). No new subtopics. Kept outside the repo.
- **2026-11-26**: eMath Algebra 1 Unit 10 (Functions and Their Transformations) converted (Assessments A, B, Quizzes A, B, C, Unit Review: 70 questions, 53 pictures; bank file 823 questions, 193 pictures, 17.4 MB). Her Unit 10 (absolute value, square root, transformations) and Unit 8 · 3 (vertex form). No new subtopics. Kept outside the repo.
- **2026-11-26**: eMath Algebra 1 Unit 11 (Statistics) converted (Assessments A, B, Quizzes A, B, C, Unit Review: 62 questions, 31 pictures; bank file 885 questions, 224 pictures, 20.3 MB). Two new subtopics waiting for her OK (tell a statistical question; interpret and use a line of best fit). Midterm and Final next. Kept outside the repo.
- **2026-11-26**: her OK on the two Unit 11 subtopics. eMath Algebra 1 Midterm Form A (22 q, 50 pts) and Final Form A (50 q, 100 pts) converted, each question labeled with her unit for its skill; bank file 957 questions, 253 pictures, 22.3 MB. All of eMath N-Gen Algebra 1 is done; Algebra 2 next. Kept outside the repo.
- **2026-11-26**: eMath Algebra 2 started (her answer: Unit 1 "Essential Review" questions with Algebra 1 skills keep the Algebra 1 topic, unit/section blank; Algebra 2 map lines saved in `Curriculum/tools/a2map.json`). Unit 1 converted (Assessments A, B, Quizzes A, B, Unit Review: 70 questions, no pictures) into `Bank folders/eMath N-Gen Algebra 2 bank folder` + `Bank files/Algebra2_NG_eMath bank file.json` (Private, course Algebra 2). Tools `ema2_lib.py`, `ema2_u01.py`. Kept outside the repo.
- **2026-11-27**: eMath Algebra 2 Unit 2 (Functions) converted (Assessments A, B, Quizzes A, B, Unit Review: 67 questions, 33 pictures; Algebra 2 bank file 137 questions). No new subtopics. Kept outside the repo.
- **2026-11-27**: eMath Algebra 2 Unit 3 (Linear Functions) converted (Assessments A, B, Quizzes A, B, Unit Review: 65 questions, 9 pictures; Algebra 2 bank file 202 questions). No new subtopics (Algebra 1 linear subtopics at her Algebra 2 1 · 3, regression 11 · 7). Kept outside the repo.
- **2026-11-27**: eMath Algebra 2 Unit 4 (Exponential Functions) converted (Assessments A, B, Quizzes A, B, Unit Review: 71 questions, 5 pictures; Algebra 2 bank file 273 questions). eMath prints /45 on both Assessments but the question points add to 42 (flagged to her). `bank-file.cjs`: `\sqrt[3]{x}` → raised 3 before √ (the app has no root index); test in pictures.test.cjs. Kept outside the repo.
- **2026-11-27**: eMath Algebra 2 Unit 5 (Logarithmic Functions) converted (Assessments A, B, Quizzes A, B, Unit Review: 77 questions, 7 pictures; Algebra 2 bank file 350 questions). New subtopic waiting for her OK: Logarithms › use properties of logarithms (6 · 5). Kept outside the repo.
- **2026-11-27**: her OK on Logarithms › use properties of logarithms. eMath Algebra 2 Unit 6 (Sequences and Series) converted (Assessments A, B, Quizzes A, B, Unit Review: 70 questions, 2 pictures; Algebra 2 bank file 420 questions). New subtopic waiting for her OK: Sequences and Series › find the sum of an arithmetic series (8 · 2). `bank-file.cjs`: `\sum` → ∑ (limits as sub/sup), `\cdots` → ⋯; test in pictures.test.cjs. Kept outside the repo.
- **2026-11-27**: her OK on Sequences and Series › find the sum of an arithmetic series. eMath Algebra 2 Unit 7 (Quadratic Functions and Equations) converted (Assessments A, B, Quizzes A, B, Unit Review: 79 questions, 3 pictures; Algebra 2 bank file 499 questions). New subtopic waiting for her OK: Regression › write a quadratic regression equation (11 · 7). Kept outside the repo.
- **2026-11-27**: her OK on Regression › write a quadratic regression equation. eMath Algebra 2 Unit 8 (Transformations of Functions) converted (Assessments A, B, Quiz A, Unit Review: 45 questions, 11 pictures; Algebra 2 bank file 544 questions). No new subtopics. Kept outside the repo.
- **2026-11-27**: eMath Algebra 2 Unit 9 (Radicals and Complex Numbers) converted (Assessments A, B, Quiz A, Unit Review: 71 questions, 10 pictures; Algebra 2 bank file 615 questions). Assessments print /45 but points add to 44 (flagged). New subtopic waiting for her OK: Radicals and Rational Exponents › graph a radical function (5 · 3). Kept outside the repo.
- **2026-11-27**: her OK on Radicals and Rational Exponents › graph a radical function. eMath Algebra 2 Unit 10 (Polynomial and Rational Functions) converted (Assessments A, B, Quiz A, Unit Review: 80 questions, 8 pictures; Algebra 2 bank file 695 questions). No new subtopics. Kept outside the repo.
- **2026-11-27**: eMath Algebra 2 Unit 11 (Trigonometric Functions) converted (Assessments A, B, Quiz A, Unit Review: 80 questions, 17 pictures; Algebra 2 bank file 775 questions). Her Unit 9. No new subtopics. `bank-file.cjs`: \sec \csc \cot as function names. Kept outside the repo.
- **2026-11-27**: eMath Algebra 2 Unit 12 (Probability) converted (Assessments A, B, Quiz A, Unit Review: 43 questions, 6 pictures; Algebra 2 bank file 818 questions). Her Unit 10. New subtopic waiting for her OK: Probability › find a probability from a sample space (10 · 1). Kept outside the repo.
- **2026-11-27**: her OK on Probability › find a probability from a sample space. eMath Algebra 2 Unit 13 (Statistics) converted (Assessments A, B, Quiz A, Unit Review: 50 questions, 9 pictures; Algebra 2 bank file 868 questions). All 13 Algebra 2 units done; Midterm next (no Final in her folder). Two new subtopics waiting for her OK (decide whether a normal model fits 11 · 1; identify a type of variability 11 · 2). Kept outside the repo.
- **2026-11-27**: her OK on the two Unit 13 subtopics. eMath Algebra 2 Midterm Form A converted (22 q, 50 pts, 3 pictures); Algebra 2 bank file 890 questions, 123 pictures, 11.0 MB. All of eMath N-Gen Algebra 2 is done (no Final in her folder). Kept outside the repo.
- **2026-11-27**: her request: Precalculus topics for her three courses (Precalculus, Precalculus Honors, Precalculus AP) from their curricula; unit/section from list order when not stated. Draft `Curriculum/tools/pcvocab.py` + review workbook `Curriculum/Precalculus topics - all three courses.xlsx` (179 subtopics, 31 topics, 141 new; shared skills worded alike, Algebra 1/2 words reused). Honors "VII. Derivatives" = Unit 13 (her answer, list order). Waiting on her review. Kept outside the repo.
- **2026-11-27**: she approved the Precalculus topics. AP Precalculus bank folder + `PreCalculus_AP bank file.json` relabeled with them (`pcvocab.ap_label`, also used by `APResources/tools/ap_precalc_*.py`): only topic/subtopic changed on 40 questions, ids kept (backup `Backups/2026-11-27 before AP Precalculus relabel/`). Her site needs that bank file opened again. Kept outside the repo.
- **2026-11-27**: her choice: Passwater AP Precalculus materials next. Sample converted: Unit 1 Test 1.1–1.6 Polynomial Functions (21 MC + 2 FRQs, 33 pts, 15 pictures) → `Bank folders/Passwater AP Precalculus bank folder` + `Bank files/PreCalculus_AP_Passwater bank file.json` (Private, course AP Precalculus), review PDFs printed from the app. Tools `Curriculum/tools/pw_lib.py`, `pw_u1test16.py`. The student copy is newer than the key (Q5 changed; answer still A). Waiting for her review. Kept outside the repo.
- **2026-11-27**: her OK on the Passwater sample. All of Passwater Unit 1 Assessments converted: Test 1.7–1.11, Practice Test 1.7–1.11, Quizzes 1.1–1.3 and 1.12–1.14, ten HW Quizzes, Unit 1 AP-style Exam (MC + FRQ); bank file `PreCalculus_AP_Passwater bank file.json` 198 questions, 94 pictures, 20.6 MB; review PDFs (test + key per file) in the bank folder. Tools `pw_u1test111.py`, `pw_u1prac111.py`, `pw_u1quiz13.py`, `pw_u1quiz1214.py`, `pw_u1hw.py`, `pw_u1exam.py` (+ boxes). Next: Unit 2. Kept outside the repo.
- **2026-11-27**: Passwater Unit 2 Assessments converted: Tests 2.1–2.6 and 2.1–2.12, Quizzes 2.7–2.9 and 2.13–2.15, eleven HW Quizzes (186 questions); bank file `PreCalculus_AP_Passwater bank file.json` now 384 questions, 150 pictures, 28.5 MB; review PDFs in the bank folder. Tools `pw_u2test16.py`, `pw_u2test112.py`, `pw_u2quiz79.py`, `pw_u2quiz1315.py`, `pw_u2hw.py` (+ boxes). Next: Unit 3. Kept outside the repo.
- **2026-11-27**: Passwater Unit 3 Assessments converted (no Unit 3 test exists): seven quizzes (3.1, 3.6, 3.6–3.7, 3.8 A/B/C, 3.10; 65 q) and eight HW quizzes (41 q); bank file `PreCalculus_AP_Passwater bank file.json` now 490 questions, 192 pictures, 39.4 MB; review PDFs in the bank folder. Tools `pw_u3quiz.py`, `pw_u3hw.py` (+ boxes). Unit 4 Assessments folder is empty; AP Exam Prep next. Kept outside the repo.
- **2026-11-27**: Passwater AP Exam Prep: Mock Exam 1 and the Feb 2025 practice exam converted (44 questions each: 40 MC + 4 FRQs, CED codes from their keys); bank file `PreCalculus_AP_Passwater bank file.json` now 578 questions, 243 pictures, 46.7 MB; review PDFs in the bank folder. Tools `pw_mock1.py`, `pw_feb25.py` (+ boxes). Left: AP Exam Review and Prep Materials (3-Peat quizzes, FRQ task models, MC practice). Kept outside the repo.
- **2026-11-27**: Passwater "Multiple Choice AP Style Problems" Units 1–3 converted (484 questions, 258 pictures) into a second Private bank file, `PreCalculus_AP_Passwater_MCQReview bank file.json` (71 MB, folder `Passwater AP Precalculus MCQ review bank folder`, same bank name); the main Passwater file stays 578 questions, 46.7 MB. Tools `pw_mcq.py`, `pw_mcq1–3.py` (+ answers, boxes). Review PDFs per unit in the review folder. Left: FRQ Task Models, Daily 3-Peat quizzes. Kept outside the repo.
- **2026-11-27**: Passwater FRQ Task Models converted (FRQ 1 A–M, FRQ 2 A–L, FRQ 3 A–P, FRQ 4 A–H: 49 six-point questions, 38 pictures) into the main Passwater bank file, now 627 questions, 281 pictures, 55.4 MB; review PDFs per FRQ type in the bank folder. Tool `pw_frqtm.py` (+ boxes). Left in Passwater: Daily 3-Peat quizzes, FRQ targeted practice, review notes. Kept outside the repo.
- **2026-11-27**: Passwater Daily 3-Peat Review Quizzes A–T converted (60 MC, 3 per quiz, difficulty in notes) into the MCQ review bank file, now 544 questions, 290 pictures, 74.1 MB. Tool `pw_3peat.py` (+ key, boxes). B and F read from their Word files (B's PDF is damaged, F has none). Left in Passwater: FRQ targeted practice, review notes. Kept outside the repo.
- **2026-11-28**: Plan 5 written with her (14 changes sorted into 4 releases; course: option A, sort old questions into courses + Course filter). Release 1 built: Create Document, teacher/calculator on every copy, one time line, filter order, Needs attention on Question bank only, review/lesson test margins, no MC row fill, (a)(b)(c) parts from `a.` on every document, hidden fields. 2,058 tests. Not released.
- **2026-11-28**: Plan 5 data step (Convert to JSON chat): `scripts/pics-after.cjs` (used by `bank-folder.cjs`, `bank-file.cjs`; self-check + test in pictures.test.cjs) moved pictures after the text in all 15 bank files (1,380 questions) and 33 bank folders (1,448; folders rebuilt give the same places and words); "shown above"/"figure above" after the picture → "below" (her choice, 144 questions); JMAP topic/subtopic `hidden: true` (bank-file, merge-banks keep it). Left in place (her list `Bank files/Pictures left in place - please check.xlsx`, 65): two pictures with words between 39 and picture inside a sentence 16 (her choice: leave), 10 Passwater graph + table side by side (her choice: leave). Opening each new file over the old in a fresh app: adds 0, updates = changed. Backup `Backups/2026-11-28 before pictures after text/`. Her site needs the files opened after the release.
- **2026-11-28**: her request before the release: bank files are `<bank>_Bank.json`; opening one names the bank after the file (`fileBank` in `importBankData`, overrides the file's `bank`), `bankFileName` adds `_Bank` (a name ending in "bank" survives the round trip), `bank-file.cjs`/`merge-banks.cjs` name the bank after their output file. CONVERSION-RULES section 3 updated. 2,060 tests. Not released.
- **2026-11-28**: released v0.30.0 (CI, Release green; her local site healthz 0.30.0). She opens the 15 `*_Bank.json` files again (not Archive). Public site (James) still v0.20.1.
- **2026-11-28**: her OK on the old-bank subtopics (12 Algebra 2/Trig, 6 Geometry) and her rule "PreCC" in pre-Common Core bank names. `Curriculum/tools/old_apply.py` wrote labels, units and per-question courses (her Plan 5 release 2 rule; her site's course names, `Precalculus/AP/Honors`) into the 7 folders; `bank-file.cjs` reads `courses:` per question (test in pictures.test.cjs). `Bank files/Algebra2Trig_PreCC_2009-2017_Bank.json` (702: 430 Algebra 2, 150 also Precalculus, 122 Precalculus only) and `Geometry_PreCC_2008-2016_Bank.json` (836; 20 also Algebra 1). Her site read-only: Geometry updates 834, adds 2 (two June 2012 questions share ref 061211ge); Algebra 2/Trig adds 702. Backup `Backups/2026-11-28 before PreCC labels/`. Next: Integrated Algebra, Math A, Math B, Sequential.
- **2026-11-28**: Plan 5 release 2 built: Course filter on 1 Pick questions and Browse banks (this course / another / Any course), colleagues' public banks in Browse banks by their own course. 2,061 tests. Not released.
- **2026-11-28**: released v0.31.0 (CI, Release green; her local site healthz 0.31.0). Public site (James) still v0.20.1.
- **2026-11-28**: Integrated Algebra (Convert to JSON chat): the 5 IA ExamView banks → bank folders (975 questions; pictures cut from the IA exam PDFs) and `Bank files/IntegratedAlgebra_PreCC_2007-2016_Bank.json`; labels `Curriculum/tools/iavocab.py` (9 new subtopics waiting for her OK), courses/units by `old_apply.py ia`; review workbook `Curriculum/Integrated Algebra 2007-2016 topics - all questions.xlsx`. Not on her site (opening adds 975). Found: ExamView text in the Symbol font (π read as ð, × as ´) isn't mapped by `bnk.js`; fixed by hand in 5 IA questions.
- **2026-11-28**: her letter/dot rules: dots 3 pt across (`DOT`, `pictures.sty` \point); letters 9 pt (middle) with no dot, 5 pt white space with a dot; direction = eMath's, nearest 15° (`_edirs`: letters as compact ink apart from lines, eMath's point found by sliding nearby lines or by its dot), turning 15° when blocked. All eMath Geometry pictures redrawn; review PDF redone.
- **2026-11-28**: her OK on the 9 Integrated Algebra subtopics. Math A (Convert to JSON chat): 5 ExamView banks → bank folders (1,114 questions, pictures cut from the 2002–2009 exam PDFs) and `Bank files/MathA_PreCC_1998-2009_Bank.json`; labels `Curriculum/tools/mavocab.py` (9 new subtopics waiting for her OK). Fixed: refs from the 1990s (0699…) were read as 2099 (`parseRef` in app.js, `bank-folder.cjs` `yyyy`); `bank-folder.cjs` matches MATH A banks to MATHEMATICS A covers and reads titles like "2003-2004, 2009". 2,061 tests.
- **2026-11-28**: her OK on the 9 Math A subtopics. Math B (Convert to JSON chat): 5 ExamView banks → bank folders (986 questions, pictures cut from the 2002–2010 PDFs) and `Bank files/MathB_PreCC_1999-2010_Bank.json`; labels `Curriculum/tools/mbvocab.py` (2 new subtopics waiting for her OK). Old-Geometry skills in none of her lists (logic, locus, solids) now go to Geometry, not the bank's course (Math A file rebuilt). No repo code changed.
- **2026-11-28**: Plan 5 release 3 built: drag a whole part (test parts, review sections, lesson sections) in 2 Set up › Questions, parts renumber; bimodal without choices acts as short answer. 2,064 tests. Not released.
- **2026-11-28**: her OK on the 2 Math B subtopics. Sequential III (Convert to JSON chat): 12 ExamView banks → bank folders and `Bank files/SequentialIII_PreCC_1980-2004_Bank.json` (2,265 questions, ExamView pictures; no new subtopics). `bank-folder.cjs` matches SEQUENTIAL III banks to COURSE III covers. All the older ExamView folders are converted.
- **2026-11-28**: released v0.32.0 (CI, Release green; her local site healthz 0.32.0). Public site (James) still v0.20.1.
- **2026-11-28**: Plan 5 release 4 built: picture size (page + per question), two columns for reviews and lessons. Trial review and lesson checked in preview, print PDF, Word (LibreOffice, Times copy) and LaTeX: same questions on the same pages and columns (LaTeX drifts by a question on one lesson page). 2,068 tests. Not released.
- **2026-11-28**: released v0.33.0 (CI, Release green; her local site healthz 0.33.0); Plan 5 done. Public site (James) still v0.20.1.
- **2026-11-28**: her request: **Topics** on the rail (own place, not a sub-tab of Import & backup): topics and subtopics by unit and section with questions, points, and On this document; subtopic opens Pick with its filters. Checked with her Geometry NG bank. 2,069 tests. Not released.
- **2026-11-28**: her change to Topics: NG questions and All questions columns; points count only Next Generation questions (bank name with `_NG_`).
- **2026-11-28**: released v0.34.0 (CI, Release green; her local site healthz 0.34.0). SSH to github.com timed out; pushed over HTTPS. Public site (James) still v0.20.1.
- **2026-11-28**: her change to Topics: columns NG questions, NG points, All questions, On document; **On document** menu (`refDocs`, `ui.refDoc`) picks the document being made or any saved test of that course.
- **2026-11-28**: her rule: NG only for Regents courses (`regentsCourse`: Algebra 1, Geometry, Algebra 2, Geometry/Algebra 2 Advanced, Algebra 2/Precalculus Advanced; I/II accepted); other courses show Questions + Points of all. Topics columns fit their text, counts centered.
- **2026-11-28**: released v0.34.1 (CI, Release green; her local site healthz 0.34.1); pushed over HTTPS. Public site (James) still v0.20.1.
- **2026-11-28**: her requests: courses in alphabetical order everywhere (`sortCourses` keeps `state.courses` sorted: normalize, add, rename, restore). Google Sheet **Topics by Course** in her Drive (About tab + one tab per course, Notes column; Regents tabs add **NG exam questions** = Algebra1_NG_2023-2027, Geometry_NG_2024-2026, Algebra2_NG_2025-2027 only, since NG banks also hold eMath) built read-only from her site's database. 2,070 tests. Not released.
- **2026-11-28**: her change: Topics uses the top course picker (`state.course`), no `#refCrs`/`ui.refCrs`; On document lists that course's documents only.
- **2026-11-28**: released v0.34.2 (CI, Release green; her local site healthz 0.34.2); pushed over HTTPS. Public site (James) still v0.20.1.
- **2026-11-28**: her Algebra 1 notes on the Google Sheet "Topics by Course" (Convert to JSON chat): 157 questions relabeled (unit/section; 3 "solve a polynomial equation" → "solve by factoring") in `Algebra1_CC_2013-2024_Bank.json` (60), `MathA_PreCC_1998-2009_Bank.json` (82), `MathB_PreCC_1999-2010_Bank.json` (15); per question in `Curriculum/tools/a1notes.json` + `a1notes_apply.py` (re-run after any relabel). Her answers: Math B questions shared with Algebra 2/Precalculus and the direct-variation / stem-and-leaf ones unchanged. AICCSS folders got back 116 sections only the bank file had. Fresh-app check: adds 0, updates 60/82/15. 25 CC questions her site matches by reference keep their unit when the file has none (app rule): she clears them with Change these…. Backup `Backups/2026-11-28 before Algebra 1 notes/`.
- **2026-11-28**: her rule for Regents courses (Convert to JSON chat): bank files can carry `exact: [courses]` (`merge-banks.cjs`/`bank-file.cjs --exact "Algebra 1,Algebra 2,…"`): `importBankData` then removes those courses from a question the file doesn't give them, adds the file's courses to her list, and doesn't keep her unit/section (blank clears). Test in tools.test.cjs. Her rule: current-course banks (CC, NG exams, eMath) keep their course; old banks go to the course whose NG list has the skill; standards never used or changed; skills not in the list → a similar NG skill or course "Old Regents topics"; every Geometry question also in Geometry/Algebra 2 Advanced; Algebra 2 split into the two Advanced courses waits for her curriculum guides. Algebra 1 review workbook `Curriculum/Algebra 1 NG labels - review.xlsx` (366 questions; tool `Curriculum/tools/a1ng_sheet.py`); nothing applied yet.
- **2026-11-28**: her OK: Algebra 1 step of the NG rule applied (366 questions: 79 change course to Algebra 1, 35 to a similar NG skill, 252 to course "Old Regents topics"; `Curriculum/tools/a1ng.json` + `ng_apply.py`). 7 bank files marked exact: Algebra1_CC_2013-2024, Algebra2Trig_PreCC, Geometry_PreCC, IntegratedAlgebra_PreCC, MathA_PreCC, MathB_PreCC, SequentialIII_PreCC ("Precalculus/AP/Honors" → her "Precalculus 11"). Fresh-app check: adds 0, every question's courses/unit/section equal the file's after opening. She opens them after the next release. Backup `Backups/2026-11-28 before Algebra 1 NG rule/`.
- **2026-11-28**: her OK: Geometry step of the NG rule applied (`Curriculum/tools/geong.json`, `ng_sheet.py Geometry`, `ng_apply.py`): every Geometry question also in Geometry/Algebra 2 Advanced, 243 old-skill questions (65 to a similar NG skill, 178 to Old Regents topics), 29 Algebra 2/Trig questions to Geometry, 62 unit/section moves. Bank files marked exact now also Geometry_CC_2014-2025, Geometry_NG_2024-2026, Geometry_NG_eMathInstruction (10 in all with the Algebra 1 step). Fresh-app check: adds 0, courses/unit/section equal the file's. Backup `Backups/2026-11-28 before Geometry NG rule/`. Algebra 2 waits for her Advanced curriculum guides.
- **2026-11-28**: her answer "units per course": `q.places {course:{unit,section}}` (normalize keeps only that shape); `pl(q,c)` is the place in course c (default `state.course`), used by `unitsOf`, `uniq`, `matches`, search, card tag, sort, Browse banks, needs, Topics (`topicRows`), `getF`/`setF` (Change these… writes the course's own place), the editor (`ed._pc`/`ed._def`). Test in tools.test.cjs. For Geometry/Algebra 2 Advanced (its map numbers units differently). Algebra 2 step review workbook `Curriculum/Algebra 2 NG labels - review.xlsx` (`ng_sheet.py "Algebra 2"`; Advanced maps in `Curriculum/`) waits for her OK.
- **2026-11-29**: her OK: Algebra 2 step of the NG rule applied (`Curriculum/tools/a2ng.json`, `ng_apply.py`): every Algebra 2 question also in Algebra 2/Precalculus Advanced; Advanced-only skills moved there (204 G/A2 Adv, 146 A2/PC Adv), 175 to Old Regents topics, 81 to a similar NG skill, 517 unit/section moves. Every Geometry question has its Geometry/Algebra 2 Advanced unit as `places` (3,471; folder line `unit in <course>:`, read by `bank-file.cjs`, test in pictures.test.cjs). 13 exact bank files now (+ Algebra2_CC, Algebra2_NG_2025-2027, Algebra2_NG_eMath). Fresh-app check: adds 0, courses/unit/section/places equal the file's. Backup `Backups/2026-11-29 before Algebra 2 NG rule/`.
- **2026-11-29**: released v0.35.0 (CI, Release green; her local site healthz 0.35.0). She opens the 13 exact bank files next. Public site (James) still v0.20.1.
- **2026-11-29**: her request: the August 2026 Regents exams (no ExamView bank yet) typed from the exam PDFs into their own bank folders (`GEO2026Aug`, `AI2026Aug`, `AII2026Aug`; `Curriculum/tools/rg_lib.py` + `rg_<exam>.py`): Geometry 35 q (scoring key + rating guide), Algebra 1 35 q, Algebra 2 36 q (rating guides only: MC answers worked out, marked in notes). NG labels and courses, clusters from the rating guides. Added to `Geometry_NG_2024-2026` (183), `Algebra1_NG_2023-2027` (285), `Algebra2_NG_2025-2027` (83) with merge-banks; fresh-app check: adds 35/35/36, the rest unchanged. Review PDFs in each folder. Backup `Backups/2026-11-29 before August 2026 exams/`. CONVERSION-RULES 10e.
- **2026-11-29**: her Review Word settings (compared side by side with Test/Quiz, her keep/change/new list): single spacing, test header line, Name/Date + title in the page 1 header, Word numbering, a. b. c. d. lists (one per line, 2 × 2, four across), reference under the first line; fixed the repeated "Short/Extended Response Questions" heading and (a) parts on their own line. Checked in LibreOffice (Times copy). 2,073 tests. Not released.
- **2026-11-29**: released v0.35.1 (CI, Release green; pushed over HTTPS). Her local site updated after she opened Docker Desktop (healthz 0.35.1). Public site (James) still v0.20.1.
- **2026-11-29**: her request: Geometry CC 0116-33 (`qmwptupmd5brn6`) proof table typed as a Statements/Reasons table like 0818-32 (was the ExamView picture 0116-33-2); folder, `GEOCCSS2014-2016` Archive file and `Geometry_CC_2014-2025_Bank.json` (only that question's html changed). Backup `Backups/2026-11-29 before 0116-33 proof table/`. Her site needs that bank file opened again.
- **2026-11-29**: her request: **Points** filter in More filters between Type and Month (`MORE_F`, `#fpts`, `ui.points`). Difficulty next: rules for Regents questions first (only BFW has a difficulty from its source: Easy/Moderate/Difficult). 2,074 tests. Not released.
- **2026-11-29**: difficulty for Regents questions (her rules): 24 NYSED technical reports (2014–2024) in `Regents exams/Technical reports/` give each question's share of students earning credit (51 exams, 1,850 questions, all matched by ref). Rule 1: thirds among the same kind (MC / written) on its own exam (Jan/Aug takers score far lower than June); rule 2 (no report): place in its part, in thirds (agrees 67% MC, 45% written). Review workbook `Curriculum/Regents difficulty - review.xlsx` (12 Regents banks, 11,171 questions); tools `Curriculum/tools/difficulty/`. Waiting for her review; then a built-in Difficulty field + filter (BFW's moves in). No bank changed.
- **2026-11-29**: her rule (via the main chat): Difficulty where the NYSED technical-report rating and the place-in-part rule agree: 1,100 questions (Algebra1_CC 359, Algebra1_NG 21, Geometry_CC 419, Algebra2_CC 301) get her own field **Difficulty** (same label as BFW, not hidden; folder line `Difficulty:`), written by `Curriculum/tools/difficulty/apply_difficulty.py` into the folders, the 4 bank files and 14 Archive files. Fresh-app check: adds 0, only Difficulty changes. CONVERSION-RULES 10f. Backup `Backups/2026-11-29 before Difficulty/`. Her site needs the 4 bank files opened again.
- **2026-11-29**: difficulty, next steps: the 1,100 questions where report and place agree are in 4 bank files (her own field **Difficulty**, same label as BFW; Convert to JSON chat). Review file now has only the 748 disagreements. Subtopic test (`subtopic_test.py`, leave-one-out on 1,850 measured): subtopic alone 44%, place 59%, consistent subtopics (31, 70%+ one level) + place nudged 0.3 toward the subtopic average 61%. Rule 3 sheet for the 8,028 place-only questions: `Curriculum/Regents difficulty (place only) - review.xlsx` (`place_sheet.py` → `place-rule3.json`). Waiting for her review.
- **2026-11-29**: her choices: the 748 disagreements keep NYSED's level, Rule 3 applied only where the reason is Consistent subtopic or Place + subtopic (1,157); `apply_step2.py` → `apply-step2.json` sent to the Convert to JSON chat. App: a field labeled Difficulty (`difRank`, `xSel` in `moreFilters`) shows right after Points, Easy/Moderate/Difficult order. 2,075 tests.
- **2026-11-29**: released v0.36.0 (CI, Release green; her local site healthz 0.36.0). Public site (James) still v0.20.1.
- **2026-11-29**: Difficulty step 2 (her words: keep NYSED's level for the 748, then Rule 3 "consistent subtopic" and "place + subtopic" for the rest): `apply-step2.json` (1,905) written on top of step 1 by `apply_difficulty.py` into 55 folders, 12 bank files, 50 Archive files: 3,005 questions now have Difficulty. Checked: only Difficulty changed, step 1 levels kept, exact kept; fresh-app check adds 0. Noticed: opening an exact file again moves a non-exact course (Precalculus 11) to the front of `courses` (also with the unchanged file; app quirk, not fixed). CONVERSION-RULES 10f. Backup `Backups/2026-11-29 before Difficulty step 2/`. Her site needs the 12 Regents bank files opened again.
- **2026-11-29**: difficulty step 2 applied by the Convert to JSON chat (3,005 Regents questions in 12 bank files; checked against `apply-agree.json` + `apply-step2.json`). eMath draft (`emath_test.py`): eMath's question order doesn't follow difficulty (Regents does), so no place rule; rules = consistent subtopic, else subtopic average + MC length (0.7/0.3) or written points (0.8/0.2) in thirds (46% / 51% vs NYSED on Regents); unmeasured subtopics blank. Review `Curriculum/eMath difficulty - review.xlsx` (`emath_sheet.py`: 2,521 questions, 1,554 rated, 967 blank). Waiting for her review.
- **2026-11-30**: her report: pictures missing on her public site (Firefox, test@example.com). The questions there pointed at `http://127.0.0.1:8080/storage/...` (her Mac's site): banks saved as bank files (or a backup) on her local site keep that site's picture addresses, and sync only moves `data:` pictures. Fix: `embedPics` puts picture-storage pictures into saved bank files as base64 data URLs (folder picked first: the picker needs the click); a full backup with pictures would be ~260 MB, so backups still keep addresses. Her repair today: open the bank files from `~/Documents/TestBuilderResource/Bank files/` on the public site (exact compare → updated, sync hosts the pictures). 2,076 tests.
- **2026-11-30**: her OK: the full cure. Sync copies pictures stored on another site into this one (from that site, or the same picture already here under another account); server reads a picture name from any folder and allows other sites to read pictures; answers' pictures hosted too. Questions pointing at her Mac (127.0.0.1) can't be copied from the public site: re-opening the bank files repairs them.
- **2026-11-30**: released v0.37.0 (CI, Release green; her local site healthz 0.37.0). Public site (James) runs v0.36.0: it needs v0.37.0, then she opens the bank files from her Drive folder there.
- **2026-11-30**: Korpis World AP Calculus (her choice: everything, two Private banks AB and BC, typed as text; Convert to JSON chat): AB Review 01–14, the 25 numbered AB sheets (answers worked out, repeats kept once) and Peterson AB Practice Test 1 are in `Bank folders/Korpis AP Calculus AB bank folder` + `Bank files/Calculus_AB_Korpis_Bank.json` (482 questions, 129 pictures, 11.4 MB); review PDFs per sheet. Writer `Curriculum/tools/kp_lib.py` + `kp_*.py`. CONVERSION-RULES 10g. Left: 6 AB practice exams, all of BC. Kept outside the repo.
- **2026-11-30**: Korpis World AP Calculus AB finished (Convert to JSON chat): the 8 prep-book practice exams added (Peterson 1 and 2, Cliffs, Princeton 2011 and 2012, 5 Steps, Pearson 2007, My Max Score; 51 questions each, book keys checked, errors fixed with notes). `Bank files/Calculus_AB_Korpis_Bank.json` 839 questions, 228 pictures; fresh-app check adds 839. Scanned CCITT PDFs need Ghostscript: `Curriculum/tools/gscrop.py`. BC next. Kept outside the repo.
- **2026-12-01**: Korpis World AP Calculus BC finished (Convert to JSON chat): all 44 BC PDFs → `Bank folders/Korpis AP Calculus BC bank folder` + `Bank files/Calculus_BC_Korpis_Bank.json` (620 questions, 126 pictures, 9.4 MB; AB questions on the BC Reviews reused with `ab()` in `kp_lib.py`, her two-bank choice). Book key errors fixed with notes; sheets without keys worked out. Fresh-app check adds 620, no MC without an answer. CONVERSION-RULES 10g. Kept outside the repo.
- **2026-12-01**: her Algebra 2 August 2026 scoring key (`algtwo-82026-sk`): all 24 multiple-choice answers worked out earlier match it; the "worked out" notes removed from `AII2026AugEXAMs bank folder` and `Algebra2_NG_2025-2027_Bank.json` (only those notes changed). Backup `Backups/2026-12-01 before Algebra 2 Aug scoring key/`. Her site needs that bank file opened again. Algebra 1 August still waits for its key.
- **2026-12-01**: her Algebra 1 August 2026 scoring key (`algone-82026-sk`): all 24 worked-out multiple-choice answers match; notes removed from `AI2026AugEXAMs bank folder` and `Algebra1_NG_2023-2027_Bank.json` (only those notes changed). Backup `Backups/2026-12-01 before Algebra 1 Aug scoring key/`. Her site needs that bank file opened again.
