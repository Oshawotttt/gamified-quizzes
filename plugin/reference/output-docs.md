# Output: Word and Markdown docs

How `/format-quiz-docs` and `/generate-quiz-docs` write the `word` and `md` outputs. Always two docs: `<name>-Questions` and `<name>-Answers`, as `.docx` or `.md`. `<name>` follows **File names** in `quiz-rules.md`: no spaces. The `html` and `json` outputs are built from the `.md` docs.

For `.docx`, use the `anthropic-skills:docx` skill.

## The two docs

Write both docs in the format in `questions-format.md` (next to this file): title heading, question headers, stem, options, written questions. In `.docx`, keep the same text and order.

1. **Questions doc**: for attempting the quiz.
   - Questions and options only.
   - No answers, hints, explanations, ticks or highlights. Nothing that gives the answer away.
   - Number every question. Label options a, b, c, d...
   - Mark multi-select questions "(Select all that apply)". Give true/false questions the options `a. True` and `b. False`.
   - Leave answer space (blank lines) under short-answer and open questions.
2. **Answers doc**: for checking answers.
   - Same questions, same numbering and option order.
   - Mark each correct option clearly, e.g. bold plus ✔. For multi-select, list every correct option.
   - In `.md`, title the doc `# <title> - Answers`, write a correct option as `- **c. <text> ✔**`, and end each question with `Answer: **<letters>** (<source tag>). <1-2 line explanation>`. For a written question, end with `Answer (<source tag>). Model answer:` and the model answer as a `>` blockquote.
   - Add a 1-2 line explanation per question where it helps. For `json`, every question with options needs one.
   - Tag each answer with its source:
     - `(given)`: the quiz showed the answer.
     - `(from course: <file>)`: you found it in the course content.
     - `(own answer)`: general knowledge, not confirmed by course content. Flag these so the user can double-check.

## Images in the docs

- `.md`: add the image line (`![<alt text>](images/<file>)`) where the figure appears, per `questions-format.md`. The doc references the file; it does not embed it.
- `.docx`: insert the image file from `images/` into the document (`anthropic-skills:docx` skill), at the same spot as the Markdown image line: on its own paragraph in the stem, or inside the option. Scale it to fit the page width. The user does not paste images by hand.
- Both the Questions doc and the Answers doc show every image.
- No remote images. Every image is a local file in `images/`.
