# gamified-quizzes

A practice quiz site, and the Claude Code plugin that writes its questions.

- **Site:** static HTML, CSS and JavaScript on GitHub Pages. No build step, dependencies or login.
- **Plugin (`quizzer`, in `plugin/`):** turns quiz screenshots or course notes into checked question files. See the [plugin README](plugin/README.md).

```
screenshots, notes -> /format-quiz-docs or /generate-quiz-docs -> Answers.md
Answers.md         -> /md-to-quiz-json                         -> import file
import file        -> scripts/add-quiz.mjs                     -> question bank -> site
```

The plugin and the site check questions with the same code (`plugin/lib/`).

## Play

**https://oshawotttt.github.io/gamified-quizzes/**

The page opens on a picker listing the question banks by name (from `banks/index.json`), newest bank first. The search box filters banks by name. Choosing one starts its quiz; one session uses one bank only. One question is shown at a time.

- The header shows the bank's name and a "Banks" button that returns to the picker. Choosing a bank, the Banks button and browser Back/Forward each move between picker and bank (each change is a history entry, so the phone Back gesture returns to the picker). The chosen bank is kept in the URL as `?bank=<id>`: reload and bookmarks keep the bank, while `./` or an unknown id shows the picker. The Home Screen icon opens the picker. Progress is separate per bank.

- A coloured bar shows the bank total and the count per status: right, guessed, wrong, unseen, and partial and shown when there are any. The header shows the streak: right answers in a row in this bank.
- The panda's speech bubble shows the question's type, points and id (the id helps when reporting a bad question), then the result and the score.
- Tap the panda to shoot it: it lies still until you go back to the picker. Use this if it distracts you.
- Colours follow the device's light or dark setting. Animations are off when the device asks for reduced motion.
- Submit stays disabled until an option is picked (single/multi). Written questions have a "Review answer" button instead, always enabled: writing is optional and the text is never saved. After Submit, inputs lock and feedback shows: per-option correct-ticked / correct-missed / wrong-ticked / wrong-unticked marks, each option's explanation under it, the score `x / max` to 2 decimals, the overall explanation and the source.
- For single/multi questions there are two buttons after Submit: "Next (I guessed)" and "Next", to record whether you actually answered or guessed.
- Written questions are self-marked: your text and the model answer are shown side by side (stacked on a phone), then you choose "Correct", "Wrong" or "Partial", which also moves to the next question. Partial is recorded as guessed, so it comes back for review like a guessed question.
- The Stats screen shows the counts, "Last export: N days ago" (or "never"), Export progress, Import progress and Reset progress (with a confirm dialog). Progress is saved automatically in the browser; export/import is a rare backup. Add the page to the Home Screen to keep its storage.

## Develop

- `npm start`: serve the page at http://localhost:8080. Opening `index.html` straight from disk does not work: browsers block ES modules and `fetch` on `file://` URLs.
- `node --test`: run the tests.
- `node scripts/validate-bank.mjs [bank file]`: validate one bank file, or with no argument `banks/index.json` and every bank it lists.

Banks live in `banks/<id>/` (`bank.json` and `images/`), listed with display names in `banks/index.json`.

### Add a quiz

1. Write the import file (format: `docs/CONTRACTS.md`, "Import file"), with images beside it in an `images/` folder.
2. Dry run, into an existing bank or a new one:
   - `node scripts/add-quiz.mjs <import file> --bank <id> --dry-run`
   - `node scripts/add-quiz.mjs <import file> --new <id> --name "<display name>" --dry-run`
3. Run the same command without `--dry-run`, then commit `banks/`.

Renaming or deleting a bank, or moving questions between banks, is done by hand (edit the files).

The import file can also be written by the plugin's `/md-to-quiz-json` skill (see below).

## Claude Code plugin

```
/plugin marketplace add Oshawotttt/gamified-quizzes
/plugin install quizzer@gamified-quizzes
```

| Command | Does |
|---|---|
| `/format-quiz-docs` | Turns quiz screenshots or text into Questions and Answers docs |
| `/generate-quiz-docs` | Writes a new practice quiz from examples and course content |
| `/build-quiz-html` | Builds an offline HTML quiz page from a Questions doc |
| `/md-to-quiz-json` | Converts an Answers doc into an import file for a question bank |

To write questions for a bank, run the first two with `md`: `/md-to-quiz-json` reads Markdown, not Word. Installing, updating and all options are in the [plugin README](plugin/README.md).

To try local changes to the plugin, run `claude --plugin-dir ./plugin`.

### Release a new version (maintainers)

1. Edit the plugin in `plugin/`.
2. Bump `version` in `plugin/.claude-plugin/plugin.json`. Without a new version, users keep the old copy.
3. Run `claude plugin validate ./plugin` and `node --test`, then merge to `main`.

Docs: `docs/ARCHITECTURE.md`, `docs/CONTRACTS.md`, `docs/adr/`.

## Out of scope

- Generating questions on the site itself. The plugin does that in Claude Code.
- Adding questions to a bank automatically: you run `scripts/add-quiz.mjs` yourself.
