// Question selection (I5). Tuning constants live here, in one place.
import { statusMap } from "./progress.js";

/**
 * Share of picks from each bucket, by the bank's unseen ratio
 * (questions with status unseen / all bank ids).
 * Buckets: correct = right|shown, guessed = guessed, wrong = wrong|partial, unseen = unseen.
 * Tiers in this order; the first whose maxUnseen >= the unseen ratio wins. Shares sum to 1.
 */
export const TIERS = [
  { maxUnseen: 0, shares: { correct: 0.10, guessed: 0.35, wrong: 0.55, unseen: 0.00 } },
  { maxUnseen: 0.2, shares: { correct: 0.05, guessed: 0.10, wrong: 0.25, unseen: 0.60 } },
  { maxUnseen: 1, shares: { correct: 0.00, guessed: 0.05, wrong: 0.25, unseen: 0.70 } },
];

/** Shares for the bank's current tier, before re-normalisation over non-empty buckets. */
export function bucketShares(questionIds, attempts) {
  return sharesForStatus(questionIds, statusMap(questionIds, attempts));
}

function sharesForStatus(questionIds, status) {
  let unseen = 0;
  for (const s of status.values()) if (s === "unseen") unseen++;
  const ratio = questionIds.length ? unseen / questionIds.length : 0;
  return { ...TIERS.find((t) => t.maxUnseen >= ratio).shares };
}

/** At most this many of the latest shown questions are excluded from the next pick. */
const MAX_RECENT = 10;

/** How many of the latest shown are excluded: min(MAX_RECENT, floor(n / 2)), n = bank size. */
const recentWindow = (n) => Math.min(MAX_RECENT, Math.floor(n / 2));

/** questionIds minus the last `window` entries of recent; all of them if that leaves none. */
function candidates(questionIds, recent, window) {
  if (window === 0) return questionIds;
  const excluded = new Set(recent.slice(-window));
  const kept = questionIds.filter((id) => !excluded.has(id));
  return kept.length ? kept : questionIds;
}

function weightedChoice(items, weightOf, rng) {
  const total = items.reduce((t, item) => t + weightOf(item), 0);
  let r = rng() * total;
  for (const item of items) {
    r -= weightOf(item);
    if (r < 0) return item;
  }
  return items[items.length - 1];
}

const BUCKET_OF = { right: "correct", shown: "correct", guessed: "guessed", wrong: "wrong", partial: "wrong", unseen: "unseen" };

export function pickNext(questionIds, attempts, { recent = [], rng = Math.random } = {}) {
  if (questionIds.length === 0) return null;
  const status = statusMap(questionIds, attempts);
  const shares = sharesForStatus(questionIds, status);
  const groups = Object.fromEntries(Object.keys(TIERS[0].shares).map((b) => [b, []]));
  for (const id of candidates(questionIds, recent, recentWindow(questionIds.length))) {
    groups[BUCKET_OF[status.get(id)]].push(id);
  }

  const nonEmpty = Object.keys(groups).filter((b) => groups[b].length > 0);
  // Every non-empty bucket has share 0: pick between them with equal shares.
  const allZero = nonEmpty.every((b) => shares[b] === 0);
  const bucket = weightedChoice(nonEmpty, (b) => (allZero ? 1 : shares[b]), rng);
  const ids = groups[bucket];

  if (bucket !== "correct") return ids[Math.floor(rng() * ids.length)];

  // correct: the question whose latest attempt is oldest (attempts are append-only,
  // so a lower index is older).
  const latestIndex = new Map();
  attempts.forEach((a, i) => latestIndex.set(a.qid, i));
  return ids.reduce((oldest, id) => (latestIndex.get(id) < latestIndex.get(oldest) ? id : oldest));
}
