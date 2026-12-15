# Site revamp: handover

Drafting is done up to the look below. Nothing is built: `frontend/`, `index.html` and `test/` are unchanged. Work so far is on branch `frontend/revamp`, in `design/` only.

## What to open

| File | What it is |
|---|---|
| `design/site/index.html` | Latest mockup: picker, search, question, right, wrong; phone and laptop; day and night. Built by `node design/site/build.mjs` with `design/site/look.css` |
| `design/mascot/moods.html` | The panda's moods with their motion, and the shooting scene. Built by `node design/mascot/panda.mjs` |
| `design/mascot/panda-art.mjs` | Source of the panda: `pandaSvg(mood)`, `GUN_SVG`, `PROPELLER` (streak icon). No DOM access |
| `design/mascot/moods/*.svg` | One still per mood |

Published copies, private to the owner: [site look](https://claude.ai/artifact/CD9KNdQr6PkveoMu2P7u6g), [panda moods](https://claude.ai/artifact/Nk4uoRY45wjq7cuqDNYJAC).

The motion CSS is inside `design/mascot/panda.mjs`. `design/mascot/build.mjs`, `shared.mjs`, `index.html` and `panda-a` to `panda-e` are the first round of rejected drafts; ignore them.

## Decided by the user

- **Use:** mostly phones, and it must also work normally on a laptop. Support light and dark.
- **Panda: approved.** Two soft cheek tufts only (more fur looked weird), Happy has closed smiling eyes (wide eyes were creepy), and there is a simple dance.
- **Tap the panda to shoot it:** a gun appears and shoots it, it lies on the floor, and its animations stop. The purpose is to let people turn off a distracting panda.
- **Once shot, the panda stays dead until the user goes back to the homepage (the bank picker), where it is alive again.** So it stays dead across questions and a reload inside a bank, and tapping it again does not revive it (the moods page does revive on tap; that is for the preview only).
- **Day and night follow the device setting.** No switch button.
- **Look:** the blue colour scheme. No bubbles. The panda just floats. Day sky in light mode, night sky with stars in dark mode.
- **Right and wrong answers:** the panda stays in the same position as on the question; it does not move to a bottom panel.
- **Search:** question bank names only, not questions.
- **Streaks and confetti:** the user does not mind having them.

## Proposed in the mockup, not confirmed

- The final mockup as a whole has not been explicitly approved.
- The blood and forehead hole: shown before the panda was approved, and not objected to.
- Streak means right answers in a row, per bank. Wrong and partial reset it. A right answer marked "Next (I guessed)" neither adds to it nor resets it.
- Which mood goes with which event: see the captions in `moods.html`.
- Score and result sit in the speech bubble; Submit and Next stick to the bottom on a phone.
- Counts are shown as one coloured bar with labels in place of today's row of numbers.

## Not drafted yet

Stats screen, written questions, multi-answer and partial results, loading, error and empty states, search with no match, app icons and manifest colours.

## Notes for the build

- The picker mockup shows "21 of 66 tried". `banks/index.json` has no question totals, so this needs each `bank.json` loaded or a change to the index format (see `docs/CONTRACTS.md`).
- The site has no build step and loads nothing from a CDN. The mockups load Fredoka and Nunito from Google Fonts; the site should host them itself.
- Each panda drawing needs its own clip path id, which `pandaSvg` handles. Two drawings sharing an id break when one is hidden.
- At night the panda has a thin light outline, so its dark ears and paws stay visible.
- The mockups stop looping motion under `prefers-reduced-motion`. In the moods page a tap still plays the scene.
- The panda is an original drawing inspired by Kahoot's. Do not copy Kahoot's artwork: the site is public.
- Progress numbers and streaks in the mockup are samples; the banks and the question are real.
