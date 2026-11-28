import { test } from "node:test";
import assert from "node:assert/strict";
import * as select from "../js/select.js";
import { pickNext, WEIGHTS, BUCKETS } from "../js/select.js";
import { statusMap } from "../js/progress.js";

// Deterministic PRNG for repeatable tests.
function mulberry32(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ids = (n, prefix = "q") => Array.from({ length: n }, (_, i) => `${prefix}${String(i + 1).padStart(4, "0")}`);

let clock = 0;
function attemptFor(qid, status) {
  const at = new Date(Date.UTC(2026, 10, 1) + clock++ * 60000).toISOString();
  const outcome = status === "guessed" ? "right" : status;
  return { qid, at, score: outcome === "shown" ? null : 0, max: 1, outcome, guessed: status === "guessed", response: {} };
}

/** Attempts that give each id the status listed for it (statuses cycle over the ids). */
function attemptsWithStatuses(questionIds, statuses) {
  const attempts = [];
  questionIds.forEach((id, i) => {
    const s = statuses[i % statuses.length];
    if (s !== "unseen") attempts.push(attemptFor(id, s));
  });
  return attempts;
}

test("only the bucket strategy is exported", () => {
  assert.ok(!("pickWeighted" in select));
  assert.ok(!("LARGE_BANK" in select));
  assert.deepEqual(WEIGHTS, { unseen: 3, wrong: 6, partial: 4, guessed: 4, right: 1, shown: 1 });
  assert.deepEqual(BUCKETS, { review: 0.5, unseen: 0.35, known: 0.15 });
});

test("empty bank gives null; a one-question bank returns it even if recent", () => {
  assert.equal(pickNext([], [], { recent: [], rng: mulberry32(1) }), null);
  assert.equal(pickNext(["q0001"], [], { recent: ["q0001"], rng: mulberry32(1) }), "q0001");
});

test("recent window is the last min(10, floor(n / 2)) shown", () => {
  const rng = mulberry32(7);
  for (const n of [4, 11, 20, 100]) {
    const qids = ids(n);
    const window = Math.min(10, Math.floor(n / 2));
    const recent = qids.slice(0, window + 1);
    const banned = recent.slice(-window);
    const justOutside = recent.at(-window - 1);
    const picks = new Set();
    for (let i = 0; i < 1000; i++) picks.add(pickNext(qids, [], { recent, rng }));
    for (const id of banned) assert.ok(!picks.has(id), `n=${n}: ${id} returned`);
    assert.ok(picks.has(justOutside), `n=${n}: ${justOutside} never returned`);
  }
});

test("when every candidate is in recent, a question is still returned", () => {
  const rng = mulberry32(11);
  for (const n of [1, 2, 3, 5, 10]) {
    const qids = ids(n);
    assert.ok(qids.includes(pickNext(qids, [], { recent: qids, rng })), `n=${n}`);
  }
});

const bucketOf = (s) => (s === "unseen" ? "unseen" : s === "right" || s === "shown" ? "known" : "review");

function bucketFrequencies(qids, attempts, seed) {
  const status = statusMap(qids, attempts);
  const rng = mulberry32(seed);
  const N = 10000;
  const counts = { review: 0, unseen: 0, known: 0 };
  for (let i = 0; i < N; i++) counts[bucketOf(status.get(pickNext(qids, attempts, { recent: [], rng })))]++;
  return Object.fromEntries(Object.entries(counts).map(([k, v]) => [k, v / N]));
}

test("20 ids: bucket frequencies follow BUCKETS", () => {
  const qids = ids(20);
  const freq = bucketFrequencies(qids, attemptsWithStatuses(qids, ["unseen", "wrong", "right", "right", "partial", "guessed", "shown"]), 3);
  const expected = { review: 0.5, unseen: 0.35, known: 0.15 };
  for (const b of Object.keys(expected)) {
    assert.ok(Math.abs(freq[b] - expected[b]) <= 0.02, `${b}: ${freq[b]} vs ${expected[b]}`);
  }
});

test("an empty bucket is never chosen and the other shares are re-normalised", () => {
  const qids = ids(20);
  const freq = bucketFrequencies(qids, attemptsWithStatuses(qids, ["wrong", "right", "partial", "shown"]), 5);
  assert.equal(freq.unseen, 0);
  assert.ok(Math.abs(freq.review - 0.5 / 0.65) <= 0.02, `review: ${freq.review}`);
  assert.ok(Math.abs(freq.known - 0.15 / 0.65) <= 0.02, `known: ${freq.known}`);
});

test("the known pick is the question with the oldest latest attempt", () => {
  const qids = ids(20);
  // Every question answered right twice, in an order where q0010's latest attempt is oldest.
  const order = [...qids.slice(9), ...qids.slice(0, 9)];
  const attempts = [...qids.map((q) => attemptFor(q, "right")), ...order.map((q) => attemptFor(q, "right"))];
  assert.equal(pickNext(qids, attempts, { recent: [], rng: mulberry32(9) }), "q0010");
});

const TIER_ALL_SEEN = { correct: 0.10, guessed: 0.35, wrong: 0.55, unseen: 0.00 };
const TIER_FEW_UNSEEN = { correct: 0.05, guessed: 0.10, wrong: 0.25, unseen: 0.60 };
const TIER_MANY_UNSEEN = { correct: 0.00, guessed: 0.05, wrong: 0.25, unseen: 0.70 };

/** 100 ids, the first `unseen` of them unseen and the rest answered right. */
function bankWithUnseen(unseen) {
  const qids = ids(100);
  return { qids, attempts: qids.slice(unseen).map((q) => attemptFor(q, "right")) };
}

test("bucketShares picks the tier by unseen ratio", () => {
  const cases = [
    [100, TIER_MANY_UNSEEN],
    [50, TIER_MANY_UNSEEN],
    [21, TIER_MANY_UNSEEN],
    [20, TIER_FEW_UNSEEN],
    [10, TIER_FEW_UNSEEN],
    [1, TIER_FEW_UNSEEN],
    [0, TIER_ALL_SEEN],
  ];
  for (const [unseen, expected] of cases) {
    const { qids, attempts } = bankWithUnseen(unseen);
    assert.deepEqual(select.bucketShares(qids, attempts), expected, `unseen ratio ${unseen / 100}`);
  }
});

test("each tier's shares sum to 1", () => {
  assert.equal(select.TIERS.length, 3);
  for (const { shares } of select.TIERS) {
    const sum = Object.values(shares).reduce((t, v) => t + v, 0);
    assert.ok(Math.abs(sum - 1) < 1e-9, `sum ${sum}`);
  }
});
