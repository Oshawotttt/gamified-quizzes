# Output: HTML quiz page

How `/format-quiz-docs` and `/generate-quiz-docs` write the `html` output: a quiz page with no answers, built from a Questions.md.

Files used (next to this file):
- `quiz-template.html`: the page. It has one placeholder, `{{QUESTIONS}}`.
- `questions-format.md`: the Questions.md format the page reads, including image lines (section **Images**).

## File names

`<name>` follows **File names** in `quiz-rules.md`: no spaces. Example: `Finals Practice Quiz 2 (Short)` gives `Finals-Practice-Quiz-2-Short.html`.

## Output layout

- **Quiz with no images**: `<output folder>/<name>.html`. One self-contained file.
- **Quiz with images** (the Questions.md has at least one image line `![<alt>](images/<file>)`):
  - `<output folder>/<name>/<name>.html`
  - `<output folder>/<name>/images/<file>` for every image the Questions.md references.

  The `<name>/` folder is the thing the user zips and sends. The page loads its images from the `images/` folder beside it, so the two must stay together.
- The `-Questions.md` and its own `images/` folder stay where they are, outside the `<name>/` folder.
- `<name>/` already exists: overwrite files with the same names and leave every other file in it.

## Steps

1. **Take the Questions.md**: the one just written, or the existing one the user gave. It must follow `questions-format.md`. `<output folder>` is the output location in the arguments, else the folder of the Questions.md.
2. **Check the images.** List every image path in the Questions.md (`grep -o "!\[[^]]*\](images/[^)]*)"`). Each path is relative to the folder of the Questions.md.
   - No image lines: use the no-image layout. Skip to step 3.
   - Any image file missing: stop before writing the `.html`. Tell the user each question number and path that is missing.
   - All present: use the image layout.
3. **Copy the template.** Copy `quiz-template.html` with a shell copy (`cp` or `Copy-Item`) to:
   - no images: `<output folder>/<name>.html`
   - images: `<output folder>/<name>/<name>.html` (create `<name>/` first)

   Never write or rewrite the template by hand.
4. **Copy the images** (image layout only). Create `<output folder>/<name>/images/`. Copy (shell copy) each image the Questions.md references, and only those, from the `images/` folder next to the Questions.md into it. Keep each file name exactly as written in the image line, including its case. Leave the originals where they are.
5. **Prepare the question text.** Take the full text of the Questions.md, from the `# <title> - Questions` line to the end. Replace every `</script` (any case) with `<\/script`. The page reads it back as `</script`. Change nothing else. Image lines stay exactly as written.
6. **Fill the placeholder.** Use the Edit tool on the `.html` from step 3: replace `{{QUESTIONS}}` with the text from step 5. Make no other edit.
7. **Check.**
   - `{{QUESTIONS}}` no longer appears in the `.html`.
   - The number of `**Question N**` headers in the `.html` equals the number in the Questions.md.
   - The `.html` contains no answer key.
   - Image layout: every `images/...` path in the `.html` exists under `<name>/images/` (`grep -oiE "images/[A-Za-z0-9._-]+\.(png|jpe?g|gif|webp)"` on the `.html`, then `ls` each under `<name>/`).
8. **Report:**
   - the `.html` path and the question count
   - image layout: the `<name>/` folder path and the image count. Tell the user to zip and send this whole folder, so the images travel with the page.

   Tell the user: open the `.html` by double-clicking it; in Chrome or Edge the first answer opens a Save dialog for autosave to `<name>-attempt.md`.
