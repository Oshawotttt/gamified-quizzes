# Quiz doc rules (shared by /format-quiz-docs and /generate-quiz-docs)

## Arguments

`$ARGUMENTS` may give:
- Output formats, one or more of: `word`/`docx`, `md`, `html`, `json`. None named: default to `word`.
- Source: a path to an existing file or folder of source material.
- Output location: any other folder or file path. None given: write next to the source files, or to the current working directory.

A bare word is a format; a path such as `quiz.md` is a file, not the `md` format.

| Format | Writes | How |
|---|---|---|
| `word` | `<name>-Questions.docx`, `<name>-Answers.docx` | `output-docs.md` |
| `md` | `<name>-Questions.md`, `<name>-Answers.md` | `output-docs.md` |
| `html` | an HTML quiz page with no answers, built from `<name>-Questions.md` | `output-html.md` |
| `json` | `<name>.json`, an import file for a question bank, built from `<name>-Answers.md` | `output-json.md` |

`html` and `json` are built from the `.md` docs, so they also write both `.md` docs. Exception: an existing formatted `.md` doc given as the source is used as is, never rewritten. Read `output-docs.md` (next to this file) whenever you write a doc, and `output-html.md` or `output-json.md` only when that format is requested.

## File names

Take the quiz title from the source, or the source file/folder name. No spaces in file names. Build `<name>` from the title:

1. Replace each space with `-`.
2. Drop every character other than letters, digits, `.`, `_` and `-`.
3. Collapse repeated `-` into one.
4. Trim `-` from both ends.
5. Keep the case.

Example: title `Finals Practice Quiz 2 (Short)` gives `Finals-Practice-Quiz-2-Short-Questions.md` and `Finals-Practice-Quiz-2-Short-Answers.md`.

The rule applies to every file and folder you create: `.md`, `.docx`, `.html`, `.json` and images. The title inside the doc keeps its spaces.

## Images

Use this section when a question has a figure: a graph, diagram, table image or code image. The image line format and where it goes are in **Images** in `questions-format.md`.

### Folder and names

- Put image files in an `images/` folder next to the docs, e.g. `<output folder>/images/`.
- Name them `<name>-Q<N>.<ext>` for the first image of question N, then `<name>-Q<N>-2.<ext>`, `<name>-Q<N>-3.<ext>`, ... `<name>` is the safe quiz name (see **File names**). Example: `images/Finals-Practice-Quiz-2-Short-Q4.png`.
- File names have no spaces. Allowed extensions: `png`, `jpg`, `jpeg`, `gif`, `webp`. Crops are saved as `.png`.
- Number images in the order they appear in the question: stem first, then options a, b, c, ...

### User-supplied images

The user may supply ready images named `Q<N>.png`, `Q<N>-2.png`, ... Copy each one (shell copy) to `images/<name>-Q<N>.png`, `images/<name>-Q<N>-2.png`, ... keeping its extension. Do not crop them.

### Cropping figures from screenshots

For every other figure, crop it out of the source screenshot yourself. The crop holds only the figure, never the whole screenshot.

1. Get the screenshot's pixel size with Pillow:
   `python -c "from PIL import Image; print(Image.open(r'<src>').size)"`
2. View the screenshot. Pick the figure's box as fractions of width and height (`l`, `t`, `r`, `b`). Add a small margin.
3. Crop with an inline Pillow command; do not write a script file:
   `python -c "from PIL import Image; im=Image.open(r'<src>'); w,h=im.size; im.crop((int(<l>*w), int(<t>*h), int(<r>*w), int(<b>*h))).save(r'<out>')"`
4. View the crop. It must hold the whole figure and none of:
   - question text
   - option text
   - ticks, crosses or ticked boxes
   - highlights
   - scores or marks
   - "Correct answer" feedback
   - anything else that gives the answer away

   Otherwise adjust the box and crop again.
5. After 3 failed tries: ask the user for that image, naming the question number.

## Marks

Include marks only when shown. Missing or partial marks: ignore them. Do not invent marks.

## Finding answers when not provided

1. Search the working folder and the folder of the source files for course content: lecture notes, slides, PDFs, `.md`/`.txt` files. Use Grep/Glob on the question's key terms.
2. Answer from that content first, and cite the file.
3. No match: answer from your own knowledge and tag it `(own answer)`.

## eLearn screenshot rules

eLearn may show the correct answers or may not. If it does not, find the answers yourself (see above).

### Multi-select (checkbox) answers

Each option has a box (ticked or empty, meaning the student chose it or not). On the left of the box there is a mark: a tick or a cross.

| Left mark | Box | Meaning | Correct answer |
|---|---|---|---|
| ✔ tick | ticked | choosing it was correct | option IS correct |
| ✔ tick | empty | not choosing it was correct | option is NOT correct |
| ✘ cross | ticked | choosing it was wrong | option is NOT correct |
| ✘ cross | empty | not choosing it was wrong | option IS correct |

Short form: the option is correct when (left tick AND box ticked) OR (left cross AND box empty).

Options with no left mark: eLearn gave no feedback on them. Work them out yourself and tag `(own answer)`.

### Single-choice and other types

A tick beside the chosen option means it is correct. A cross means it is wrong; the correct one is shown if eLearn displays it. Otherwise find it yourself.

Never copy the student's selections, ticks, crosses or scores into the Questions doc.
