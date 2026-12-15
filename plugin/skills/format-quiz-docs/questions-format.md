# Questions.md format

The format of every Questions doc in Markdown. It covers every quiz that `/format-quiz-docs` and `/generate-quiz-docs` produce. `/build-quiz-html` reads it back, so keep to it exactly.

The Answers doc uses the same headings, numbering and option order (see `quiz-rules.md`).

## Layout

```markdown
# <title> - Questions

<optional intro paragraph: course, marks, time, instructions>

**Question 1** (2 points)

<stem>

- a. <option>
- b. <option>
- c. <option>
- d. <option>

**Question 2** (2 points) (Select all that apply)

<stem>

- a. <option>
- b. <option>
- c. <option>
- d. <option>
- e. <option>

**Question 3** (10 points)

<stem>

**Word limit**: Maximum 300 words.

**Background (Questions 4-5)**

<text, tables, code or images that questions 4 and 5 share>

**Question 4** (4 points) (Put in order)

<stem>

- a. <item>
- b. <item>
- c. <item>

**Question 5** (1 point) (Short answer)

<stem>
```

## Title

- First line: `# <title> - Questions`. Exactly one `#` heading in the file.
- `<title>` is the quiz name as shown, with spaces, e.g. `# Finals Practice Quiz 2 (Short) - Questions`. Only the file name drops spaces (see `quiz-rules.md`).

## Intro

- Optional. One or more paragraphs between the title and the first question or background.
- Put course-wide instructions here: total marks, time, how written answers are marked.

## Question header

- One line per question: `**Question N**`, then optional markers, in this order:
  - `(P points)`: marks for the question. `(1 point)` for 1. Leave it out when the source shows no marks.
  - One type marker, only for these types:
    - `(Select all that apply)`: multi-select.
    - `(Put in order)`: ordering.
    - `(Short answer)`: short answer.
- Number questions 1, 2, 3, ... with no gaps, in source order.
- Examples: `**Question 4**`, `**Question 4** (2 points)`, `**Question 4** (2 points) (Select all that apply)`, `**Question 4** (3 points) (Put in order)`.

## Background

Information that several questions share: a case, scenario, table, code listing or figure.

```markdown
**Background (Questions 3-5)**

A system has one CPU and uses round robin with a quantum of 2 ms.

| Process | Arrival | Burst |
|---|---|---|
| P1 | 0 | 5 |
```

- Header: `**Background (Questions A-B)**` on its own line, or `**Background (Question A)**` for one question. A and B are the first and last question numbers it applies to.
- Put it directly above question A. It ends at the next question or background header.
- The text allows the same Markdown as a stem, including image lines.
- Write it once. Do not repeat it in the stems. The quiz page shows it above question A and lets the student open it again inside every later question of the range.
- Text for the whole quiz goes in the intro, not in a background.

## Stem

- Everything after the header and before the options (or before the next question).
- Markdown allowed: paragraphs, **bold**, *italic*, `inline code`, fenced code blocks, numbered and bulleted lists, tables.
- A bulleted list in the stem must not start with `a. ` after the `- `, because that starts the options. Other lists, such as `- i. ` and `- ii. `, are safe.
- HTML tags: see **HTML tags**.
- Never put answers, hints or explanations in the stem.

## Options

- One line each: `- a. <text>`, `- b. <text>`, ... `- z. <text>`, then `- aa. <text>`, `- ab. <text>`, ... Keep every option of the source; there is no maximum.
- Lowercase letters, in order, starting at `a`, no gaps. At least 2 options.
- Option text stays on one line. Inline Markdown (`code`, **bold**, *italic*) and the tags in **HTML tags** are allowed.
- Options come after the stem, as the last block of the question.

## HTML tags

- These tags render in the intro, backgrounds, stems and options, as a matched pair with no attributes: `<sup>`, `<sub>`, `<b>`, `<strong>`, `<i>`, `<em>`, `<u>`, `<s>`, `<kbd>`. `<br>` also renders. Example: `O(N<sup>2</sup>)`, `log<sub>2</sub> N`.
- Any other tag, or one with attributes, shows as plain text.
- To show a tag itself, put it in inline code: `` `<b>` ``. Inline code and code blocks never render tags.

## Question types

| Type | Header | Options |
|---|---|---|
| Single choice | `**Question N** (P points)` | `- a.`, `- b.`, ... |
| Multi-select | `**Question N** (P points) (Select all that apply)` | `- a.`, `- b.`, ... |
| Ordering | `**Question N** (P points) (Put in order)` | `- a.`, `- b.`, ...: the items to order |
| True/false | `**Question N** (P points)` | exactly `- a. True` and `- b. False` |
| Short answer | `**Question N** (P points) (Short answer)` | none |
| Written (essay, open) | `**Question N** (P points)` | none |

- True/false is a single-choice question with the two options `True` and `False`.
- Short answer is for a term, a number, a phrase or 1-2 sentences. Use Written for anything longer.

## Ordering questions

- List the items as options, in the order the source shows them. Never list them in the correct order: if the source does, shuffle them.
- The page gives each item a dropdown with the positions 1 to the number of items. 1 is first. Say in the stem what first means when it is not obvious, e.g. "from smallest to largest".

## Short answer questions

- No options. A word limit is optional, written as for **Written questions**. Without one the page shows no word count.

## Written questions

- No options.
- Optional last line: `**Word limit**: Maximum N words.` Leave it out to use the default of 250 words.
- In a `.md` Questions doc, leave answer space under the stem with `&nbsp;` lines, one per paragraph:

```markdown
**Question 16** (10 points)

Explain why chained allocation performs badly for random access.

**Word limit**: Maximum 200 words.

&nbsp;

&nbsp;
```

## Images

A question may show figures: graphs, diagrams, table images, code images. Each figure is one image line. The image files live in an `images/` folder next to the doc (see **Images** in `quiz-rules.md`).

### Line format

```markdown
![<alt text>](images/<file>)
```

- `<alt text>`: a short description of the figure, e.g. `Line graph of demand over time`. It shows when the image is missing.
- `<file>`: `<name>-Q<N>.<ext>` for the first image of question N, `<name>-Q<N>-<k>.<ext>` (k = 2, 3, ...) for the next ones. `<name>` is the safe quiz name (see **File names** in `quiz-rules.md`).

### Path rule

- The path always starts with `images/`. It is relative to the doc (`.md`) or the `.html`.
- No subfolders, no spaces, no `..`, no backslash, no scheme.
- Allowed extensions: `png`, `jpg`, `jpeg`, `gif`, `webp`.
- The quiz page accepts exactly the paths that match `^images/[A-Za-z0-9._-]+\.(png|jpe?g|gif|webp)$` (case-insensitive). It shows any other `![...](...)` as plain text.
- No remote images: never `http://`, `https://` or `//` paths. The quiz page makes no network requests.

### Placement

- In the stem: on its own line, after the stem text and before the options, with a blank line above and below.

```markdown
**Question 1** (2 points)

Which trend does the graph show?

![Line graph of demand over time](images/Finals-Quiz-Q1.png)

- a. Rising
- b. Falling
```

- In an option: the image line is the option text, or part of it.

```markdown
- a. ![Bar chart A](images/Finals-Quiz-Q2.png)
- b. ![Bar chart B](images/Finals-Quiz-Q2-2.png)
```

- Not in the title or question header.

### Answers doc

The Answers doc repeats the same image lines, at the same spots, with the same paths.

## Spacing

- One blank line between the title, intro, each header, stem block and option list.
- No horizontal rules (`---`) between questions.
