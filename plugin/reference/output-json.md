# Output: import JSON

How `/format-quiz-docs` and `/generate-quiz-docs` write the `json` output: an import file for a gamified-quizzes question bank, built from an Answers.md. This file lists every rule. `validate-import.mjs` (next to this file) checks them.

## Input

- The Answers.md: the one just written, or the existing one the user gave. It must mark the correct options (`- **c. ... ✔**`) and hold an `Answer:` paragraph per question.
- A questions-only file (no ✔, no `Answer:`) cannot be converted. Use the sibling `-Answers.md` if it exists. Otherwise work out the answers and write the Answers.md first, per `quiz-rules.md` and `output-docs.md`.

## File name

`<name>.json`, next to the Answers.md or in the output location given. `<name>` is the H1 title without ` - Answers`, made safe per **File names** in `quiz-rules.md`: no spaces. Example: `Finals Practice Quiz 2 (Short) - Answers` gives `Finals-Practice-Quiz-2-Short.json`.

## Output shape

```json
{ "version": 1, "title": "<H1 title without ' - Answers'>", "questions": [ ... ] }
```

Never set `id`, `quiz` or `addedAt`: the import script assigns them, and the validator rejects them. Allowed question fields: `type`, `points`, `stem`, `options`, `answer`, `shuffle`, `modelAnswer`, `wordLimit`, `explanation`, `source`. Any other field is an error.

Write the file as 2-space indented JSON. Escape quotes, backslashes and newlines correctly (`\n` between markdown lines and `\n\n` between paragraphs).

## Mapping each `**Question N**` block

### Header line

- `(N points)` sets `points: N`. No points given: omit `points` (it defaults to 1).
- `(Select all that apply)` sets `type: "multi"`.
- Options present and no "select all": `type: "single"`.
- No options and a `Model answer:` blockquote: `type: "written"`.
- Options are exactly `True` and `False`: `type: "single"`, options `True` and `False` (keys `a`, `b`), and `shuffle: false`.

### Stem

- The stem is all the text between the header line and the first option line. For a written question, it ends before the `Answer` paragraph.
- Keep the markdown as it is: code fences, tables, numbered lists, bold, italics and inline code.
- Drop the `**Question N**` header line, the `**Word limit**` line and any `&nbsp;` lines.

### Options (single and multi)

- Each `- x. text` line is one option. Strip the `x. ` prefix, the surrounding `**` and the ` ✔` marker.
- Keys must be `a`, `b`, `c`, ... in order with no gaps. Use 2 to 8 options. If the source has more than 8 options or broken letters, stop and report the question.
- `answer` is the list of ✔ keys in order. A `single` question has exactly 1 key, and a `multi` question has at least 1 key. If the ✔ marks and the `Answer: **...**` line disagree, stop and report the question.
- Set `shuffle: false` if any option refers to the position or letter of another option, such as "All of the above", "Both a and b" or "None of these". Omit `shuffle` otherwise.

### Every option needs an `explanation` (non-empty)

- Start with `Correct.` or `Wrong.` on a `single` question. Start with `True.` or `False.` on a `multi` question.
- Take the reason from the `Answer:` paragraph when it names that option, as in "(a) describes interrupt-driven I/O" or "Trap: S waited longest".
- If the paragraph says nothing about an option, write one or two short sentences that say why the option is right or wrong. Base them on the stem and the answer reasoning. Do not add facts the answer paragraph does not support. If you cannot say why, write only `Wrong.` or `False.`
- Never refer to an option by its letter, here or in the question's `explanation`: the site shuffles options, so letters change. Name the option by its content.

### `explanation` and `source`

- The `Answer:` paragraph has the form `Answer: **<key or value>** (<source tag>). <reasoning>`.
- `source` is the text inside the first parentheses after the answer, without the parentheses. Examples: `from course: Week 02 - Interrupts.pptx slides 33, 37`, `given`, `own answer`.
- `explanation` is the general reasoning: the part that is not about one option. Keep the markdown, including any lists or tables that follow the paragraph before the next question. Remove the sentences that you moved into option explanations, unless they also explain the main answer.

### Written questions

- `modelAnswer` is the blockquote after `Model answer:`, with the leading `> ` or `>` removed from each line. Keep the markdown.
- `source` is the parenthesised tag in `Answer (...)`.
- Set `wordLimit` only when the quiz intro or the question gives a word guide, such as `**Word limit**: Maximum 300 words.` or "about 250 words each". Use that number.
- Do not set `options`, `answer` or `shuffle` on a written question. Omit `explanation` unless the source has reasoning besides the model answer.

## Images

- In every markdown field, an image must be `![alt](images/<file>)`. The file name must have no `/`, no spaces and no `..`. Its extension must be one of `.png .jpg .jpeg .gif .webp .svg`.
- Each image the markdown refers to must be in an `images/` folder next to the output JSON. Copy it there if it is not. Rename it to fit the rules above, and update the reference to match.
- Give every image a short alt text that describes it.
- If an image file cannot be found, stop and report the question and the path.

## Validate

Run the validator next to this file (needs Node.js 18 or later):

```
node <folder of this file>/validate-import.mjs <output .json>
```

- Fix every error it prints and run it again, until it prints `OK: N question(s) valid`.
- A `duplicate stem` line means two questions in the file have the same stem. Tell the user.

If the current directory is the `gamified-quizzes` repo (it has `scripts/add-quiz.mjs`), also run:

```
node scripts/add-quiz.mjs <output .json> --bank <id> --dry-run
```

- `<id>` is a bank id from `banks/index.json`. Ask the user which bank if it is not clear. For a bank that does not exist yet, use `--new <id> --name "<display name>" --dry-run` instead.

- A skipped duplicate is not an error. It means the bank already has that stem. Tell the user which questions were skipped.
- Never run it without `--dry-run`. Adding to the bank is the user's step.

Rule source: `../lib/bank.js` and `../lib/import.js`, relative to this file's folder. In the `gamified-quizzes` repo, `docs/CONTRACTS.md` describes them.

## Report

Tell the user:

- The output path and the number of questions by type.
- The option explanations that you wrote yourself (the answer paragraph had no reason for them), listed by question number, so they can check them.
- Any question you stopped on, with the reason.
- The command to add it, run in the gamified-quizzes repo: `node scripts/add-quiz.mjs <output .json> --bank <id>` (or `--new <id> --name "<display name>"` for a new bank).
