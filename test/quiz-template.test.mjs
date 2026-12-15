// The offline quiz page: its pure functions, read out of the template's quiz-core script.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const html = readFileSync(new URL("../plugin/skills/build-quiz-html/quiz-template.html", import.meta.url), "utf8");
const scripts = [...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)];
const core = vm.createContext({});
vm.runInContext(scripts.find((s) => s[1].includes("quiz-core"))[2], core);
const plain = (v) => JSON.parse(JSON.stringify(v)); // objects from another realm fail deepEqual

const doc = (body) => `# T - Questions\n\nIntro.\n\n${body}`;
const parse = (body) => plain(core.parseBank(doc(body)));
const attempt = (body, answers, more = {}) => core.buildAttempt(core.parseBank(doc(body)), { answers, flags: {}, started: 0, now: 1000, ...more });
const list = (n) => Array.from({ length: n }, (_, i) => `- ${core.optionLabel(i)}. item ${i + 1}`).join("\n");

test("the template has one placeholder, loads nothing remote, and its scripts parse", () => {
  assert.equal(html.split("{{QUESTIONS}}").length, 2);
  assert.doesNotMatch(html, /(src|href)="(https?:)?\/\/|url\(["']?(https?:)?\/\//);
  for (const [, attrs, code] of scripts) if (!attrs.includes("text/markdown")) new vm.Script(code);
});

test("options run past e, past z, and keep their order", () => {
  const [q] = parse(`**Question 1** (2 points)\n\nStem\n\n${list(30)}`).questions;
  assert.equal(q.type, "single");
  assert.equal(q.opts.length, 30);
  assert.deepEqual([q.opts[5], q.opts[25], q.opts[26]].map((o) => o.letter), ["f", "z", "aa"]);
});

test("a roman-numeral list in a stem is not read as options", () => {
  const [q] = parse("**Question 1**\n\n- i. one\n- ii. two\n\n- a. x\n- b. y").questions;
  assert.deepEqual(q.opts.map((o) => o.letter), ["a", "b"]);
  assert.match(q.stem, /- i\. one\n- ii\. two/);
});

test("question types come from the header markers", () => {
  const types = parse(
    "**Question 1** (1 point)\n\n- a. x\n- b. y\n\n**Question 2** (2 marks) (Select all that apply)\n\n- a. x\n- b. y\n\n" +
      "**Question 3** (1.5 points) (Put in order)\n\n- a. x\n- b. y\n\n**Question 4** (Short answer)\n\nS\n\n**Question 5** (3 points)\n\nS",
  ).questions.map((q) => [q.type, q.points, q.wordLimit]);
  assert.deepEqual(types, [["single", 1, null], ["multi", 2, null], ["order", 1.5, null], ["short", null, null], ["written", 3, 250]]);
});

test("a background belongs to its question range, not to the question before it", () => {
  const quiz = parse("**Question 1**\n\nOne\n\n**Background (Questions 2-3)**\n\nCase text\n\n| a |\n|---|\n\n**Question 2**\n\nTwo\n\n**Question 3**\n\nThree\n\n**Background (Question 4)**\n\nB\n\n**Question 4**\n\nFour");
  assert.equal(quiz.intro, "Intro.");
  assert.equal(quiz.questions[0].stem, "One");
  assert.deepEqual(quiz.backgrounds[0], { from: 2, to: 3, before: 1, text: "Case text\n\n| a |\n|---|" });
  assert.deepEqual([quiz.backgrounds[1].from, quiz.backgrounds[1].to, quiz.backgrounds[1].before], [4, 4, 3]);
});

test("a background before question 1 is not part of the intro", () => {
  const quiz = parse("**Background (Questions 1-2)**\n\nCase\n\n**Question 1**\n\nOne");
  assert.equal(quiz.intro, "Intro.");
  assert.equal(quiz.backgrounds[0].before, 0);
});

test("simple HTML tags render; everything else stays escaped", () => {
  assert.equal(core.renderInline("O(N<sup>2</sup>)"), "O(N<sup>2</sup>)");
  assert.equal(core.renderInline("2<sup>n<sup>2</sup></sup> a<br/>b"), "2<sup>n<sup>2</sup></sup> a<br>b");
  assert.equal(core.renderInline("`N<sup>2</sup>`"), "<code>N&lt;sup&gt;2&lt;/sup&gt;</code>");
  assert.equal(core.renderInline("<sup>open"), "&lt;sup&gt;open");
  for (const bad of ["<script>x</script>", "<img src=x onerror=y>", '<b onclick="x">y</b>', "<sup><i>x</sup></i"]) {
    assert.doesNotMatch(core.renderInline(bad), /<(script|img|b|i)\b/);
  }
});

test("placeItem swaps with the item already there", () => {
  assert.deepEqual(plain(core.placeItem({ a: 1, b: 2 }, "a", 2)), { a: 2, b: 1 });
  assert.deepEqual(plain(core.placeItem({ b: 2 }, "a", 2)), { a: 2 });
  assert.deepEqual(plain(core.placeItem({ a: 1 }, "a", 0)), {});
  assert.deepEqual(plain(core.placeItem(undefined, "a", 3)), { a: 3 });
});

test("an ordering question is answered only when every item is placed", () => {
  const order = "**Question 1** (Put in order)\n\n- a. x\n- b. y";
  const [q] = core.parseBank(doc(order)).questions;
  assert.equal(core.isAnswered(q, { 1: { a: 2 } }), false);
  assert.equal(core.isAnswered(q, { 1: { a: 2, b: 1 } }), true);
  assert.match(attempt(order, { 1: { a: 2, b: 1 } }), /\(first to last\): b, a\n\n1\. b\. y\n2\. a\. x/);
  assert.match(attempt(order, { 1: { a: 2 } }), /incomplete\): _\(blank\)_, a[\s\S]*Not placed: b/);
  assert.match(attempt(order, {}), /_\(no answer\)_/);
});

test("the attempt lists ticked options in option order, short answers, backgrounds and marks", () => {
  const multi = `**Background (Questions 1-2)**\n\nCase\n\n**Question 1** (2 points) (Select all that apply)\n\n${list(28)}\n\n**Question 2** (1 point) (Short answer)\n\nS`;
  const text = attempt(multi, { 1: ["aa", "b", "z"], 2: "42" });
  assert.match(text, /\*\*Student answer:\*\* b, z, aa\n/);
  assert.match(text, /## Background for questions 1-2\n\nCase\n\n---\n\n## Question 1/);
  assert.match(text, /\(1 word\):\n\n````text\n42\n````/);
  assert.match(text, /Total marks available: 3 /);
});

test("total marks need marks on every question", () => {
  assert.equal(core.totalMarks([{ points: 0.1 }, { points: 0.2 }]), 0.3);
  assert.equal(core.totalMarks([{ points: 1 }, { points: null }]), null);
});

test("the timer leaves pauses out, and reads a state saved before pausing existed", () => {
  assert.equal(core.elapsedMs({ started: 1000 }, 5000), 4000);
  assert.equal(core.elapsedMs({ started: 1000, pausedMs: 1500, pausedAt: null }, 5000), 2500);
  assert.equal(core.elapsedMs({ started: 1000, pausedMs: 500, pausedAt: 4000 }, 9000), 2500);
  assert.equal(core.formatClock(3723000), "1:02:03");
  assert.equal(core.formatClock(65000), "01:05");
});
