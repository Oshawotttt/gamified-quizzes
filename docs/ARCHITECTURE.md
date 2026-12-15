# Architecture

The repo holds two parts: the quiz site (below) and the `quizzer` Claude Code plugin that writes questions for it (`plugin/`). Why they share a repo is in [ADR-0003](adr/0003-plugin-in-the-site-repo.md).

A static site on GitHub Pages (https://oshawotttt.github.io/gamified-quizzes/). Plain HTML, CSS and JS ES modules: no build step, no external CDN, no server, no database, no login. Data is several bank files plus browser storage. The decision to use a JSON bank is in [ADR-0001](adr/0001-json-question-bank.md); the several-banks layout is in [ADR-0002](adr/0002-multiple-banks.md).

## Folders

- `banks/`: `index.json` (the bank list: id, number and display name, newest bank first, which is the picker order), `banks/<id>/bank.json` (one question bank) and `banks/<id>/images/` (flat, that bank's images only).
- `plugin/`: the `quizzer` plugin, and the only folder an install copies. `skills/` holds its four skills and `lib/` holds `bank.js` and `import.js`, used by the plugin, the site and the scripts. `plugin/package.json` marks `lib/` as ES modules in an installed copy. Nothing in `plugin/` may import from outside it.
- `.claude-plugin/marketplace.json`: the marketplace entry that points to `plugin/`.
- `.nojekyll`: GitHub Pages serves the files as they are, without running the plugin's Markdown through Jekyll.
- `frontend/js/`: browser ES modules, also importable from Node (`package.json` has `"type": "module"`, no dependencies).
- `scripts/`: Node scripts (`validate-bank.mjs`, `add-quiz.mjs`).
- `test/`: `node --test`.
- `index.html`, `frontend/css/app.css`, `manifest.webmanifest`, `frontend/assets/` (icons, and `fonts/` with the self-hosted Fredoka and Nunito and their licences): the page. `index.html` and the manifest stay at the repo root because GitHub Pages serves the site from there.

## Modules (`frontend/js/` and `plugin/lib/`)

- `plugin/lib/bank.js`: validation of the bank and of single questions (shared by the page tooling, `import.js` and `scripts/validate-bank.mjs`).
- `plugin/lib/import.js`: `planImport`, pure planning of an import (no file I/O); `scripts/add-quiz.mjs` does the file reading, image copying and writing. `add-quiz.mjs` takes `banks/` beside its own `scripts/` folder.
- `banks.js`: DOM-free bank list for the picker: `INDEX_URL`, `bankDir(id)` (the one place `app.js` builds bank and image paths from), `loadIndex` (never rejects), `bankFromUrl`, `searchBanks` (names only).
- `marking.js`: `markAnswer`, `questionPoints`.
- `progress.js`: progress store over a Storage-like object, `questionStatus`, `statusMap`, `bankStats`, `currentStreak`.
- `select.js`: `pickNext`, one bucket strategy with shares by the bank's unseen ratio (`TIERS`, `bucketShares`).
- `session.js`: DOM-free state machine (`question` -> `feedback`) for one-question-at-a-time practice.
- `markdown.js`: tiny markdown renderer, images resolved against `banks/<id>`.
- `panda.js`: the mascot's artwork, DOM-free: `pandaSvg(mood)`, `GUN_SVG`, `PROPELLER` (the streak icon). Its motion is in `app.css`, which targets the group classes in the drawing.
- `mascot.js`: which mood fits a result (`moodForResult`), and `createMascot`, the button that shows a mood and plays the shooting scene.
- `sky.js`: markup of the backdrop and the confetti.
- `app.js`: DOM wiring for `index.html`: the picker and its search, the quiz, the Stats screen, the header Banks button and history handling.

Data flow: `app.js` fetches `banks/index.json` (via `banks.js`) and shows the picker, or goes straight to a bank named by `?bank=<id>`. For the chosen bank it fetches `banks/<id>/bank.json`, creates a progress store for that bank over `localStorage` and a session (`session.js`) that asks `select.js` for the next question, marks with `marking.js`, records the attempt in the store, and renders text with `markdown.js`.

## Progress storage

- Progress is per bank (one localStorage key per bank id; see CONTRACTS "Progress store"). One session uses one bank only; switching banks starts a fresh session.
- Progress lives only in this browser on this device (localStorage of the GitHub Pages origin) and loads automatically on every visit. Import is never part of normal use.
- Clearing site data deletes it. iOS Safari deletes storage of sites unused for 7 days unless the page is on the Home Screen.
- On load the page calls `navigator.storage.persist()` when available and links `manifest.webmanifest` (Add to Home Screen).
- Export/import is a rare backup. The stats screen shows "Last export: N days ago" (or "never"). Import asks for confirmation and replaces the device's progress. Export downloads `gamified-quizzes-<bankId>-progress-YYYY-MM-DD.json`.
- When the browser blocks localStorage (e.g. some private modes), the page falls back to in-memory storage for that visit: the quiz works but progress is not kept.
- The Stats screen (Export, Import, Reset) works even if the chosen bank's `bank.json` fails to load, so progress can still be backed up. The Stats button is hidden before a bank is chosen. A failed save on Submit (or on a written self-mark button) shows an alert instead of doing nothing.
- "recent" (passed to `pickNext`) is the list of questions shown in this page visit only; it starts empty on each load.

## Look and mascot

- Day sky in light mode, night sky in dark mode, following the device setting. There is no switch.
- Phone first; the laptop layout starts at 820px. The laptop layout is one centred column with the panda standing on the search field or the question card; in the plugin's quiz page it stands on the question numbers, which stay at the top while scrolling. On a phone, Submit and Next stay at the bottom of the screen.
- One panda (`#panda`) is on every screen and only changes mood. The speech bubble beside it holds the question type, points and id, then the result and score.
- Tapping the panda shoots it. This is how a user turns off a distracting panda, so it stays dead across questions, banks opened by link and reloads (`gamified-quizzes.panda-shot` in sessionStorage), and tapping it again does nothing. Only the picker brings it back.
- Moods: happy on the picker and Stats, thinking during a question, search or load, cheering on a right answer, dancing at every 5 in a row or when the last unseen question is answered right, amazed at every 10 in a row, unimpressed on a wrong answer, oops on a partial answer, a failed load or a search with no match, smug for a moment after "Next (I guessed)", asleep when a bank is empty or everything is right.
- The streak is derived from the saved attempts (`currentStreak`), so it is per bank and needs no storage of its own.
- `prefers-reduced-motion` stops all motion and the confetti; the shot then changes pose without moving.
- Each panda drawing has its own clip path id: two drawings that share one break when one is hidden.
- The plugin's offline quiz page (`plugin/skills/build-quiz-html/quiz-template.html`) has the same look. It is one self-contained file, so it holds copies of the colours, sky, panda (dance, scared and dead only) and fonts. A change to the look here does not reach it: update both.
- The panda is an original drawing. Do not copy another product's mascot: the site is public.

## Out of scope

- No server, database or login.
- No syncing of progress between devices, other than manual export/import.
- No offline service worker.
- No mixing of questions from several banks in one session.
- No moving of questions between banks, and no script to rename or delete a bank (edit the files by hand).
