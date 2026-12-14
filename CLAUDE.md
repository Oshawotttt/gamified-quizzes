<!-- docs-map:start -->
## Docs map

Read a doc only when its row matches the task.

| Doc | Covers | Read when |
|---|---|---|
| `docs/CONTRACTS.md` | Bank index, bank and import file formats, marking, progress store, selection and session interfaces | Changing a `frontend/js/` or `plugin/lib/` module, the bank or index format or the import script |
| `docs/ARCHITECTURE.md` | Folders, module map, progress storage on the device, out-of-scope items | Touching structure, storage or adding a module |
| `docs/adr/` | One decision per file (`NNNN-title.md`) | Before changing the bank storage format or past decisions |
| `README.md` | Using the quiz page, dev commands, adding a quiz, releasing the plugin, project scope | Setting up, adding questions, changing page behaviour or releasing the plugin |
| `plugin/README.md` | Installing the `quizzer` plugin, its skills, the question format, images, the offline HTML page | Changing or using a skill in `plugin/skills/` |
<!-- docs-map:end -->

## Writing skills

- When writing or editing a skill, tell the skill to name every file it creates without spaces: replace spaces with `-` and drop characters other than letters, digits, `.`, `_` and `-`. Example: `Finals Practice Quiz 2 (Short) - Questions` becomes `Finals-Practice-Quiz-2-Short-Questions.md`.

## Testing skills

- Every time you test a Claude skill, spawn a fresh subagent to run it. The skills set `disable-model-invocation: true`, so the subagent cannot invoke them: tell it to read the skill's `SKILL.md` (and the files it references) and follow the steps, with the arguments to use.
