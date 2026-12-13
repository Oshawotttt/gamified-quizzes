# Keep the quizzer plugin in the site repo, in plugin/

The plugin that writes questions and the site that shows them depend on one import-file format. They were two repos (`elearn-html-quiz` and this one), and the `md-to-quiz-json` skill had its own npx installer that copied the validation code. The plugin now lives in `plugin/`, with its git history, and installs through a Claude Code marketplace in this repo.

## Considered options

- Two repos, with a link or a git submodule: rejected, a format change would need matching changes in both.
- The npx installer: rejected, the plugin system already handles installing, versions and updates.
- The repo root as the plugin: rejected, an install would copy the question banks and the site.

## Consequences

- `bank.js` and `import.js` live in `plugin/lib/`, because an installed plugin cannot read files outside its own folder. The site and scripts import them from there.
- `npx github:Oshawotttt/gamified-quizzes` no longer works, and the plugin `create-quiz` is now `quizzer`. Both need a reinstall.
