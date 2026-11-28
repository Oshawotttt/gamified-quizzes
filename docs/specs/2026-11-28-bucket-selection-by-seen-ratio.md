# Bucket selection by seen ratio

**Status:** approved
**Base commit:** `8b9ff58b1e75a97603852f6c9453ca32f60dbcaa`
**Repo:** `d:\SMU\gamified\gamified-quizzes`

**Commands**
- Full test suite: `npm test` (runs `node --test`)
- Single test file: `node --test test/select.test.mjs`
- Typecheck: none
- Lint: none

## Dependencies and blockers

- S1: blocked by none.
- S2: blocked by S1.

Run order: S1, S2.

External blockers: none.

## Branch plan

Starting branch: `feat/selection-function`

| Order | Branch | Based on | Subtasks |
|---|---|---|---|
| 1 | `feat/selection-function` | none | S1, S2 |

## Out of scope

- Changing how statuses are derived (`questionStatus`). `transient`.
- Any UI showing the current tier or shares. `transient`.

## Interfaces

`js/select.js`, introduced by S2 (doc delta to `docs/CONTRACTS.md`):

```js
// Buckets by status: correct = right|shown, guessed = guessed, wrong = wrong|partial, unseen = unseen.
// Tiers in this order; the first whose maxUnseen >= the unseen ratio wins. Shares sum to 1.
export const TIERS = [
  { maxUnseen: 0,   shares: { correct: 0.10, guessed: 0.35, wrong: 0.55, unseen: 0.00 } },
  { maxUnseen: 0.2, shares: { correct: 0.05, guessed: 0.10, wrong: 0.25, unseen: 0.60 } },
  { maxUnseen: 1,   shares: { correct: 0.00, guessed: 0.05, wrong: 0.25, unseen: 0.70 } },
];
bucketShares(questionIds, attempts) => { correct: number, guessed: number, wrong: number, unseen: number }
// shares for the bank's current tier, before re-normalisation over non-empty buckets
pickNext(questionIds, attempts, { recent, rng }) => string | null   // unchanged signature
```

## Subtasks

### S1: Buckets only

- **Goal**: `pickNext` uses the bucket strategy for every bank size. `pickWeighted` and `LARGE_BANK` are gone. Shares are still today's `BUCKETS`.
- **Blocked by**: none
- **Branch**: `feat/selection-function`
- **Order on branch**: 1
- **Files**: `js/select.js`, `test/select.test.mjs`
- **Seams**:
  - `pickNext(questionIds, attempts, { recent, rng })`: catches strategy for small banks, recent window, empty and fully-recent banks; misses how the mix feels in use.
- **Decisions**:
  - "let's use buckets only" (user). Doc delta.
  - An empty bucket is never chosen; the shares of the non-empty buckets are re-normalised to sum to 1 (code: `js/select.js`; user asked "if a bucket is empty it won't choose from there at all right? and the weight will shift"). Doc delta.
  - Recent window: exclude the last `min(10, floor(n / 2))` shown, n = bank size (user: approved). Doc delta.
  - If exclusion empties the candidate set, the exclusion is dropped for that pick (docs: `docs/CONTRACTS.md`). Unchanged.
- **Acceptance criteria**:
  - [x] `pickWeighted` and `LARGE_BANK` are not exported from `js/select.js` (test in `test/select.test.mjs` imports the module namespace and checks).
  - [x] With 20 ids, bucket frequencies over 10 000 seeded picks are within 2 percentage points of `BUCKETS` (`test/select.test.mjs`).
  - [x] Recent window: for n = 4, 11, 20 and 100, none of the last `min(10, floor(n / 2))` of `recent` is returned in 1000 picks, and the id just outside the window can be returned (`test/select.test.mjs`).
  - [x] Empty bank gives `null`; a bank of size 1 returns its id even if it is in `recent` (`test/select.test.mjs`).
  - [x] `npm test` passes.
- **Doc deltas**:
  - `docs/CONTRACTS.md` Selection: remove `LARGE_BANK`, `pickWeighted` and the size switch; `pickNext` always picks by bucket; recent window is the last `min(10, floor(n / 2))` shown.
  - `docs/ARCHITECTURE.md` line "`select.js`: `pickNext` and the two strategies" becomes one strategy.
  - `pickBuckets` is no longer exported: its body is now `pickNext`, matching the **Interfaces** list (only `TIERS`, `bucketShares`, `pickNext`). Remove `pickBuckets` from `docs/CONTRACTS.md` Selection.
  - A recent window of 0 (banks of 1 question) excludes nothing; needed because `recent.slice(-0)` would return the whole list. Code-level detail, no doc beyond the window formula.

### S2: Four buckets, shares by seen ratio

- **Goal**: four buckets (`correct`, `guessed`, `wrong`, `unseen`); their shares depend on the bank's seen ratio, per `TIERS`.
- **Blocked by**: S1
- **Branch**: `feat/selection-function`
- **Order on branch**: 2
- **Files**: `js/select.js`, `test/select.test.mjs`
- **Seams**:
  - `bucketShares(questionIds, attempts)`: catches tier choice at each boundary and the share values; misses re-normalisation and the pick itself.
  - `pickNext(questionIds, attempts, { recent, rng })`: catches frequencies per bucket in each tier, re-normalisation when a bucket is empty, the correct-bucket pick rule; misses how the mix feels in use.
- **Decisions**:
  - "changes based on ratio of seen questions to total" (user). Doc delta.
  - "i think need seperate the buckets further to like wieghts. i want correct, guessed, wrong, unseeen" (user). `correct` = `right` | `shown` (code: `js/select.js`, today's known bucket); `guessed` = `guessed`; `wrong` = `wrong` | `partial` (user: "assume it as wrong"); `unseen` = `unseen`. A written answer self-marked partial has status `guessed` (docs: `docs/CONTRACTS.md`), so it goes in `guessed`. Doc delta.
  - "i want just 3 partitions. where the boundaries are 0, 10", then the boundary moved to 20 by the user's table. Tiers are on the unseen ratio (questions with status `unseen` / all bank ids) (user). Unseen ratio = questions with status `unseen` / all bank ids, not only the candidates left after the recent exclusion (user: confirmed). Shares (user, table confirmed; "increase 0-20 to 0.05, take from guessed"):

    | Tier (unseen ratio) | correct | guessed | wrong | unseen |
    |---|---|---|---|---|
    | >20% | 0.00 | 0.05 | 0.25 | 0.70 |
    | >0% to ≤20% | 0.05 | 0.10 | 0.25 | 0.60 |
    | 0% (all seen) | 0.10 | 0.35 | 0.55 | 0.00 |

    Doc delta.
  - Pick inside a bucket: `unseen`, `wrong`, `guessed` uniform random; `correct` the question with the oldest latest attempt (compares positions in `attempts`, lower index = older). `WEIGHTS`, `BUCKETS` are removed (user: "yes"). Doc delta.
  - If every non-empty bucket has share 0 for a pick (e.g. the only candidates left after the recent exclusion are `correct` in the `>20%` tier), the pick comes from the non-empty buckets with equal shares (user: "yes"). Doc delta.
  - Empty buckets are skipped and shares re-normalised, in every tier (user question; code: `js/select.js`). Doc delta (from S1).
  - All shares live in exported constants in `js/select.js`, one place (docs: `docs/CONTRACTS.md`). Doc delta.
- **Acceptance criteria**:
  - [x] `bucketShares` returns the tier's shares at unseen ratios 1, 0.5, 0.21, 0.20, 0.10, 0.01 and 0 (`test/select.test.mjs`).
  - [x] For each tier, 10 000 seeded `pickNext` picks over a bank in that tier with all its non-zero buckets non-empty give bucket frequencies within 2 percentage points of the tier's shares (`test/select.test.mjs`).
  - [x] Unseen >0% to ≤20% tier with `guessed` and `wrong` empty: `unseen` and `correct` split 0.60 : 0.05 re-normalised, within 2 percentage points (`test/select.test.mjs`).
  - [x] Unseen >20% tier: a `correct` question is never returned while another bucket has candidates; when every candidate is `correct` (rest in `recent`), a `correct` question is returned (`test/select.test.mjs`).
  - [x] A question whose latest attempt has outcome `partial` and `guessed: false` is counted in the `wrong` bucket (`test/select.test.mjs`).
  - [x] Each tier's shares sum to 1 (`test/select.test.mjs`).
  - [x] When the `correct` bucket is chosen, the pick is the question with the oldest latest attempt (`test/select.test.mjs`).
  - [x] `npm test` passes.
- **Doc deltas**:
  - `docs/CONTRACTS.md` Selection: the four buckets and their statuses (`partial` in `wrong`), `TIERS` with boundaries and values, `bucketShares`, unseen-ratio definition, pick rule per bucket, the all-zero-share fallback; `BUCKETS` and `WEIGHTS` removed.
  - `README.md` line "Partial is recorded as guessed, so it comes back for review like a guessed question" stays true (written partial has status `guessed`); no change. `transient`.
  - `bucketShares` returns a copy of the tier's shares, so a caller cannot change `TIERS`. Code-level detail; note in `docs/CONTRACTS.md` that it returns a new object.
  - An empty bank has unseen ratio 0 (avoids 0/0); `pickNext` returns `null` before shares matter. Note in `docs/CONTRACTS.md` with the unseen-ratio definition.

## Human checks

- [ ] S2: open the `cs203` bank in a fresh browser profile (`npm start`, then `http://localhost:8080/?bank=cs203`) and answer 15 questions. Expected: mostly new questions; a question answered wrong comes back within the 15.
