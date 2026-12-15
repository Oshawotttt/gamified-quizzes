// The panda on the page: which mood fits a result, and the button that shoots it.
// Shooting is how a distracted user turns the panda off, so it stays dead until
// revive(), which the page calls on the bank picker.
import { pandaSvg, GUN_SVG } from "./panda.js";

const SHOT_KEY = "gamified-quizzes.panda-shot";
// The scene, in ms from the tap: hands up and the gun slides in, bang, then it falls.
const FIRE_AT = 1000;
const FALL_AT = 1130;
const SCENE_END = 3300;
const REACTION_MS = 1600;

/** streak: right answers in a row, this one included. finished: this was the last unseen question. */
export function moodForResult(outcome, { streak = 0, finished = false } = {}) {
  if (outcome === "partial") return "oops";
  if (outcome === "wrong") return "grump";
  if (streak > 0 && streak % 10 === 0) return "wow";
  if (finished || (streak > 0 && streak % 5 === 0)) return "dance";
  return "cheer";
}

/**
 * button: the element that holds the panda; a tap on it shoots.
 * storage: getItem/setItem/removeItem that survives a reload but not the visit (sessionStorage).
 */
export function createMascot(button, storage) {
  button.innerHTML = `<span class="float"><span class="art"></span>${GUN_SVG}</span>`;
  const art = button.querySelector(".art");
  let mood = null; // what the page last asked for, kept up to date while the panda is dead
  let shot = storage.getItem(SHOT_KEY) === "1";
  let drawn = null;
  let reaction = 0;
  let scene = [];

  function draw(name) {
    if (name === drawn) return;
    drawn = name;
    art.innerHTML = pandaSvg(name);
  }

  function show() {
    button.setAttribute("aria-disabled", String(shot));
    button.setAttribute("aria-label", shot ? "The panda is dead until you go back to the question banks" : "Shoot the panda");
    if (!scene.length) draw(shot ? "dead" : mood);
  }

  function shoot() {
    if (shot) return;
    shot = true;
    storage.setItem(SHOT_KEY, "1");
    const step = (className, name) => () => {
      button.className = className;
      if (name) draw(name);
    };
    step("aim", "scared")();
    scene = [
      setTimeout(step("fire"), FIRE_AT),
      setTimeout(step("leave", "dead"), FALL_AT),
      setTimeout(() => {
        button.className = "";
        scene = [];
      }, SCENE_END),
    ];
    show();
  }

  button.addEventListener("click", shoot);

  return {
    /** Show a mood. With `first`, show that mood briefly before it. */
    setMood(name, { first } = {}) {
      clearTimeout(reaction);
      mood = first ?? name;
      if (first) reaction = setTimeout(() => this.setMood(name), REACTION_MS);
      show();
    },
    /** Bring a shot panda back, also in the middle of the scene. */
    revive() {
      scene.forEach(clearTimeout);
      scene = [];
      button.className = "";
      shot = false;
      storage.removeItem(SHOT_KEY);
      if (mood) show();
    },
  };
}
