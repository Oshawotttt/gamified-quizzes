# Number the banks and list them newest first

**Status:** approved
**Base commit:** c8654ed4904b66aebb4835578ad52a43adb48633
**Repo:** `d:\SMU\gamified\gamified-quizzes`
**Commands:**
- Full test suite: `node --test`
- Single test file: `node --test test/bank.test.mjs`
- Typecheck: none
- Lint: none
- Bank validation: `node scripts/validate-bank.mjs`

## Dependencies and blockers

| Subtask | Blocked by |
|---|---|
| S1 | none |

Run order: S1.

External blockers: none

## Branch plan

Starting branch: `feat/bank-ordering`

| Order | Branch | Based on | Subtasks |
|---|---|---|---|
| 1 | `feat/bank-ordering` | none | S1 |

## Out of scope

- All frontend work: no file in `frontend/` and no `index.html` change (user: "frontend is out of scope for this spec"). `transient`
- The search bar, which is purely frontend. The user has settled that it searches bank names. Recorded by S1 in `docs/TODO.md`.

## Subtasks

### S1: Number the banks and list them newest first

- **Goal**: every bank in `banks/index.json` has a number that rises with each new bank, and the index lists the highest number first, so the picker shows the newest bank at the top.
- **Blocked by**: none
- **Branch**: `feat/bank-ordering`
- **Order on branch**: 1
- **Files**: `banks/index.json`, `plugin/lib/bank.js`, `scripts/add-quiz.mjs` (including its header comment), `test/bank.test.mjs`, `test/banks.test.mjs`, `test/import.test.mjs`
- **Seams**:
  - `validateIndex(json)`: catches missing, invalid, duplicate or out-of-order numbers; misses whether the numbers match the real creation order.
  - `node scripts/add-quiz.mjs <file> --new <id> --name "<name>"`: catches a wrong number or position for a new bank; misses how the page shows the list.
- **Decisions**:
  - "i want newest first" (`user`). Newest means most recently created; adding questions to a bank does not move it. Doc delta.
  - "somesort of bank id that's in order" (`user`): each index entry is `{ "id", "number", "name" }`, where `number` is an integer >= 1. "separate number is fine" (`user`). Doc delta.
  - The existing `id` values do not change (`user`): `id` names the bank's folder, its `?bank=` link and its saved progress. Doc delta.
  - Existing banks are numbered by creation date: `cs203` 1, `cs203-deployment` 2, `cs203-hard` 3 (`code: git history of banks/index.json`). `transient`
  - Index order stays the picker order, so the page needs no change (`docs: docs/adr/0002-multiple-banks.md`). Already documented.
  - `validateIndex` requires `number` on every bank and requires the numbers to be strictly descending down the list. Gaps are allowed, because a bank can be deleted by hand. Doc delta.
  - `add-quiz.mjs --new` gives the new bank the highest existing number plus 1, or 1 when the index is empty, and inserts it at the start of `banks`. Doc delta.
  - The index `version` stays 1. `transient`
  - `loadIndex` still returns only `{ id, name }` (`code: frontend/js/banks.js`). Already documented.
- **Acceptance criteria**:
  - [x] `node -e "console.log(JSON.parse(require('fs').readFileSync('banks/index.json','utf8')).banks.map(b=>b.number+'='+b.id+'='+b.name).join())"` prints `3=cs203-hard=CS203-Hard,2=cs203-deployment=CS203-Deployment,1=cs203=CS203`.
  - [x] `validateIndex` accepts descending numbers, including with gaps: `test/bank.test.mjs`.
  - [x] `validateIndex` reports an error naming `banks[i].number` when the number is missing, 0, negative, not an integer, a string, a duplicate, or higher than the one before it: `test/bank.test.mjs`.
  - [x] `--new demo --name "Demo Bank"` gives an index of `[{ id: "demo", number: <highest + 1>, name: "Demo Bank" }, ...existing banks unchanged]`: `test/import.test.mjs`, updating the existing `add-quiz --new creates the bank folder...` test.
  - [x] `--new` on an index with `banks: []` gives the new bank number 1: `test/import.test.mjs`.
  - [x] `--bank`, `--dry-run` and failed runs leave the index byte-identical: existing tests in `test/import.test.mjs`, changed only where a fixture needs `number`.
  - [x] `loadIndex` returns `{ id, name }` entries in index order: existing tests in `test/banks.test.mjs`, changed only where a fixture needs `number`.
  - [x] `node scripts/validate-bank.mjs` exits 0.
  - [x] `node --test` passes.
  - [x] `git status --porcelain -- frontend index.html` and `git diff --name-only <base commit> -- frontend index.html` print nothing.
- **Doc deltas**:
  - `docs/CONTRACTS.md`, "Bank index and bank file": the `number` field and its rules, the updated example, list order is newest created bank first, what `validateIndex` checks, and that `id` is never renamed to reorder banks.
  - `docs/CONTRACTS.md`, "Import file": how `--new` picks the number and inserts the bank at the start of the index.
  - `docs/ARCHITECTURE.md`, Folders: `index.json` holds id, number and display name, newest first.
  - `README.md`, "Play": the picker lists the newest bank first.
  - `docs/TODO.md`: replace "Add order to the banks (chronological) & add search bar" with "Add a search bar to the picker (frontend only, searches bank names)".
  - No doc needed: `validateIndex` compares each number with the last valid number before it, so an invalid number (missing, 0, a string) gives one error and does not affect the order check of the banks after it.

## Human checks

- [ ] S1: run `npm start` and open http://localhost:8080. Expected: CS203-Hard, CS203-Deployment, CS203, top to bottom. Open CS203: progress saved before the change is still there.
