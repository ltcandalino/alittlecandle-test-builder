# ALittleCandleTestBuilder

Builds printed tests, quizzes, reviews and lessons for high school math courses
from your own question banks.

## User guide

The full guide is in the [GitHub wiki](../../wiki) (source in `wiki/`).

## Problems and ideas

Found a bug, a bank that won't import right, or have an idea? Click **New issue** on the
[Issues](../../issues) tab and pick a form. Please don't attach student information or banks you aren't
allowed to share. Security problems go through [Report a vulnerability](../../security/advisories/new)
instead (see `SECURITY.md`).

## Try it

Open **`ALittleCandleTestBuilder.html`** in Chrome or Edge. No setup needed.
Your questions are saved in that browser on that computer. Use **Import & backup → Backup → Download backup**
to keep a copy or move to another computer.

## What it does

- **Display settings** (Aa Display): dyslexia-friendly fonts, larger text, high contrast and less motion, just for you.
- **Imports questions** from bank files (`.json`), PDFs (as text or
  as pictures) and Word files (`.docx`).
- **Keeps details for each question:** course, bank, source, unit, section, part, topic,
  subtopic, standard, old NY standard, cluster, reference (MMYYQQ → month, year, question #), points, notes,
  plus fields you add yourself (like DOK).
- **Cleans up banks:** change a detail on many questions at once, and **Check & clean up** finds missing
  answers, standards, units and sections and fixes what it can.
- **Bank files:** save banks as `.json` files (one per bank) to a folder or NAS, or give them to another teacher.
- **Sharing with colleagues (website):** every question is private until you make its bank public (Regents yes,
  purchased textbook banks no). Colleagues pick public banks for their courses, use them read-only and can copy a
  question to make their own version. **Team banks** share questions (even private ones) with a group the admin sets
  up, with editors who may fix them; **Share** on a question adds it to a team bank.
- **Question types:** multiple choice, bimodal (print with or without choices), true/false,
  short answer, extended response.
- **Documents page:** start each document with a name, course and type (or as a copy of one you have); every
  document is listed there and saved as you work.
- **Document types**, each with the course name and a bar at the top of every page:
  - **Test / Quiz** – Quarter/Unit title line, Parts I–IV with directions and totals, borderless question
    tables, credits like [2], computation box, score box, "v. 1" footer; teacher, calculator and
    time on the accommodated copy. The rules are in [EXAM-FORMAT.md](EXAM-FORMAT.md).
  - **Review** – table of Short/Extended Response and Multiple Choice questions with references.
  - **Lesson** – compass/ruler/tracing paper pictures, "I am learning to", Warm Up!, Notes,
    Essential Concept, Examples, Success Criteria, Practice, and a Q#W##D### / Source footer.
- **Versions:** 1–8 scrambled versions with matching answer keys.
- **Print or download:** print, or download as an editable Word file or a LaTeX project (a one-click PDF download is coming).
- **Courses:** separate questions and settings for Geometry, Algebra 1, Algebra 2, Pre-Calculus…

## Folders

| Folder / file | What's in it |
|---|---|
| `src/` | The app's code and styles. Edit these. |
| `vendor/pdfjs/` | pdf.js, used to read PDFs (Apache 2.0). |
| `vendor/fonts/` | Atkinson Hyperlegible Next and OpenDyslexic, built into the app (SIL Open Font License). |
| `build.py` | Combines everything into the two HTML files below. |
| `ALittleCandleTestBuilder.html` | Built: the single-file version you open from your computer. |
| `docker/` | The website version with logins: server, Dockerfile, setup guide. `docker/index.html` is built. |
| `supabase/` | An alternative setup using GitHub Pages + Supabase instead of Docker. |
| `wiki/` | The user guide. Published to the GitHub wiki automatically. |
| `.github/workflows/` | GitHub Actions: CI (tests + Docker image), Release (GitHub Release notes and files), Wiki. |
| `CHANGELOG.md` | What changed in each version. |
| `AGENTS.md` | Notes for AI assistants (Claude Code and others): how it's built, rules, status, to-do list. `CLAUDE.md` points to it. |
| `WORKLOG.md` | What each working session did, oldest first (moved out of AGENTS.md so it isn't loaded every time). |
| `tests/` | Automatic tests (`npm test`). See Testing. |
| `scripts/` | `release.py` (make a release), `release-notes.py`, `docker-test.sh` (check the Docker image locally). |
| `VERSION` | The current version number. |

## Making changes

1. Edit files in `src/`.
2. Run `python3 build.py`.
3. Open `ALittleCandleTestBuilder.html` to check, and run the tests (below).
4. Add a line to `CHANGELOG.md` under **Unreleased**. For significant changes, update this README and the
   matching page in `wiki/`. Then commit.

## Testing

Needs Node.js 26 (current LTS) and Python 3. Once: `npm install && npx playwright install chromium`.

| Command | What it checks |
|---|---|
| `npm test` | Everything (about 150 checks, under a minute) |
| `npm run test:fast` | Core helpers and document building only |
| `npm run test:server` | The Docker server's API and syncing between two browsers |
| `npm run test:docker` | Builds the real Docker image and checks it (needs Docker running) |
| `npm run test:db` | Server and sync tests on real PostgreSQL, MariaDB and MySQL (needs Docker running) |

The tests are in `tests/`:

| File | Covers |
|---|---|
| `core.test.cjs` | References (MMYYQQ), clusters, cleaning question HTML, pasted text, settings from older versions |
| `documents.test.cjs` | Versions and scrambling, parts, Test/Quiz/Review/Lesson layouts, headers, answer keys, print jobs, courses |
| `imports.test.cjs` | Word and PDF importers, the ExamView reader the bank tools use |
| `ui.test.cjs` | Clicking through the app: editor, delete/undo, building, printing, imports, backups, courses |
| `server.test.cjs` | Sign-in, passwords, questions, settings, pictures, Manage accounts, restarts |
| `sync.test.cjs` | The website version in two browsers, syncing questions, settings, pictures and deletes |
| `print.test.cjs` | Prints every document type to PDF in `tests/out/` to look at |

Sample files are in `tests/fixtures/` (`make-fixtures.py` recreates them). Put real banks, Word exams
or PDFs in `tests/fixtures/private/` to test them too. That folder is never committed.

## Versions and releases

The version is in the `VERSION` file and follows [semantic versioning](https://semver.org):

- **MAJOR** (1.0.0 → 2.0.0): something that breaks saved data, backups or the server setup
- **MINOR** (0.5.0 → 0.6.0): new features
- **PATCH** (0.6.0 → 0.6.1): fixes only

The app shows its version next to its name, and the server reports it at `/healthz`.

To release:

```
python3 scripts/release.py minor      # or major / patch / 1.2.3; add --dry-run to preview
git push && git push origin v0.6.0
```

`release.py` dates the **Unreleased** notes in `CHANGELOG.md`, updates `VERSION`, rebuilds, commits and
tags. Pushing the tag makes GitHub:
- run all tests, then publish the Docker image as `:0.6.0`, `:0.6`, `:latest` (and `:1` from 1.0.0 on).
  `:latest` changes only here; every push to `master` publishes `:edge` (unreleased work), and the weekly run
  rebuilds the newest release with fresh base-image fixes
- create a GitHub Release with the changelog notes, the single-file app and the Docker setup files

## GitHub setup (once the repo is pushed)

- **Tests and Docker image:** nothing to do. `.github/workflows/docker.yml` (CI) runs on every push
  and pull request; images are published from the main branch and version tags.
- **Releases:** nothing to do. `.github/workflows/release.yml` runs when a version tag is pushed.
- **Wiki:** in the repo's **Settings → Features**, tick **Wikis**. Open the **Wiki** tab and create any first page
  (GitHub needs one before the wiki can be updated). Then run the **Wiki** workflow from the **Actions** tab,
  or push a change in `wiki/`. Edit pages in `wiki/`; edits made directly on GitHub get replaced.

## Website version

See `docker/README.md`. GitHub Actions builds the image automatically from `.github/workflows/docker.yml`.
