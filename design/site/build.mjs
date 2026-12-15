// Draft of the site's look: node design/site/build.mjs writes index.html (five screens, day and night).
// Banks and the question are real; progress numbers and streaks are samples.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pandaSvg, PROPELLER } from '../mascot/panda-art.mjs';
import { escapeHtml as esc } from '../../frontend/js/markdown.js';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '../..');
const json = (p) => JSON.parse(readFileSync(join(root, p), 'utf8'));
const SAMPLE = { 'cs203-hard': [12, 6, 3], 'cs203-deployment': [31, 7, 5], cs203: [214, 58, 40] };
const banks = json('banks/index.json').banks.map((b) => ({ ...b, questions: json(`banks/${b.id}/bank.json`).questions, n: SAMPLE[b.id] ?? [0, 0, 0] }));
const bank = banks.find((b) => b.id === 'cs203-deployment');
const q = bank.questions.find((x) => x.id === 'q0001');

const ico = (d) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const I = {
  back: ico('<path d="M15 5l-7 7 7 7"/>'), search: ico('<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>'),
  stats: ico('<path d="M5 19v-6M12 19V5M19 19v-9"/>'), x: ico('<path d="M6 6l12 12M18 6L6 18"/>'), ok: ico('<path d="M4.5 12.5l5 5 10-11"/>'),
};
const rand = (i) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const spot = (mood) => `<div class="spot">${pandaSvg(mood)}</div>`;
const bar = ([r, g, w], total) => `<span class="bar"><i class="r" style="width:${(r / total) * 100}%"></i><i class="g" style="width:${(g / total) * 100}%"></i><i class="w" style="width:${(w / total) * 100}%"></i></span>`;
const CLOUD = '<svg class="cloud" viewBox="0 0 200 92"><path d="M42 88C18 88 4 74 4 56C4 38 18 26 36 27C42 10 62 2 82 6C98 9 108 18 112 28C122 20 142 20 152 32C158 39 160 46 159 50C180 48 196 58 196 70C196 82 184 88 168 88Z"/></svg>';
const stars = Array.from({ length: 46 }, (_, i) => `<i class="star${i % 6 ? '' : ' big'}" style="left:${(rand(i) * 98).toFixed(1)}%;top:${(rand(i + 90) * 96).toFixed(1)}%;animation-delay:-${(rand(i + 9) * 4).toFixed(1)}s"></i>`).join('');
const sky = `<div class="sky" aria-hidden="true"><div class="day"><div class="sun"></div>${CLOUD.repeat(5)}</div><div class="night"><svg class="moon" viewBox="0 0 80 80"><path d="M54 6A36 36 0 1 0 74 54A30 30 0 0 1 54 6Z"/></svg>${stars}</div></div>`;

const topHome = '<header><h1>Gamified Quiz</h1></header>';
const topBank = (streak) => `<header><span class="b icon">${I.back}<em>Banks</em></span><h1>${esc(bank.name)}</h1><span class="streak" title="Right answers in a row">${PROPELLER}${streak}</span><span class="b icon">${I.stats}<em>Stats</em></span></header>`;
const field = (v) => `<div class="field">${I.search}<span class="${v ? '' : 'ph'}">${v || 'Search question banks'}</span>${v ? I.x : ''}</div>`;

const card = (b) => { const t = b.n.reduce((x, c) => x + c); return `<div class="bank"><b>${mark(b.name)}</b><span>${t} of ${b.questions.length} tried</span>${bar(b.n, b.questions.length)}</div>`; };
let query = '';
const mark = (name) => { const i = query ? name.toLowerCase().indexOf(query) : -1; return i < 0 ? esc(name) : `${esc(name.slice(0, i))}<mark>${esc(name.slice(i, i + query.length))}</mark>${esc(name.slice(i + query.length))}`; };
const picker = (typed = '') => { query = typed; return `${topHome}<main class="home"><div class="hero">${spot(typed ? 'think' : 'happy')}</div><div><h2>Choose a question bank</h2>${field(typed)}
<div class="banks">${banks.filter((b) => b.name.toLowerCase().includes(typed)).map(card).join('')}</div></div></main>`; };

const counts = `<div class="counts">${bar(bank.n, 53)}<span>53 questions</span><span><i class="dot r"></i>31 right</span><span><i class="dot g"></i>7 guessed</span><span><i class="dot w"></i>5 wrong</span><span><i class="dot"></i>10 unseen</span></div>`;
function quiz(state) {
  const picked = state === 'wrong' ? 'a' : 'b';
  const mood = { question: 'think', right: 'cheer', wrong: 'grump' }[state];
  const done = state !== 'question';
  const say = { question: 'Choose one', right: 'Correct!', wrong: 'Not quite' }[state];
  const opts = q.options.map((o, i) => {
    const right = q.answer.includes(o.key), on = o.key === picked;
    const cls = !done ? (on ? 'sel' : '') : right ? (on ? 'ok' : 'ok missed') : on ? 'bad' : 'off';
    const label = !done ? '' : right ? (on ? `${I.ok}Correct, you ticked it` : `${I.ok}Correct, you missed it`) : on ? `${I.x}Wrong, you ticked it` : '';
    return `<div class="opt ${cls}"><span class="key">${'ABCD'[i]}</span><div>${esc(o.text)}${label ? `<strong>${label}</strong>` : ''}${done ? `<p>${esc(o.explanation)}</p>` : ''}</div></div>`;
  }).join('');
  const buttons = done ? '<span class="b">Next (I guessed)</span><span class="b main">Next</span>' : '<span class="b main">Submit</span>';
  return `${topBank({ question: 4, right: 5, wrong: 0 }[state])}<main class="quiz">${counts}<aside>${spot(mood)}<div class="say ${state}"><b>${say}</b><span>${{ question: '1 pt', right: '1.00 / 1.00, 5 in a row', wrong: '0.00 / 1.00' }[state]}</span></div></aside>
<div class="col"><article><h2>${esc(q.stem)}</h2>${opts}${done ? `<h3>Explanation</h3><p>${esc(q.explanation)}</p>` : ''}</article>
<div class="sheet ${state}"><div class="acts">${buttons}</div></div></div>${state === 'right' ? `<div class="conf" aria-hidden="true">${Array.from({ length: 34 }, (_, i) => `<i style="left:${rand(i) * 98}%;top:${rand(i + 50) ** 1.4 * 80}%;--r:${(i * 67) % 180}deg;--c:${['#ff5964', '#ffd13b', '#2fc26e', '#3f8cff', '#ff9db5'][i % 5]}"></i>`).join('')}</div>` : ''}</main>`;
}

const SCREENS = [['picker', 'Picker', () => picker()], ['search', 'Search', () => picker('hard')], ['question', 'Question', () => quiz('question')], ['right', 'Right', () => quiz('right')], ['wrong', 'Wrong', () => quiz('wrong')]];
const frames = () => SCREENS.map(([k, , f], i) => `<div class="app" data-s="${k}"${i ? ' hidden' : ''}>${f()}</div>`).join('');
const seg = (name, items) => `<fieldset><legend>${name}</legend>${items.map(([k, t], i) => `<label><input type="radio" name="${name.toLowerCase()}" value="${k}"${i ? '' : ' checked'}><span>${t}</span></label>`).join('')}</fieldset>`;

writeFileSync(join(here, 'index.html'), `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Quiz site look drafts</title>
<meta name="claude:search" content="Design mock-ups of a cute quiz site where a panda mascot floats in the sky: picker, search, question, right answer and wrong answer screens on a phone and a laptop, with a daytime sky and a starry night.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fredoka:wght@600&family=Nunito:wght@500;600;700;900&display=swap">
<style>${readFileSync(join(here, 'look.css'), 'utf8')}</style></head><body data-mode="light">
<nav>${seg('Screen', SCREENS)}${seg('Mode', [['light', 'Day'], ['dark', 'Night']])}</nav>
<section id="show"><div class="phone"><div class="view">${sky}${frames()}</div></div><div class="lapwrap"><div class="laptop"><div class="view">${sky}${frames()}</div></div></div></section>
<p id="note">Banks and the question are real. Progress counts and streaks are sample numbers. Buttons inside the screens don't work yet.</p>
<script>{const $=(s)=>document.querySelector(s);
const apply=()=>{const v=(n)=>$('input[name='+n+']:checked').value;document.body.dataset.mode=v('mode');for(const a of document.querySelectorAll('.app'))a.hidden=a.dataset.s!==v('screen')};
$('nav').addEventListener('change',apply);apply();
const wrap=$('.lapwrap'),lap=$('.laptop');const fit=()=>{const k=Math.min(1,wrap.clientWidth/1180);lap.style.transform='scale('+k+')';wrap.style.height=770*k+'px'};const ro=new ResizeObserver(fit);ro.observe(wrap);fit()}</script></body></html>`);
