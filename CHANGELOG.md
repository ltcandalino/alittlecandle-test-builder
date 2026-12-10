# Changelog

All notable changes to ALittleCandleTestBuilder are listed here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/).

## [Unreleased]

### Changed
- **By topic is tidier.** The column names stay at the top while you scroll. A topic's name shows once, on its first subtopic, instead of on every row. The "Adding … questions" bar now sits at the bottom of the screen, so the table no longer jumps while you type a number. **On document** lists the document you have open once, marked "open now".

## [0.45.2] - 2026-12-06

### Fixed
- **Documents: the ⋯ menu (Rename, Duplicate, Delete) can be seen again.** It was hidden by the table's frame. Every ⋯ menu now also closes with Esc or a click elsewhere.
- **Unit # and Quarter # come from the document's name.** A document named "Unit 4 Exam" starts with Unit # 4, so the title line prints "Unit 4 Exam". The gray sample numbers in the Quarter #, Unit #, Section #, Week # and Day # boxes are gone, so an empty box no longer looks filled in.
- **Plainer words.** Bank names show NG, CC and PreCC as Next Gen, Common Core and pre-Common Core (the files keep their names). Browse banks shows the bank's name the same way as everywhere else. Part directions, the Courses page, the Import page and Help now describe today's buttons: the course is chosen when you start a document or with **Change** on the document line, and bank files open on **Banks**.
- **Small layout fixes.** By topic no longer shows an empty purple strip before you type how many questions you want. On 3 Print, the What will print card and the Preview have space between them again. On 2 Set up › Document there is one next step, **Review & print**, instead of two buttons that did the same thing.

## [0.45.1] - 2026-12-06

### Fixed
- **Opening a bank file also clears older copies in its own bank.** Older copies of the same questions left in that bank (for example an earlier College Statistics bank file, or a Regents question whose exam reference the file has since corrected) are replaced by the file's copy, the same way as copies in ExamView banks. Questions the file doesn't have stay.

## [0.45.0] - 2026-12-06

### Changed
- **Opening a bank file replaces your ExamView banks.** A bank file can name the ExamView banks it was made from; opening it removes your copies of its questions from those banks (same exam reference and most of the same words). Saved documents switch to the file's copy, and your notes and own fields move over. Questions the file doesn't have stay, and the message names them. Undo puts everything back.

### Removed
- The **ExamView banks** card on Import & backup: bank files replace `.bnk` files.

## [0.44.0] - 2026-12-06

### Added
- A question can also have its own **topic and subtopic** in one course, the same way it can have its own unit and section. College Statistics questions from the BFW bank can show Math Medic names in College Statistics and College Board names in AP Statistics. Filters, By topic, the question card, the editor and Change these… use the names of the course you're in.

### Fixed
- By topic: **Next Gen questions** and **Next Gen points** count only Next Generation Regents banks (a bank name with both NG and Regents, like *Geometry_NG_Regents_2024-2026*). eMath and other NG banks no longer count.

## [0.43.1] - 2026-12-02

### Fixed
- Opening an updated bank file no longer makes a public bank private again: questions you already have stay public or private as you set them.

## [0.43.0] - 2026-12-02

### Added
- **Documents** at the top of the rail: start a new document with a name, course and type (Test, Quiz, Review, Lesson), blank or as a copy of one you have. Below it, **Your documents** lists them all with course, type, questions, last change and print date; click a name to open one, or Rename, Duplicate and Delete from its ⋯ menu.
- A line at the top of 1 Pick questions, 2 Set up and 3 Print shows the document you're working on (like *Unit 4 Exam · Geometry · Test*), with **Change** and **New document**.

### Changed
- Every document is saved as you work: Save changes and Save as new are gone (Duplicate makes a copy). A printed document still keeps its questions as printed.
- The course and type are changed only with **Change** on the document line: the menus on 2 Set up › Document and By topic are gone. 3 Print › Saved documents moved to Documents.
- 1 Pick questions shows your document's course; the Course menu is now a tick box, **Include other courses**.
- A document in progress from an older version becomes one of your documents.

## [0.42.2] - 2026-12-02

### Fixed
- Opening a bank file that names a course you don't have (for example "AP Calculus" when yours is "AP Calculus AB") now says so, and how many questions went into the document's course instead.

## [0.42.1] - 2026-12-02

### Fixed
- Banks: **Team banks** and **Shared with you** sit side by side at equal width, each half of **Your banks**; bank names in a team bank's list read easier.

## [0.42.0] - 2026-12-02

### Changed
- **Banks** replaces Question bank and Your banks: one page lists every bank (yours, shared with you, team banks) with its courses and question count, and a **Course** menu to show one course's banks. Click a bank's name to see and change its questions; **All questions** opens them all for clean-up and changes across banks.
- **The course is part of the document.** The course menu at the top is gone: choose the course on **2 Set up › Document** (or **By topic**). Changing it keeps the document's questions and settings. **Saved documents** lists every course's; opening one brings its course back. **Import** has its own **Put new questions in** course menu.
- Each course's unfinished document from older versions becomes a saved document (unless it was already saved), so nothing is lost.

## [0.41.0] - 2026-12-01

### Changed
- Filters: **unit, section, topic and subtopic** stay on the page; everything else comes from **+ Add a filter**, which lists only the filters that have more than one choice in your course (**Show all filters** puts them all out). A filter you've set shows as a chip; taking it off puts it back in the menu. Menus say **Any unit**, **Any type**, **Any difficulty**…
- Bank names read easier: *Geometry_NG_2024-2026* shows as *Geometry NG 2024–2026* (the bank and its files keep the real name). By topic says **Next Gen** instead of NG.
- The pop-up message (with **Undo**) shows at the top right, out of the way, and goes away sooner.
- Accommodated-copy settings are greyed out while the copy is off. The **Also in** course tag has a light solid border.

### Added
- A **Skip to content** link for keyboard users: press Tab once on any page.

## [0.40.0] - 2026-12-01

### Changed
- **2 Set up** has two tabs instead of six: **Questions** and **Document**. On Document, Versions, Spacing, Accommodations, Page style and Part directions fold open and closed, and each says in one line what it's set to when closed. Opening one moves the preview to what it changes (Accommodations shows the accommodated copy, Spacing the first written question). The lines on 3 Print open their section.
- 2 Set up › Questions: each question shows two lines of its text; a question with pictures has a **⋯** menu for its picture size. **✕** has Undo.
- The app says **quiz**, **review** or **lesson** instead of "test" when that's what you're making ("12 on the quiz", "Take off the review"). **Saved tests** is now **Saved documents**.

### Removed
- Bonus questions. A question marked bonus in an older version prints in its place and counts like any other.

## [0.39.1] - 2026-12-01

### Fixed
- Version 0.39.0 didn't open (a typo in the Help text stopped the whole app). Building the app now stops on a typo like that.

## [0.39.0] - 2026-12-01

### Changed
- Faster picking on **1 Pick questions**: each question is one short row (its first two lines, a small picture, unit and section, subtopic, points, difficulty), so about a dozen fit on a screen. Click a row to see the whole question on the right; tick its box, press Space or use the button above it to put it on your document. ↑ ↓ move between rows, Enter opens the editor.
- A bar along the bottom of 1 Pick questions shows what's on your document so far: questions, points, multiple choice and written, with **Next: 2 Set up**.
- **Topics** moved from the rail into 1 Pick questions as its first tab, **By topic**. Each subtopic has a **How many?** box: type how many questions you want, see the count and points at the top, and **Add these questions** picks them at random from the ones not on your document yet (with Undo).

### Fixed
- ExamView questions keep their bold, italic and underlined words (*nearest tenth*, **not**, italic letters like *x* and *H*₀). Before, only superscripts and subscripts were read. To fix a bank you already imported, import the same `.bnk` file again: questions whose words you haven't changed get their styles back, everything else you changed stays.

## [0.38.0] - 2026-12-01

### Changed
- Answer keys look like a Regents scoring key: multiple-choice and true/false answers in a grid at the top, written answers below in a two-column table (number, answer). Points, unit, standard and exam are a small italic line under each answer instead of their own columns, so the answer has the full width. Word and LaTeX keys used five equal columns, which squeezed the answer into 1½ inches and stretched the key over many pages; a 35-question Geometry key is now 2 pages in print, Word and LaTeX.

## [0.37.0] - 2026-11-30

### Fixed
- Saved bank files carry their pictures inside the file, so a bank saved on one site (like the one on your own computer) shows its pictures when opened on another. Before, they pointed back at the first site and showed as empty boxes there.
- Questions whose pictures are stored on another site (from a backup or bank file saved there) get those pictures copied to this site when they sync, so they show here too. The copy comes from the other site, or from the same picture already on this site. Pictures inside written answers are now moved to picture storage too.

## [0.36.0] - 2026-11-29

### Added
- **Points** filter under More filters, between Type and Month.
- **Difficulty** filter right after Points, listed Easy, Moderate, Difficult. It comes from the bank files: Regents questions get Easy / Moderate / Difficult from NYSED's own results (how many students earned credit on each question) or, where there are none, from the question's place on the exam and its subtopic. College Statistics already had one.

## [0.35.1] - 2026-11-29

### Changed
- **Reviews in Word** look more like tests: single spacing; page 1's header has the course on the test's header line, then Name and Date, then the review's title centered; question numbers are Word's own numbering in borderless tables like a test's; answer choices are always Word's own a. b. c. d. list (one per line, 2 × 2 or four across); the small gray reference sits at the right just under the question's first line, above any picture. Pages after the first keep the review's own header.

### Fixed
- A review in Word no longer repeats "Short/Extended Response Questions" at the top of later pages, and parts like (a) stay on the same line as their words.

## [0.35.0] - 2026-11-29

### Added
- A question can have its own unit and section in one course (for Geometry/Algebra 2 Advanced, whose units are numbered differently from Geometry). Filters, Topics, the question card, the editor and Change these… use the unit of the course you're in.

### Changed
- Bank files made for you that sort questions into courses (Next Generation labels for Regents courses) now have the final word: opening one moves a question out of a course it no longer belongs to and clears a unit or section the file leaves blank. Other bank files still only add courses and keep your units.

## [0.34.2] - 2026-11-28

### Changed
- Courses are listed in alphabetical order in every course menu (the course picker at the top, the Course filter, the editor, Courses).
- **Topics** shows the course chosen in the course picker at the top; its own Course menu is gone, so the On document list always matches the course.

## [0.34.1] - 2026-11-28

### Changed
- **Topics**: columns in the order NG questions, NG points, All questions, On document. The **On document** menu counts the document you're making or any saved document of that course. The Next Generation columns are only for the Regents courses (Algebra 1, Geometry, Algebra 2, Geometry/Algebra 2 Advanced, Algebra 2/Precalculus Advanced); other courses show **Questions** and **Points** for all their questions. Columns fit their text; section and counts are centered.

## [0.34.0] - 2026-11-28

### Added
- **Topics** on the rail (under Question bank): every topic and subtopic of a course, by unit and section, with how many questions your banks have for each (Next Generation banks, the ones named …_NG_…, and all banks), the points of the Next Generation questions, and how many are on the document you're making. Pick another course from its menu. Click a subtopic to see its questions on 1 Pick questions.

## [0.33.0] - 2026-11-28

### Added
- **Picture size** on Page style: **Large** (the size the picture has now, the default), **Medium** (75%) or **Small** (50%) for the whole document, and a **Pictures** menu on each question with pictures in 2 Set up › Questions to change just that one. Your bank questions don't change. A smaller picture after words starts its own line.
- **Columns** on Page style for reviews and lessons: **2 columns** fills the left column, then the right, then the next page. Pictures and tables shrink to fit the column; a table too wide for a column spans both. Preview, print, Word and LaTeX break the pages in the same places. The accommodated copy stays in one column.

## [0.32.0] - 2026-11-28

### Added
- **Move a whole part** on 2 Set up › Questions: drag the ⠿ handle on a part's heading (or click it and press ↑ ↓) to move all its questions at once: a Test's Part I–IV, a Review's Open response / Multiple choice, a Lesson's Warm Up / Examples / Practice. Parts are numbered again by where they print (the part moved first becomes Part I) and question numbers follow. Each document keeps its own order; Undo puts it back. On a Lesson, Notes and the Essential Concept move with the Examples, the Success Criteria with the Practice.

### Changed
- A **bimodal** question printed **without choices** now counts as short answer: it goes in the short-answer part of a test, uses the Short answer spacing, and shows **SA** in 2 Set up › Questions. It stays bimodal in your bank.

### Fixed
- Questions from 1990s Regents exams (Math A, Sequential) show their year as 1999, not 2099 (a reference like 069912 is June 1999 #12). `scripts/bank-folder.cjs` writes those years too, and finds the Math A exam PDFs (their covers say MATHEMATICS A) and the Sequential III ones (COURSE III).

## [0.31.0] - 2026-11-28

### Added
- **Course** filter on 1 Pick questions, right after Search (and on Browse banks): it starts on the document's course; pick another of your courses or **Any course** to find questions from older banks that fit several courses, and put them on the document. A question from another course shows that course's name on its card, and stays on the test when you switch courses.
- **Browse banks** shows every bank a colleague made public, on its own card ("Shared by …"), for the course they put it in, without ticking a course first. The Course filter narrows them too.

## [0.30.0] - 2026-11-28

### Added
- **Print teacher and calculator on every copy** (2 Set up › Document, tests and quizzes): off to begin with, they print on the accommodated copy only.
- Opening a bank file names the bank after the file: `Algebra1_CC_2013-2024_Bank.json` becomes the bank **Algebra1_CC_2013-2024** (questions you have from it move into that bank, as with a combined bank file). **Save all as files…** names each file `<bank>_Bank.json`, so saving and opening again keeps the name. `scripts/bank-file.cjs` and `scripts/merge-banks.cjs` write `<bank>_Bank.json` too.
- Your own fields can be **hidden** (Question bank › Your fields › Hide): the values stay in questions, backups and bank files, but the field shows nowhere in the app (no filter, not in the editor, Change these… or the cards). A bank file can mark a field hidden.

### Changed
- The rail heading says **Create Document** (was "Make a test").
- The accommodated copy always prints the time line **1.5x/2.0x/_____ mins. left**; the Time accommodation menu is gone.
- Search filters in a new order: Search, Unit, Section, Topic, Subtopic; under More filters Type, Month, Year, Cluster, Standard, Bank, Source and your own fields. **Needs attention** is a Question bank filter only (not on 1 Pick questions).
- Reviews and lessons have the test margins: 1 inch at the top and bottom, ¾ inch at the sides (were ½ inch), on paper and in Word and LaTeX. Answer keys keep ½ inch.
- The review's **Multiple Choice Questions** row has no fill (was light purple).
- Parts of a question written **a.**, **b.** (as in the BFW Statistics bank), **a)** or **(a)** print as bold **(a)**, **(b)** on reviews and lessons too, not only on tests and quizzes.
- Bank tools: pictures go **after the question text** (inside a part, after that part's text; answer choices untouched). New `scripts/pics-after.cjs`, used by `bank-folder.cjs` and `bank-file.cjs`; text after the picture that says "shown above" or "the figure above" now says "below"; a picture inside a sentence, two pictures with words between them, or a picture next to a table that stays are left where they are. `bank-file.cjs` and `merge-banks.cjs` mark **JMAP topic** and **JMAP subtopic** hidden.
- `scripts/bank-file.cjs`: a question file can list its own courses (`courses: [Algebra 2, Precalculus/AP/Honors]`), so old banks can be sorted into today's courses.
- `scripts/bank-file.cjs`: a root with an index (`\sqrt[3]{x}`) is written as a small raised 3 before the root sign (it was left as LaTeX text); `\sec`, `\csc`, `\cot` are written as words; `\sum` and `\cdots` become ∑ (limits as small sub- and superscripts) and ⋯.

## [0.29.0] - 2026-11-25

### Changed
- Tests and quizzes: pictures right next to each other in a question print together in one centered row (four that don't fit in one row go two by two), in print, Word and LaTeX, and the page breaks count them as one row; tables in questions never break across a page.

### Added
- `scripts/bank-folder.cjs`: a picture of four choices drawn as four (`images/<name>-1.svg` … `-4.svg`) and a table written in Markdown (`images/<name>.md`) are used in place of the old picture; `scripts/bank-file.cjs` turns such a table into a real table.

## [0.28.0] - 2026-11-25

### Added
- Draft rules for drawing the banks' pictures in LaTeX as SVG (`IMAGE-RULES.md`, `scripts/pictures.sty`, `scripts/picture-svg.sh`), each SVG with the labels in Arial, Century Schoolbook and Times. The app itself hasn't changed.
- **Picture labels** on 2 Set up › Page style: the font of the letters in drawn (SVG) pictures, Arial, Century Schoolbook or Times, on screen, in print and in Word and LaTeX downloads.
- Drawn (SVG) pictures: the server stores them (never able to run scripts), sync moves them to picture storage, the Picture… button keeps them sharp, and Word and LaTeX downloads draw them at 300 dots per inch.
- `scripts/bank-folder.cjs` keeps a drawn picture saved as `images/<name>.svg` in a bank folder instead of cutting the picture again.

## [0.27.0] - 2026-11-24

### Fixed
- **ExamView banks: Greek letters are Greek.** π came in as p (2p for 2π), θ as q, μ as m, χ² as c², σ as s in almost every bank.
- **ExamView banks: equations and pictures that came in blank are read**, in question text, answer choices and written answers (for example "If , what is the value of x?"). Prime marks in equations (A′, A″) and the parallelogram sign ▱ are kept too.
- ExamView banks: superscripts and subscripts typed in plain text are kept (cm³, H₀, Q₁, the 16ᵗʰ term). They came in as cm3, H0, Q1, 16th before. Units like ft2 and in3 become ft², in³ even when ExamView has a plain digit. Importing the same `.bnk` again fixes all of this in questions whose words you haven't changed, and keeps your labels and pictures.
- Word downloads: an exponent on a unit (cm³) is a plain superscript, not an equation with an empty box.

## [0.26.0] - 2026-11-24

### Changed
- **Tests and quizzes follow your exam format** (measured from your Unit 4 exam; the rules are in `EXAM-FORMAT.md`), in the preview, on paper, and in Word and LaTeX downloads: 1-inch top and bottom and ¾-inch side margins; single-spaced questions; multiple choice and open response in tables without borders; choices four across, two by two or one under another; a picture beside sentence choices when it's small and square, otherwise centered; credits like [2] right under the question's words; (a), (b), (c) parts in bold and indented; unit title in bold; the work-space box in the right margin of every multiple-choice page; the score box (___/33) in the bottom right corner of the last page; bonus questions without numbers. Reviews, lessons and answer keys look as before.
- **Teacher, calculator and time print on the accommodated copy only.**
- Triangles print as Δ on tests, quizzes and their keys (△ in the bank, reviews and lessons).
- Answer choices in Word downloads are real Word lettered lists. New courses start with a. b. c. d. labels; courses you already use keep theirs.

### Added
- **Start each part on a new page** (2 Set up › Page style), on to begin with.
- Word import reads choices beside a picture and choices numbered (1) (2) (3) (4) as a Word list.

### Fixed
- Points like (6, 6) no longer split across two lines on tests.

## [0.25.0] - 2026-11-23

### Changed
- **Opening a bank file that combines banks moves your questions into it** instead of adding copies: a question you already have is found by its exam reference (or its exact text when it has none) in the same course, even when its bank has another name. Only one-to-one matches count.

## [0.24.0] - 2026-11-23

### Changed
- **Coordinates and lists are written with a space after the comma**: (2, −1), {1, 2, 3}, [60, 90]. Big numbers like 25,000 keep their comma. Questions you already have change when the app opens; imports and the editor do it too.
- **Word downloads look like your Word exam template.** On tests and quizzes, the first page of each version has its own header (course name, Name and Date, the title line with the unit title, and teacher, calculator and extended time) and its own footer with the version number (v. 1, v. 2). Every paragraph of the test is indent 0" left and right, spacing 0 before and after, line spacing multiple 1.15; space between questions is an empty line you can delete or add to.
- **Question numbers in Word downloads use Word's numbering**, so the second line of a long question lines up with the question text, not the margin. Each version starts again at 1, and so do bonus questions.
- **All math in Word downloads is a Word equation** (Equation editor), not just segment and arc marks, fractions and square roots: x² is a real superscript and words like sin or cm stay upright.

### Added
- ExamView banks: written-response answers (worked solutions, with their pictures, math and tables) come in as the answer key notes. They show on the bank card, in the answer key and in the editor, where an answer with pictures is an editable box like the question box.
- ExamView banks: x̄ (x-bar) and p̂ (p-hat) are read; before they came in as plain x and p.
- Two symbol buttons in the question editor: the right arrow → and the composition symbol ∘ (f ∘ g). Bank folders' `\circ` is now ∘ (`^\circ` stays the degree sign).

### Fixed
- ExamView banks: ± inside an equation came in as œ (one Algebra II answer: 750 ± 2(20)).
- ExamView banks: the composition sign ∘ (f ∘ g, r with y-axis ∘ T) came in as ž; questions you already have are fixed when the app opens.
- ExamView banks: subscripts (log₂x, aₙ, ₇C₅, r with x-axis under it, T₇,₅) came in as plain text, about 1,800 of them in the old and new banks. Import a bank you already have again to fix them: only questions whose words you haven't changed are updated, and nothing is copied.
- Word import ignores tabs at the start of a line, so answer choices that start with a tab come in as choices.

## [0.23.1] - 2026-11-22

### Fixed
- A tall first question (long text and a big picture, like an AP free-response question) no longer leaves page 1 blank: questions whose text, pictures and answer space together are taller than about 7 inches may now continue onto the next page.

## [0.23.0] - 2026-11-22

### Changed
- **Search filters narrow each other.** Pick Unit 4 and the Section, Topic, Standard and More filters menus list only what Unit 4's questions have (no Section 8). The choice you already made always stays listed.

## [0.22.0] - 2026-11-21

### Added
- **A question can be in several units.** Type them with commas, like `10, 11`. The Unit filter and **Browse banks** show the question under each unit, and its card says **Units 10, 11**.

## [0.21.0] - 2026-11-21

### Changed
- **Opening a bank file of a bank you already have** now takes the file's topic, subtopic and standards (for example the new Geometry, Algebra I and Algebra II topics). Your unit, section, notes and your own fields are still kept.

## [0.20.1] - 2026-11-20

### Fixed
- ExamView's script letter ℓ ("line ℓ", "p = 2ℓ + 2w") showed as “ª”. New imports read it correctly, and questions already in your banks are fixed when the app opens.
- PDF import missed questions on pages where a graph's labels or a table sat further left than the question numbers (for example Algebra I January 2019 found only 3 of 37 questions).

## [0.20.0] - 2026-11-20

### Changed
- **Bank files update the questions you already have:** a question in a bank file with the same bank and exam reference (like 062502geo) as one of yours, for example from importing the ExamView file, is updated in place instead of added again. It keeps your units, sections and other details, and your saved tests still find it.

## [0.19.0] - 2026-11-20

### Added
- **Reorder questions by dragging or by number** (2 Set up › Questions): a ⠿ handle to drag (or ↑ ↓ on it), and a number box: type 7 and press Enter to move a question to number 7. The list shows the printed order and numbers, with headings for a Review's Open response / Multiple choice, a Lesson's Warm Up / Examples / Practice, a Test's parts, and bonus questions. Replaces the ↑ ↓ buttons.
- **Sort** the questions on a test once: by type (multiple choice first), unit and section, standard, exam date, or reversed, with Undo.

## [0.18.0] - 2026-11-20

### Fixed
- **ExamView tables:** questions with a table lost the table and everything after it, sometimes including an answer choice (264 multiple-choice questions in the test banks had a missing choice, so their marked answer was wrong). Tables now come in as real tables, ruled and centered like the Regents, on screen, in print, and in Word and LaTeX downloads. Import a bank you already have again to repair it: only the questions with a table change, your edits stay, and no copy is made.

### Fixed
- The parallel sign (∥) in ExamView equations showed as “€” (for example “DE€AC”). New imports read it correctly, and questions already in your banks are fixed when the app opens.

## [0.17.0] - 2026-11-20

### Added
- **Select all / Deselect all** on 1 Pick questions (and the Question bank): puts every question shown on the test or takes them off, with Undo.
- **Copies you can change:** **Duplicate** in a bank's ⋯ menu (Your banks), and **Copy to mine** for a colleague's or team bank (Shared with you, Team banks, and inside the bank in Browse banks) and on a colleague's question in 1 Pick questions. A copy is yours and private; changing it never changes the original.

### Changed
- **1 Pick questions** opens on **Search**; **Browse banks** is now its last tab.
- **Print from 3 Print only:** the 2 Set up tabs show the preview with one **Review & print** button, so you always see What will print before printing.
- **Faster picking:** on 1 Pick questions, click anywhere on a question to put it on the test (click again to take it off), and Shift-click to add a whole run. Inside a bank the bank name no longer repeats on every question.
- An empty test says the same thing everywhere: **Go to 1 Pick questions**. With nothing to print, 3 Print shows only that, without the version buttons.
- **Phones:** the step buttons wrap onto two lines instead of scrolling off the side; bank rows, Show answers and the What will print links are easier to tap.

## [0.16.0] - 2026-11-17

### Changed
- **The preview shows real pages:** each page is a letter-size sheet (8½ × 11, ½-inch margins) with its own header and page number, and "Page 1 of 3" under it, so you can see where every page break falls before printing. Breaks follow the same rules as printing: questions and part headings aren't split, and the accommodated copy's "questions per page" shows as separate pages.

## [0.15.0] - 2026-11-17

### Changed
- **Polish from the design review:** the narrow rail (**Icons only**) keeps the step numbers and question counts; a small amber dot on **Import & backup** while there's no recent backup; bank cards without the colored stripe or the "YOUR BANK" label (shared and team banks get a small tag); section counts read "5 questions, 4 on the test"; every Delete button is red; the Preview heading no longer reads "PreviewShow answers" to screen readers; file buttons (Import, Restore, Open bank files) are one named Tab stop and work from the keyboard.
- **1 Pick questions only picks:** its lists show the tick box and **Edit**. **Delete**, **Copy**, **Share**, **Change these…**, **Check & clean up** and **+ New question** are in **Question bank**, so that's the only place a question can be deleted. A line in Pick points there.
- **3 Print is the finish line:** **What will print** lists the document, questions, versions and scrambling, answer keys, accommodated copy, spacing, paper and format, each line a link to its setting; the missing-answer and backup warnings sit there (with **Download backup**); after printing it says **Printed today at …** and the saved name; an empty test offers a way back to 1 Pick questions.
- **Three steps instead of four** (from the design review): **1 Pick questions → 2 Set up → 3 Print**. **Set up** holds what was in Arrange and Format: Questions (the order), Document, Versions, Spacing, Accommodations and Page style, with the preview beside them. Anything you had open in Arrange or Format opens in the matching Set up panel.
- **Settings that belong together sit together:** Part directions are under Page style with Group into parts; Time accommodation is under Accommodations; both bimodal choices are under Spacing.
- **Next** at the bottom of each panel moves you through Set up and on to Print. **Alt+1** to **Alt+3** jump to the steps, and no longer jump while you're typing in a box.

### Fixed
- A change to a team bank (groups, editors, banks in it) now shows right away, even when a sync was already running.

## [0.14.0] - 2026-11-16

### Added
- **Browse banks** in **1 Pick questions** (Plan 4, stage 2): one card per bank (yours, shared and team banks), then its units and sections with counts, then that section's questions to tick, with **Add 5 at random** (and Undo). A path at the top goes back; **Arrange them** jumps to 2 Arrange. Banks without units open straight to their questions.

## [0.13.0] - 2026-11-16

### Changed
- **One thing at a time** (Plan 4, stage 1): a **rail on the left** replaces the three top tabs. Making a test is four steps: **1 Pick questions**, **2 Arrange**, **3 Format**, **4 Print**, then **Question bank** and **Import & backup**. Each place has buttons across the top that show one panel at a time: for example **3 Format** has Document, Spacing, Accommodations and Page style, with the preview beside them; **2 Arrange** has Order, Versions (with scrambling) and Part directions; **4 Print** has the preview with the print buttons, and Saved tests. **Alt+1** to **Alt+4** jump to the steps, and **« Icons only** makes the rail narrow. On a phone the rail is a row across the top. Nothing about your questions, settings or printouts changes.

## [0.12.0] - 2026-11-16

### Added
- **Spacing** on Build & print, for every document type: room to answer for open response, short answer and bimodal questions (blank space or answer lines, or each question's own size), and extra space after each question. Each document type remembers its own spacing, in print and in Word and LaTeX downloads.

### Changed
- Review's **Work space** menu moved into **Spacing**; what you had chosen carries over.

## [0.11.1] - 2026-11-16

### Changed
- **Import & backup**: **ExamView banks** and **Courses** moved to the right column, so the two columns are closer in length.
- **Your banks** is one tidy list: a line per bank with a tick box, and a **⋯** menu for Also use in (courses), Make public, Rename and Delete. With many banks it shows 10 at a time, with **Find a bank** and **Show all**. **Save all as files…** and **Open bank files…** moved here from the old Bank files card (tick banks to save only those).

### Removed
- The **Spreadsheet (CSV)** card (Import CSV, Export CSV, Blank template). Spreadsheets couldn't hold math or pictures; use **Download backup** or **Bank files** to keep or share banks.

## [0.11.0] - 2026-11-16

### Added
- **Team banks** on the website (Import & backup → **Team banks**): a list of questions shared with a group, even private ones like a textbook bank your department bought. The owner picks the groups and the **editors**, who can fix the questions (the owner's copy shows who changed it); everyone else in the group can use them on tests. Tick as many of your banks as you like under **Your banks in it…** (from any course; untick to take one out), or one question with the new **Share** button. Team banks show as purple tags and in the Bank filter.
- **Groups** in Manage accounts (admin): name a group and tick who is in it.
- **Share** on each of your questions: add it to team banks, or make it public.

### Changed
- **Margins** are ½ inch on all four sides for every document type and answer key, when printing and in Word and LaTeX downloads (were 1 in × ¾ in, lessons 0.8 in × ½ in). The header sits ¼ inch from the top edge.
- **Review** tables print with **no borders** (the purple Multiple Choice heading stays shaded).
- The GitHub **Feature request** form also asks where in the app, which documents, how you will check it is done, an example to test with, and what to leave alone.

### Removed
- The **Shared library** card and its server folder (`LIBRARY_DIR`): team banks replace it, and stay up to date when someone fixes a question. Bank files you saved still open with **Open bank files…**; any `.json` files left in the old library folder can be opened the same way.

## [0.10.0] - 2026-11-15

### Added
- **Public and private banks** on the website: every question is private until you make it public. **Make public** next to a bank on Import & backup (or **Who can see it** in the editor) shares it with everyone who has an account on your site. Colleagues find it under **Shared with you**, tick the courses to use it in, and see its questions with a **Shared by …** tag. Only the owner can change them; **Copy to mine** makes your own private copy. Making a bank private again removes it for colleagues. When the admin removes an account, its public questions stay.
- Issue forms on GitHub (**New issue**): Bug report, Import problem, Feature request, Question / help, plus `SECURITY.md` for reporting security problems privately.

### Changed
- The `:latest` Docker image now only changes when a version is released (before, it also picked up unreleased work). Unreleased work is published as `:edge` for trying out. The weekly security rebuild refreshes the newest release.
- CI checks every Docker image holds only the app (no questions, banks, accounts or pictures); the guides say so.

## [0.9.0] - 2026-11-14

### Added
- **Change these…** on the Question bank tab (replaces "Set unit / section"): change one detail on every question shown, or only on the ticked ones. Set it, add to it, find and replace, or clear it. Works for unit, section, topic, subtopic, standard, old NY standard, cluster, bank, source, part, points, notes and your own fields. Undo right after.
- **Check & clean up** on the Question bank tab: finds questions with old NY codes mixed into the standard, no cluster, no correct answer, no standard, no unit or no section. One click moves the old NY codes to their own field, fills in clusters from the standards, or copies a unit and section from other questions with the same standard. **Show them** lists the questions that need you. Every fix can be undone.
- **Needs attention** filter under More filters: no correct answer, no standard, no unit, no section, no cluster, old NY codes in the standard.
- **Old NY standard** field. ExamView imports now put codes like "NY: A.N.1" there and keep only the Common Core code in Standard.
- **Your own fields** (Import & backup): add details like DOK or difficulty. Fill them in under More details in the editor (or add one right there), filter by them, change many at once, and they come and go as CSV columns. They sync on the website and are in backups.
- **Bank files** (Import & backup): save banks as `.json` files, one per bank, straight into a folder you choose (Chrome and Edge; other browsers download them). Opening bank files adds their questions and updates the ones you already have from them. Your own fields are matched by name.
- **Shared library** on the website: share a bank with everyone who has an account on your site, and add theirs to your own questions. Only the person who shared a bank (or the admin) can replace or remove it. The library is a folder on the server (`LIBRARY_DIR`, default `/data/library`), so it can be a NAS folder.

### Fixed
- ExamView banks: newer Regents banks (Algebra I 2020 onward, including 2023–2024 and 2023–2025) put "2pt multiple choice", the course code and "EXAM 0123AI" next to the topic. The reader mixed these up: the topic said "2pt multiple choice", the subtopic held "012301ai; AI; Operations with Polynomials; subtraction; EXAM 0123AI", and the reference was empty. Now the reference, topic and subtopic each land in their own field. Questions you already imported are fixed automatically the next time the app opens; no need to import them again.
- ExamView banks: the Algebra II 2018–2019 bank froze the browser while importing. One question in it has an unusual layout that sent the reader into an endless loop. It now reads all 222 questions in a fraction of a second.
- ExamView banks: equations written on more than one line (systems of equations, recursive formulas) ran together, like "3.50H+2.50P=43H+P=14". Each line now starts on its own line. Found in the Algebra I 2018–2019 bank (35 questions). Already-imported banks need to be imported again to pick this up.
- ExamView banks: a few questions with one equation or picture were left out on import (9 questions across Sequential III 1988–1989, 1990–1991, 1994–1995, 1996–1997 and "Ch 7 Extra Prepared Test"). All of them come through now; import those banks again to get them.

## [0.8.3] - 2026-11-14

### Changed
- The last greens are purple too: the "Open response" label (True/False labels are now plum so the two still look different), the "saved" dot, the answer highlight on answer keys, and the tab icon's tints.

## [0.8.2] - 2026-11-14

### Changed
- The app's accent color is purple (#7851a9) instead of green: buttons, selected questions, tags, focus outlines and the browser-tab icon. Printed papers and answer keys are unchanged.

## [0.8.1] - 2026-11-14

### Changed
- Reference numbers (MMYYQQ) and the Question # box accept question numbers up to 50 (was 36). References that were too high before are read the next time the app opens.

## [0.8.0] - 2026-11-14

### Added
- **Share a bank between courses:** on Import & backup, **Courses…** next to a bank puts its questions in other courses too, as one shared copy (an edit shows up everywhere). The question editor has course checkboxes under More details. **Delete** on a shared question, bank or course only takes it out of the current course. CSV keeps several courses separated by semicolons. Older saved data loads unchanged.
- **Your logo** in the top-left corner of the app.
- **Sort newest first** in the question bank: "Newest added first" and "Exam date, newest first" (the old exam-date choice is now "Exam date, oldest first").
- **Download as LaTeX:** Format → LaTeX (.tex) downloads a .zip with the LaTeX file (exam class, pdfLaTeX, ready for Overleaf) and its pictures: same layout as the paper, with real LaTeX math for segment and arc marks, fractions and roots, and the math symbols set up. The accommodated copy keeps its larger size and spacing.
- **Download as Word (.docx):** a **Format** menu in the print bar (PDF, Word, Print…). With Word, the buttons download one editable file with the tests, answer keys and accommodated copy, each starting on a new page with its own page numbers and headers, laid out like the printed paper, with real Word equations, pictures (shrunk to print size) and tables. A test is typically 10 to 30 KB.
- A candle icon for the browser tab (favicon), in both the single file and the website.

### Changed
- Word import recognises answer choices written on one line separated by tabs, like "(1) a ⇥ (2) b ⇥ (3) c".

## [0.7.1] - 2026-11-13

### Changed
- Website setup: `docker-compose.yml` now uses the ready-made GitHub image by default, so a server only needs `docker-compose.yml` and `Caddyfile`, and updates are `docker compose pull && docker compose up -d`. Building it yourself is still possible (`build: .` instead of `image:`).

### Fixed
- Printing no longer starts with a blank page. The first version was getting a page break in front of it, because the print's page settings sit before it in the page.
- An old `docker-compose.yml` that kept `build: .` next to a new `image:` line silently ran the old version from the local files. The setup guide now explains it, and the default file no longer has the trap.

## [0.7.0] - 2026-11-13

### Added
- **Saved tests** on Build & print: save a test under a name, and come back to it later to look at, change or reprint it, the way ExamView worked. **Printing saves the test automatically** with the print date. Open, Rename, Duplicate (e.g. to start next year's version) and Delete (with Undo); find one by name when you have many. If the current test has unsaved changes, opening another asks first.
- If questions were edited or deleted from the bank since a test was saved, opening it says so and uses the questions **as printed** (so reprints and keys match what was handed out), with **Use the latest versions** to switch. Saved tests are in backups and sync to the website version (their pictures reuse the uploaded files).
- **Accommodations** on Build & print: print an extra accommodated copy of one version with a dyslexia-friendly font (Atkinson Hyperlegible or OpenDyslexic, built in), large print (14 or 18 pt, with pictures and answer spaces scaled up), extra spacing, and 1 or 2 questions per page. It has the same questions and answer order as its version, so that version's answer key works (the key says so), and nothing on the student's copy says "accommodated". Preview it with the **Accommodated** tab; print it with **Print tests + answer keys** or **Accommodated only**.
- Atkinson Hyperlegible and OpenDyslexic can also be chosen as the font for a whole test (Page style → Font).
- **Help** at the top now opens a short help panel inside the app (bringing in questions, picking, printing, answer keys, backups, keyboard), with a link to the full user guide.
- GitHub checks scan every Docker image for known vulnerabilities (Trivy) before it's published, show the results in the repository's Security tab, and stop if a high or critical problem has a fix available. A weekly run rebuilds the image from the latest base-image fixes and scans again.
- Website (Docker) version: choose the database. SQLite stays the default (nothing to set up); set `DATABASE_URL` to use **PostgreSQL** (preferred) or **MySQL / MariaDB**. Ready-made add-ons `compose.postgres.yml` and `compose.mariadb.yml`. Switching from SQLite copies all accounts, questions and settings over on the first start. The app waits for a database that is still starting.
- `npm run test:db`: runs the server and sync tests on real PostgreSQL, MariaDB and MySQL in Docker; GitHub runs them on every change too.
- Print bar: a warning that stays visible when questions have no correct answer (with a **Fix** button), and a "Printing 2 of 4: Version B" strip with **Stop after this one** while several print windows open.
- **Aa Display** button at the top: app font (Standard, Atkinson Hyperlegible or OpenDyslexic), text size (Normal, Large, Larger), High contrast and Less motion. Saved per person in that browser; printouts don't change. The two fonts are built into the app (SIL Open Font License), so they work offline.
- Keyboard and screen-reader support: a visible outline on whatever has keyboard focus; the math symbol row in the editor is reachable with the keyboard (one Tab stop, arrow keys inside) and each symbol has a spoken name; Tab stays inside the question editor; the current section is announced; each "Put on test" checkbox names its question.

### Changed
- Question editor: Type, Points, Unit, Section and Standard in one row, then the question box (the cursor starts there, at the end of the text), then the answers. Everything else is under **More details**, which opens by itself when a question has any of those filled in.
- Print buttons are greyed out until you pick questions. **New scramble** asks "Make new versions?" first and offers Undo. Part directions moved above the preview.
- Setup guide: a full **Behind your own proxy** section for running without the bundled Caddy (port 8080 for the proxy only, `X-Forwarded-For`, 25 MB uploads, nginx / Apache / Nginx Proxy Manager examples).
- Works on phones and narrow windows: no sideways scrolling, the header scrolls away, and question cards put Edit / Copy / Delete under the question.
- A **Help** link at the top opens the user guide. The empty Question bank offers **Import questions** (ExamView, Word, PDF, spreadsheet, paste), not only ExamView. The paste example is math. The editor explains what **Bimodal** means. **Delete** on a card is red.
- **Copy** no longer adds "(copy)" to the question's reference. The Questions box no longer shows versions as a count (the print bar shows it).
- Question bank: four main filters (unit, section, topic, standard); the rest are under **More filters**, which shows how many are in use. Active filters show as chips you can click to remove, plus **Clear filters**. Sort moved next to "Showing … of …".
- Question cards say **Unit 3 · Sec 2** instead of two bare numbers, ticked cards get a teal outline, and notes are labeled **My note:**. The unit and section menus say "Unit 3" and "Section 2".
- Build & print: font, size, answer labels, bimodal printing, scrambling and layout are folded under **Page style** (remembers open or closed). "Students need" for lessons stays in view.
- One color (teal) for every selected button: document type, version letters, toggles.
- Gray hint text is darker so it's easy to read (it now meets the WCAG AA contrast standard), and so is the "Short answer" label. The "Saved" dot is a clearer green.
- Build & print: the paper preview now comes right after the question list, and the print buttons sit in a bar at the bottom of the preview that stays in view while you scroll and shows "3 versions · 12 questions · 26 points". **New scramble** moved next to the version letters; Part directions moved below the preview.
- Backup is now the first box on Import & backup, and shows when you last downloaded one (bold after two weeks).

### Fixed
- Docker image: fixed the vulnerabilities Docker Scout reported (1 critical, 7 high): Alpine packages are upgraded during the build, and npm, which brought six of them, is no longer in the finished image (the server doesn't use it).
- Pressing Esc right after opening the question editor now closes it (the key used to be missed for a moment).
- The question editor no longer throws away your changes when you press Esc, click Cancel or click outside it: it asks **Keep editing** or **Discard changes**. Closing it puts you back on the question's Edit button.
- **Restore a backup** used to quietly merge (skipping edited questions and your settings) when you already had questions. It now asks: **Replace everything with this backup** (with Undo) or **Add the missing questions**.
- "That isn't a ALittleCandleTestBuilder backup file" now reads "an".

## [0.6.0] - 2026-11-13

### Added
- GitHub Actions CI: runs all tests, then builds, checks and publishes the Docker image to
  GitHub Container Registry.
- Option in `docker/docker-compose.yml` to use the GitHub-built image instead of building on the server.
- This changelog.
- `AGENTS.md` handoff notes for AI assistants (architecture, rules, status, backlog, work log).
- Full test suite (`npm test`, about 150 checks): core helpers, building documents, importers
  (Word, PDF, ExamView), clicking through the app, the Docker server's API, and syncing between two
  browsers. Real banks in `tests/fixtures/private/` (not committed) are tested when present.
- `scripts/docker-test.sh`: builds and checks the Docker image on your own computer.
- Version number: `VERSION` file, shown next to the app name and reported by the server's `/healthz`.
- Release tooling: `scripts/release.py` (semantic version bump, changelog, tag) and a Release
  workflow that publishes GitHub Release notes from the changelog with the app and Docker files attached.
- Docker images are tagged with the version (`1.2.3`, `1.2`, `1`), `latest` and `edge`.
- User guide in `wiki/` (Getting Started, Importing Questions, Question Bank, Building Documents,
  Printing and Answer Keys, Courses, Backups and Sync, Website Setup, Troubleshooting) and a
  workflow that publishes it to the GitHub wiki.
- Dependabot (`.github/dependabot.yml`): weekly update pull requests for GitHub Actions, the Docker
  base image and the test tools.

### Changed
- Node 26 (current LTS) for the Docker image and CI, was Node 22.
- pdf.js 6.5.438 (was 6.2.108) for PDF import.
- GitHub Actions updated to their newest versions (checkout, setup-node, setup-python, upload-artifact
  v7; Docker actions v4–v7); CI uses the newest Python 3.

### Fixed
- Question cleaning could run an image's `onerror` code from pasted or imported HTML; it now uses an
  inert template and drops scripts, styles and embedded objects completely.
- Pictures synced through a server without HTTPS (like a local Docker test at `http://localhost`)
  were removed when a question was shown or edited.
- "GEO…" bank file names are now recognized as Geometry.
- Sync: an edit made while an upload was still running could be marked as synced and never reach
  the server.
- `package.json` had broken quotes in the test command, so `npm install` and CI failed.

## [0.5.0] - 2026-11-12

### Added
- Source code in a git repo: `src/`, `vendor/pdfjs/`, `build.py`, `docker/`, `supabase/`, README.

## [0.4.0] - 2026-11-11

### Added
- Document types: **Test, Quiz, Review, Lesson**, matching the Word templates.
  - Every page has the course name centered with a bar under it (bold on the first page).
  - Test/Quiz: "Quarter # – Unit # Exam/Quiz" title line with the unit title in italics; teacher,
    calculator and time accommodation line; credits like [2] under open-response questions;
    bonus questions (printed last, not counted in the score box).
  - Review: bordered table with Short/Extended Response and Multiple Choice sections (purple
    header row), small gray references, choice of work space; "Unit # Review" header on pages 2+.
  - Lesson: "I am learning to", Warm Up!, Notes, Essential Concept box, Examples with concept names,
    Success Criteria, Practice; per-question Warm Up / Example / Practice roles; "3-4"
    unit-section label; Q#W##D### and Source footer on pages 2+.
  - Lesson "Students need" pictures: compass, ruler and tracing paper, each optional.
- Inputs for quarter, unit, section, week and day numbers; automatic title lines.

### Changed
- The old "Standard" print style is replaced by the course-name header on every document.
  Saved settings move over automatically.

## [0.3.0] - 2026-11-11

### Added
- Website version with separate logins:
  - Docker all-in-one server (Node 22, built-in SQLite) with admin "Manage accounts", plus Caddy for HTTPS.
  - Alternative GitHub Pages + Supabase setup.
- Sync between computers, with offline work that catches up later.

### Fixed
- Firefox "page is slowing down" during big PDF imports and large banks.

## [0.2.0] - 2026-11-10

### Added
- PDF import (text or picture per question, clipping, answer key paste, source name).
- Word (.docx) import with math, pictures, tables, parts and credits; picks up the exam header.
- Classic exam layout like the Word exams: running header, Parts I–IV with directions and
  totals, computation box, score box, "v. 1" footer.
- Multiple courses with their own banks and settings.
- Calculator type and time accommodation on the first page.
- Renamed to **ALittleCandleTestBuilder**.

## [0.1.0] - 2026-11-09

### Added
- Single-file test builder that runs in the browser.
- ExamView `.bnk` import, including math equations and pictures.
- Question editing and details: unit, section, topic, subtopic, standard, cluster, notes,
  reference (MMYYQQ → month, year, question #).
- Question types: multiple choice, bimodal (print with or without choices), true/false,
  short answer, extended response.
- Scrambled versions with matching answer keys; font choice (Century Schoolbook 12 pt default).
