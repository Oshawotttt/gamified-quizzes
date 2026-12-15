---
name: format-quiz-docs
description: Turns quiz screenshots, text (incl. eLearn quiz review screenshots) or existing quiz docs into a questions-only doc and a questions-with-answers doc (Word or Markdown), an offline HTML quiz page, or a question-bank import JSON. Run only when the user invokes /format-quiz-docs.
argument-hint: "[word|md|html|json] [source file] [output path]"
disable-model-invocation: true
---

# Format quiz docs

Arguments: $ARGUMENTS

1. Read `../../reference/quiz-rules.md` and `../../reference/questions-format.md` (relative to this file). Follow `quiz-rules.md` for arguments, output formats, file names, marks, finding answers and eLearn rules. Follow `questions-format.md` for the layout of each question.
2. Collect the source: screenshots, text or files the user attached or pointed to. None given:
   - `html` or `json` requested: use the newest `*-Questions.md` or `*-Answers.md` in the working folder, with its sibling (same `<name>`). Both formats come from this one quiz.
   - Otherwise, or none found: ask for it.

   **Source already a formatted `.md` doc** (a Questions.md that follows `questions-format.md`, or an Answers.md with ✔ and `Answer:` paragraphs): do not rewrite it. If `html` and `json` are the only formats requested and the doc each one needs exists (the source or its sibling), skip to step 6. Otherwise write only the missing docs: `json` from a Questions.md with no sibling Answers.md needs the answers worked out first (step 4). A Questions doc made from an Answers doc keeps no answers.
3. Extract every question and option exactly as written. Keep the original order. Do not reword.
   - Figures (graph, diagram, table image, code image) in a question or option: follow **Images** in `quiz-rules.md`. Use the image the user supplied for that question (`Q<N>.png`, `Q<N>-2.png`, ...). Otherwise crop the figure from the screenshot yourself, per the crop steps there.
   - Ask the user only for figures you could not crop after 3 tries. List each question number in one message.
4. Work out each answer: from the source (apply the eLearn rules to screenshots), else from course content, else your own.
5. Follow `../../reference/output-docs.md`: write the Questions doc and the Answers doc in the requested formats and location (`html` and `json` need the `.md` docs). Put each image in both docs, at the same spot: an image line in `.md`, the inserted image in `.docx`. To mark a correct option whose text is an image, bold the letter and put ✔ after the image, e.g. `- **a.** ![Bar chart A](images/<name>-Q2.png) ✔`.
6. `html` requested: follow `../../reference/output-html.md`. `json` requested: follow `../../reference/output-json.md`.
7. Report what those files ask for, plus every file path written, how many answers are tagged `(own answer)`, the `images/` folder and image count if any, and each question number whose image you had to ask for.
