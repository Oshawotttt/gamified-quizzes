import { test } from "node:test";
import assert from "node:assert/strict";
import { pandaSvg, MOOD_NAMES } from "../frontend/js/panda.js";
import { createMascot, moodForResult } from "../frontend/js/mascot.js";

test("every mood draws, and no two drawings share an id", () => {
  const svgs = [...MOOD_NAMES, ...MOOD_NAMES].map((name) => pandaSvg(name));
  const ids = svgs.flatMap((svg) => [...svg.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
  assert.ok(ids.length >= svgs.length);
  assert.equal(new Set(ids).size, ids.length);
  assert.throws(() => pandaSvg("nope"), /Unknown mood/);
});

test("moodForResult: outcome first, then streak and finishing a bank", () => {
  assert.equal(moodForResult("wrong", { finished: true }), "grump");
  assert.equal(moodForResult("partial"), "oops");
  assert.equal(moodForResult("right"), "cheer");
  assert.equal(moodForResult("right", { streak: 4 }), "cheer");
  assert.equal(moodForResult("right", { streak: 5 }), "dance");
  assert.equal(moodForResult("right", { streak: 1, finished: true }), "dance");
  assert.equal(moodForResult("right", { streak: 10 }), "wow");
});

/** A stand-in for the page: one button and a sessionStorage that outlives it. */
function page(saved = new Map()) {
  const art = { innerHTML: "" };
  const button = { className: "", attrs: {}, querySelector: () => art, setAttribute: (k, v) => (button.attrs[k] = v), addEventListener: (_, f) => (button.click = f) };
  const storage = { getItem: (k) => saved.get(k) ?? null, setItem: (k, v) => saved.set(k, v), removeItem: (k) => saved.delete(k) };
  return { button, saved, mascot: createMascot(button, storage), shows: (mood) => art.innerHTML.includes(`class="panda ${mood}"`) };
}

test("a shot panda stays dead across moods, taps and a reload, until revive()", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const first = page();
  first.mascot.setMood("think");
  first.button.click();
  assert.ok(first.shows("scared"));
  first.mascot.setMood("cheer"); // answering during the scene does not interrupt it
  assert.ok(first.shows("scared"));
  t.mock.timers.tick(10000);
  assert.ok(first.shows("dead"));
  first.mascot.setMood("grump");
  first.button.click();
  t.mock.timers.tick(10000);
  assert.ok(first.shows("dead"));

  const reloaded = page(first.saved);
  reloaded.mascot.setMood("happy");
  assert.ok(reloaded.shows("dead"));
  reloaded.mascot.revive();
  assert.ok(reloaded.shows("happy"));
  assert.equal(first.saved.size, 0);
});

test("revive() in the middle of the scene cancels it", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const { button, mascot, shows } = page();
  mascot.setMood("happy");
  button.click();
  mascot.revive();
  t.mock.timers.tick(10000);
  assert.ok(shows("happy"));
  assert.equal(button.className, "");
});

test("setMood with `first` reacts briefly, then settles", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const { mascot, shows } = page();
  mascot.setMood("think", { first: "smug" });
  assert.ok(shows("smug"));
  t.mock.timers.tick(5000);
  assert.ok(shows("think"));
});
