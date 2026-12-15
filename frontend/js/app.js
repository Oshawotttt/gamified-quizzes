// DOM wiring for the quiz page. All quiz logic lives in session.js and the
// modules it uses; this file only renders state and forwards clicks.
import { createProgressStore, bankStats, currentStreak } from "./progress.js";
import { pickNext } from "./select.js";
import { createSession, SELF_MARKS } from "./session.js";
import { renderMarkdown, escapeHtml } from "./markdown.js";
import { optionKey } from "../../plugin/lib/bank.js";
import { questionPoints } from "./marking.js";
import { loadIndex, bankFromUrl, bankDir, searchBanks } from "./banks.js";
import { createMascot, moodForResult } from "./mascot.js";
import { PROPELLER } from "./panda.js";
import { SKY, CONFETTI_PIECES } from "./sky.js";

const APP_TITLE = "Gamified Quiz";
// In the order of the coloured bar; unseen is the empty part at its end.
const STATUS_LABELS = { right: "Right", shown: "Shown", guessed: "Guessed", partial: "Partial", wrong: "Wrong", unseen: "Unseen" };
// Left out of the one-line counts while they are 0; the Stats screen lists every status.
const OPTIONAL_STATUSES = ["shown", "partial"];

const icon = (d) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICONS = {
  back: icon('<path d="M15 5l-7 7 7 7"/>'),
  search: icon('<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>'),
  stats: icon('<path d="M5 19v-6M12 19V5M19 19v-9"/>'),
  cross: icon('<path d="M6 6l12 12M18 6L6 18"/>'),
  tick: icon('<path d="M4.5 12.5l5 5 10-11"/>'),
};

const MARK_LABELS = {
  "correct-ticked": `${ICONS.tick}Correct, you ticked it`,
  "correct-missed": `${ICONS.tick}Correct, you missed it`,
  "wrong-ticked": `${ICONS.cross}Wrong, you ticked it`,
  "wrong-unticked": "Wrong, left unticked",
};

const RESULT_TITLES = { right: "Correct!", partial: "Partly right", wrong: "Not quite" };

const NEXT_BUTTONS = {
  "next-guessed": '<button type="button" class="btn" id="btnNextGuessed">Next (I guessed)</button>',
  next: '<button type="button" class="btn main" id="btnNext">Next</button>',
  "next-right": `<button type="button" class="btn self-right" id="btnNext-right">${ICONS.tick}Correct</button>`,
  "next-wrong": `<button type="button" class="btn self-wrong" id="btnNext-wrong">${ICONS.cross}Wrong</button>`,
  "next-partial": '<button type="button" class="btn self-partial" id="btnNext-partial">Partial</button>',
};

const $ = (sel) => document.querySelector(sel);
const md = (text) => `<div class="md">${renderMarkdown(text, { base: bankDir(bank.id) })}</div>`;
const words = (s) => (s.trim().match(/\S+/g) || []).length;
const fmt = (n) => n.toFixed(2);
const wordLimit = (q) => q.wordLimit ?? 250;
const inputKind = (q) => (q.type === "multi" ? "checkbox" : "radio");
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The browser's storage, or an in-memory stand-in when it is blocked (e.g. private mode). */
function pageStorage(kind) {
  try {
    const probe = "gamified-quizzes.probe";
    const real = window[kind];
    real.setItem(probe, "1");
    real.removeItem(probe);
    return real;
  } catch {
    const data = new Map();
    return { getItem: (k) => (data.has(k) ? data.get(k) : null), setItem: (k, v) => data.set(k, String(v)), removeItem: (k) => data.delete(k) };
  }
}

const storage = pageStorage("localStorage");
const mascot = createMascot($("#panda"), pageStorage("sessionStorage"));
let banks = []; // [{ id, name }] from banks/index.json, in picker order
let indexError = null; // why the bank list could not be loaded, shown on the picker
let bank = null; // the chosen { id, name }; null on the picker
let store = null; // progress store of the chosen bank
let session = null;
let loadError = null; // why the chosen bank's questions could not be loaded
let verdict = null; // { mood, title, sub, tone } of the answer on screen, while in feedback
let loadGeneration = 0; // bumped on every screen change so a slow load cannot land in the wrong screen

// Ask the browser not to evict our storage (helps on iOS when added to the Home Screen).
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

/* ---------- counts, streak and the panda ---------- */

// Before the bank loads (or if it fails to load), counts cover no questions.
const stats = () => (session ? session.stats() : bankStats([], store ? store.all() : []));

function bar(s) {
  const part = (k) => (s[k] ? `<i class="${k}" style="width:${(s[k] / s.total) * 100}%"></i>` : "");
  return `<span class="bar" aria-hidden="true">${Object.keys(STATUS_LABELS).filter((k) => k !== "unseen").map(part).join("")}</span>`;
}

function renderCounts() {
  const s = stats();
  $("#counts").style.visibility = session ? "" : "hidden"; // keeps its place while the questions load
  $("#counts").innerHTML =
    bar(s) +
    `<span>${s.total} questions</span>` +
    Object.entries(STATUS_LABELS)
      .filter(([k]) => s[k] > 0 || !OPTIONAL_STATUSES.includes(k))
      .map(([k, label]) => `<span><i class="dot ${k}"></i>${s[k]} ${label.toLowerCase()}</span>`)
      .join("");
  const streak = currentStreak(store.all());
  $("#streak").innerHTML = `${PROPELLER}<span aria-hidden="true">${streak}</span><span class="sr-only">${streak} right in a row</span>`;
}

/** The panda's mood and speech bubble; tone colours the bubble. */
function speak(mood, title, sub = "", { tone = "", first } = {}) {
  mascot.setMood(mood, { first });
  const say = $("#say");
  say.className = `say ${tone}`;
  say.innerHTML = `<b>${escapeHtml(title)}</b>${sub ? `<span>${escapeHtml(sub)}</span>` : ""}`;
}

/** `first`: a mood to show briefly, as a reaction to how the last question ended. */
function speakQuiz(first) {
  if (loadError) return speak("oops", "Oh no!", "The questions did not load");
  if (!session) return speak("think", "One moment…", "Loading questions");
  const view = session.current();
  if (view.state === "empty") return speak("sleepy", "Nothing here yet");
  if (verdict) return speak(verdict.mood, verdict.title, verdict.sub, { tone: verdict.tone });
  const q = view.question;
  const pts = questionPoints(q);
  const about = `${pts} ${pts === 1 ? "pt" : "pts"} · ${q.id}`;
  if (view.state === "feedback") return speak("think", "How did you do?", "Compare, then mark yourself");
  if (q.type === "written") return speak("think", "Write your answer", `About ${wordLimit(q)} words · ${about}`, { first });
  speak("think", q.type === "multi" ? "Select all that apply" : "Choose one", about, { first });
}

function speakStats() {
  const s = stats();
  if (!s.total) return speak("oops", "No questions loaded", "You can still export your progress");
  if (s.right + s.shown === s.total) return speak("sleepy", "All done", "Nothing left to review");
  speak("happy", s.unseen === s.total ? "A fresh start" : "Look at you go", `${s.total - s.unseen} of ${s.total} tried`);
}

function throwConfetti() {
  if (calm()) return;
  const box = document.createElement("div");
  box.className = "confetti";
  box.setAttribute("aria-hidden", "true");
  box.innerHTML = CONFETTI_PIECES;
  document.body.append(box);
  setTimeout(() => box.remove(), 3200);
}

/* ---------- quiz screen ---------- */

/** Replace the quiz screen, keeping keyboard focus inside it. */
function setQuiz(html) {
  const root = $("#quiz");
  const hadFocus = root.contains(document.activeElement);
  root.innerHTML = html;
  if (hadFocus) root.focus({ preventScroll: true });
}

const stem = (q) => `<div class="stem">${md(q.stem)}</div>`;

/** One option row; `tag` is a label while answering and a plain box once marked. */
function option(q, key, i, { tag, state = "", input = "", after = "" }) {
  const o = q.options.find((x) => x.key === key);
  return `<${tag} class="opt ${state}">${input}<span class="key ${q.type}">${optionKey(i)}</span><div class="body">${md(o.text)}${after && after(o)}</div></${tag}>`;
}

function renderQuestion(view) {
  const q = view.question;
  const root = $("#quiz");
  const written = q.type === "written";
  const body = written
    ? `<textarea id="answer" placeholder="Type your answer (optional, not saved)…" aria-label="Your answer"></textarea><div class="wc" id="wc"></div>`
    : view.shownOptions
        .map((key, i) => option(q, key, i, { tag: "label", input: `<input type="${inputKind(q)}" name="opt" value="${escapeHtml(key)}">` }))
        .join("");
  setQuiz(
    `<div class="card">${stem(q)}${body}</div>` +
      `<div class="sheet"><button type="button" class="btn main" id="btnSubmit" disabled>${written ? "Review answer" : "Submit"}</button></div>`,
  );

  const submit = $("#btnSubmit");
  let response;
  if (written) {
    const ta = $("#answer");
    const limit = wordLimit(q);
    const update = () => {
      const n = words(ta.value);
      $("#wc").textContent = `${n} / ${limit} words${n > limit ? " (over the guide)" : ""}`;
      $("#wc").classList.toggle("over", n > limit);
      submit.disabled = false; // writing is optional: the model answer can be revealed straight away
      response = { text: ta.value };
    };
    ta.addEventListener("input", update);
    update();
  } else {
    const inputs = [...root.querySelectorAll(".opt input")];
    const update = () => {
      for (const inp of inputs) inp.closest(".opt").classList.toggle("sel", inp.checked);
      const selected = inputs.filter((i) => i.checked).map((i) => i.value);
      submit.disabled = selected.length === 0;
      response = { selected };
    };
    for (const inp of inputs) inp.addEventListener("change", update);
    update();
  }
  submit.addEventListener("click", () => {
    if (submit.disabled) return;
    const unseenBefore = session.stats().unseen;
    let result;
    try {
      result = session.submit(response);
    } catch (err) {
      // e.g. storage full: say so instead of silently doing nothing.
      alert(`Could not save this answer: ${err.message}`);
      return;
    }
    verdict = written ? null : judge(result, unseenBefore);
    render();
    if (verdict?.tone === "right") throwConfetti();
    // The result is in the bubble at the top.
    window.scrollTo({ top: 0, behavior: calm() ? "auto" : "smooth" });
  });
}

/** What the panda says about a marked answer. */
function judge({ outcome, score, max }, unseenBefore) {
  const streak = currentStreak(store.all());
  const finished = unseenBefore > 0 && session.stats().unseen === 0;
  const notes = [`${fmt(score)} / ${fmt(max)}`];
  if (outcome === "right" && streak > 1) notes.push(`${streak} in a row`);
  if (finished) notes.push("you have seen every question");
  return { mood: moodForResult(outcome, { streak, finished }), title: RESULT_TITLES[outcome], sub: notes.join(", "), tone: outcome };
}

function renderFeedback(view) {
  const q = view.question;
  let body;
  if (q.type === "written") {
    const text = view.response.text;
    body =
      `<div class="compare"><div><h3>Your answer</h3><div class="yours">${text.trim() ? escapeHtml(text) : '<span class="muted">(nothing written)</span>'}</div></div>` +
      `<div><h3>Model answer</h3>${md(q.modelAnswer)}</div></div>`;
  } else {
    body = view.shownOptions
      .map((key, i) => {
        const state = view.result.options[key];
        // On a choose-one question the other wrong options need no label: their explanation says it.
        const label = q.type === "single" && state === "wrong-unticked" ? "" : `<strong class="mark">${MARK_LABELS[state]}</strong>`;
        return option(q, key, i, { tag: "div", state, after: (o) => `${label}<div class="why">${md(o.explanation)}</div>` });
      })
      .join("");
  }
  const extra =
    (q.explanation ? `<h3>Explanation</h3>${md(q.explanation)}` : "") +
    (q.source ? `<h3>Source</h3><p class="muted">${escapeHtml(q.source)}</p>` : "");
  const buttons = session.buttons().map((b) => NEXT_BUTTONS[b]).join("");
  setQuiz(`<div class="card">${stem(q)}${body}${extra}</div><div class="sheet">${buttons}</div>`);

  const go = (opts) => {
    try {
      session.next(opts);
    } catch (err) {
      alert(`Could not save this answer: ${err.message}`);
      return;
    }
    render(opts.guessed ? "smug" : opts.mark && moodForResult(opts.mark));
    window.scrollTo(0, 0);
  };
  $("#btnNext")?.addEventListener("click", () => go({ guessed: false }));
  $("#btnNextGuessed")?.addEventListener("click", () => go({ guessed: true }));
  for (const mark of SELF_MARKS) $(`#btnNext-${mark}`)?.addEventListener("click", () => go({ mark }));
}

function render(reaction) {
  const view = session.current();
  if (view.state !== "feedback") verdict = null;
  renderCounts();
  if (view.state === "empty") setQuiz('<div class="card"><p>The question bank is empty.</p></div>');
  else if (view.state === "question") renderQuestion(view);
  else renderFeedback(view);
  speakQuiz(reaction);
}

/* ---------- stats screen ---------- */

function daysAgo(iso) {
  if (!iso) return "never";
  const days = Math.floor((Date.now() - Date.parse(iso)) / 86400000);
  if (days <= 0) return "today";
  return days === 1 ? "1 day ago" : `${days} days ago`;
}

function renderStats(message = "", isError = false) {
  const s = stats();
  const row = (label, n) => `<tr><th scope="row">${label}</th><td>${n}</td></tr>`;
  $("#statTable").innerHTML =
    `<tbody>${row("Questions in bank", s.total)}` +
    Object.entries(STATUS_LABELS).map(([k, label]) => row(`<i class="dot ${k}"></i>${label}`, s[k])).join("") +
    `${row("Attempts recorded", store.all().length)}</tbody>`;
  $("#lastExport").textContent = `Last export: ${daysAgo(store.lastExportAt())}`;
  $("#statsMsg").textContent = message;
  $("#statsMsg").classList.toggle("error", isError);
  speakStats();
}

function setStatsButton(open) {
  $("#btnStats").setAttribute("aria-expanded", String(open));
  $("#btnStats").innerHTML = open ? `${ICONS.cross}<span>Quiz</span>` : `${ICONS.stats}<span>Stats</span>`;
}

/** The quiz stays as it is underneath, so a half-written answer survives a look at the stats. */
function showStats(show) {
  $("#stats").hidden = !show;
  $("#quiz").hidden = show;
  setStatsButton(show);
  if (show) renderStats();
  else speakQuiz();
  window.scrollTo(0, 0);
}

/** After Import or Reset: a new question for the new progress, with the stats still open. */
function progressReplaced(message) {
  if (session) {
    session.restart();
    render();
  } else {
    renderCounts();
  }
  renderStats(message);
}

function download(name, text) {
  const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function wireStats() {
  $("#btnStats").addEventListener("click", () => showStats($("#stats").hidden));
  $("#btnBack").addEventListener("click", () => showStats(false));
  $("#btnExport").addEventListener("click", () => {
    const now = new Date();
    download(`gamified-quizzes-${bank.id}-progress-${now.toISOString().slice(0, 10)}.json`, store.exportJson(now));
    renderStats("Progress exported.");
  });
  $("#btnImport").addEventListener("click", () => $("#importFile").click());
  $("#importFile").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    if (!confirm("Replace the progress on this device with the progress in this file?")) return;
    try {
      store.importJson(await file.text());
      progressReplaced(`Imported ${store.all().length} attempts.`);
    } catch (err) {
      renderStats(`Import failed: ${err.message}`, true);
    }
  });
  $("#btnReset").addEventListener("click", () => {
    if (!confirm("Delete all progress on this device? Export first if you want a backup.")) return;
    store.reset();
    progressReplaced("Progress reset.");
  });
}

/* ---------- bank picker ---------- */

async function fetchJson(url) {
  const res = await fetch(url, { cache: "no-cache" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

function setUrl(bankId) {
  const url = new URL(window.location.href);
  if (bankId) url.searchParams.set("bank", bankId);
  else url.searchParams.delete("bank");
  if (url.href !== window.location.href) history.pushState(null, "", url);
}

/** Header and sections for the picker (bank null) or a chosen bank. */
function showScreen() {
  const inBank = bank !== null;
  document.body.dataset.screen = inBank ? "bank" : "picker";
  $("#title").textContent = inBank ? bank.name : APP_TITLE;
  document.title = inBank ? `${bank.name} · ${APP_TITLE}` : APP_TITLE;
  for (const sel of ["#btnBanks", "#btnStats", "#streak", "#counts", "#say", "#quiz"]) $(sel).hidden = !inBank;
  $("#picker").hidden = inBank;
  $("#stats").hidden = true;
  setStatsButton(false);
  window.scrollTo(0, 0);
}

/** The bank's name with the typed text highlighted. */
function highlight(name, query) {
  const at = query ? name.toLowerCase().indexOf(query.toLowerCase()) : -1;
  if (at < 0) return escapeHtml(name);
  const end = at + query.length;
  return `${escapeHtml(name.slice(0, at))}<mark>${escapeHtml(name.slice(at, end))}</mark>${escapeHtml(name.slice(end))}`;
}

const errorCard = (message) =>
  `<div class="card"><p class="msg error">${escapeHtml(message)}</p><button type="button" class="btn main" data-retry>Try again</button></div>`;

/** The banks whose name matches the search box. */
function renderBankList() {
  const list = $("#bankList");
  const query = $("#search").value.trim();
  if (indexError) {
    list.innerHTML = errorCard(indexError);
    list.querySelector("[data-retry]").addEventListener("click", loadBanks);
    mascot.setMood("oops");
    return;
  }
  const found = searchBanks(banks, query);
  mascot.setMood(!banks.length ? "sleepy" : !found.length ? "oops" : query ? "think" : "happy");
  $("#searchCount").textContent = query ? `${found.length} of ${banks.length} question banks match` : "";
  if (!found.length) {
    list.innerHTML = `<p class="note">${banks.length ? `No question bank is called “${escapeHtml(query)}”.` : "No question banks yet."}</p>`;
    return;
  }
  list.innerHTML = found
    .map((b) => `<button type="button" class="bank" data-bank="${escapeHtml(b.id)}"><b>${highlight(b.name, query)}</b></button>`)
    .join("");
  for (const btn of list.querySelectorAll(".bank")) {
    btn.addEventListener("click", () => {
      setUrl(btn.dataset.bank);
      openBank(banks.find((b) => b.id === btn.dataset.bank));
    });
  }
}

function showPicker() {
  loadGeneration++;
  bank = null;
  store = null;
  session = null;
  verdict = null;
  loadError = null;
  showScreen();
  $("#search").value = "";
  $("#searchField").hidden = banks.length === 0;
  renderBankList();
  mascot.revive();
}

/** Start a fresh session on a bank: its own progress, images and question list. */
async function openBank(chosen) {
  const mine = ++loadGeneration;
  bank = chosen;
  session = null;
  verdict = null;
  loadError = null;
  store = createProgressStore(storage, bank.id);
  showScreen();
  renderCounts();
  setQuiz('<div class="card"><p>Loading questions…</p></div>');
  speakQuiz();
  let questions;
  try {
    questions = (await fetchJson(`${bankDir(bank.id)}/bank.json`)).questions;
  } catch (err) {
    if (mine !== loadGeneration) return;
    loadError = err.message;
    setQuiz(errorCard(`Could not load the question bank (${err.message}).`));
    $("#quiz [data-retry]").addEventListener("click", () => openBank(chosen));
    if ($("#stats").hidden) speakQuiz();
    return;
  }
  if (mine !== loadGeneration) return;
  session = createSession({ questions, store, pick: pickNext, now: () => new Date(), rng: Math.random });
  render();
  if (!$("#stats").hidden) renderStats(); // Stats was opened while the questions were loading
}

/** Show whatever the URL names: a listed ?bank= opens that bank, anything else the picker. */
function route() {
  const chosen = bankFromUrl(window.location.search, banks);
  if (chosen && chosen.id === bank?.id) return;
  if (chosen) openBank(chosen);
  else showPicker();
}

async function loadBanks() {
  ({ banks, error: indexError } = await loadIndex(fetchJson));
  route();
}

async function start() {
  $("#sky").innerHTML = SKY;
  $("#searchField").insertAdjacentHTML("afterbegin", ICONS.search);
  $("#btnBanks").innerHTML = `${ICONS.back}<span>Banks</span>`;
  mascot.setMood(new URLSearchParams(window.location.search).has("bank") ? "think" : "happy");
  wireStats();
  $("#search").addEventListener("input", renderBankList);
  $("#btnBanks").addEventListener("click", () => {
    setUrl(null);
    showPicker();
  });
  await loadBanks();
  window.addEventListener("popstate", route);
}

start();
