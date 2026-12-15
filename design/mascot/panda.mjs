// Preview of the site's mascot (panda-art.mjs): node design/mascot/panda.mjs writes moods/*.svg and moods.html
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pandaSvg, GUN_SVG } from './panda-art.mjs';

const MOODS = [
  { k: 'happy', name: 'Happy', bg: '#ffe48a', use: 'Default: greets you on the bank picker.' },
  { k: 'cheer', name: 'Cheering', bg: '#bdf0cb', use: 'Right answer.' },
  { k: 'grump', name: 'Unimpressed', bg: '#ffc9c4', use: 'Wrong answer.' },
  { k: 'think', name: 'Thinking', bg: '#cfe4ff', use: 'While you answer a question.' },
  { k: 'smug', name: 'Smug', bg: '#e0d3ff', use: 'When you admit you guessed.' },
  { k: 'oops', name: 'Oops', bg: '#ffd9b0', use: 'Partly right, or something failed to load.' },
  { k: 'wow', name: 'Amazed', bg: '#ffcfe6', use: 'Perfect score or a long streak.' },
  { k: 'sleepy', name: 'Asleep', bg: '#c5d0f5', use: 'Nothing left to review.' },
  { k: 'dance', name: 'Dancing', bg: '#ffd0a6', use: 'Streaks and finishing a bank.' },
  { k: 'dead', name: 'Dead', bg: '#d6d0e2', use: 'Tap to watch it get shot. Then no more motion.' },
];
const STAGE = [...MOODS.map((m) => m.k), 'scared'];

const here = dirname(fileURLToPath(import.meta.url));
mkdirSync(join(here, 'moods'), { recursive: true });
for (const k of STAGE) writeFileSync(join(here, 'moods', `${k}.svg`), pandaSvg(k) + '\n');

writeFileSync(join(here, 'moods.html'), `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Panda moods</title>
<meta name="claude:search" content="Character sheet for a fuzzy cartoon panda in a propeller cap, with eight animated moods such as happy, cheering, thinking and asleep. Choosing a mood plays it on a large coloured stage.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@800&family=Nunito:wght@600&display=swap">
<style>:root{color-scheme:light}*{box-sizing:border-box;min-width:0}body{margin:0;background:#fff;color:#33264a;font:600 16px/1.45 Nunito,system-ui,sans-serif}
h1,b{font-family:"Baloo 2",Nunito,sans-serif;font-weight:800;line-height:1.05}
#stage{display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:24px;padding:20px 24px;transition:background .35s}
#stage{overflow:hidden}#tap{position:relative;padding:0;background:none;width:100%}#stage svg{height:460px;width:100%;margin:0;display:none;overflow:visible}#stage svg.on{display:block}#stage .gun-svg{position:absolute;inset:0;pointer-events:none}#tap:is(.aim,.fire,.leave) .gun-svg{display:block}.bang{opacity:0}.fire .bang,.leave .bang{opacity:1}#stage #hint{margin-top:14px;font-size:16px}h1{font-size:52px;margin:0 0 8px}#stage p{margin:0;font-size:18px;max-width:30ch}
#moods{display:grid;grid-template-columns:repeat(5,minmax(0,1fr))}button{font:inherit;color:inherit;border:0;padding:18px 12px 20px;cursor:pointer;text-align:center}#moods button{display:flex;flex-direction:column;align-items:center}button svg{display:block;width:100%;height:210px;margin-bottom:8px}b{display:block;font-size:22px}
button:focus-visible{outline:5px solid #33264a;outline-offset:-5px}button[aria-pressed=true] b{text-decoration:underline;text-decoration-thickness:4px;text-underline-offset:5px}
@media(max-width:700px){#stage{grid-template-columns:1fr;text-align:center}#stage svg{height:340px}#stage p{margin:auto}#moods{grid-template-columns:1fr 1fr}h1{font-size:40px}}
#stage svg.on:not([data-k=dead],[data-k=scared]){animation:pop .4s cubic-bezier(.2,.9,.3,1)}@keyframes pop{0%{transform:scale(.94,.86) translateY(5%)}55%{transform:scale(.99,1.03)}}
:is(#stage,button:hover,button:focus-visible) .prop{animation:sp .9s ease-in-out infinite alternate}@keyframes sp{to{transform:scaleX(-1)}}
:is(#stage,button:hover,button:focus-visible) :is(.cheer,.wow) .prop,.dance .prop{animation:sp .14s linear infinite alternate}
#stage .sleepy .prop,button .sleepy .prop{animation:none!important}
.blink{transform-origin:200px 240px;animation:bl 4s infinite}@keyframes bl{0%,94%,100%{transform:none}97%{transform:scaleY(.08)}}
#stage .all{transform-origin:200px 474px;animation:br 2.6s ease-in-out infinite}@keyframes br{50%{transform:scale(1.015,.98)}}
#stage .head{transform-origin:200px 310px}
#stage .cheer .all{animation:ju .62s cubic-bezier(.3,0,.6,1) infinite}@keyframes ju{0%,100%{transform:scale(1.05,.93)}50%{transform:translateY(-26px) scale(.98,1.03)}}
#stage .cheer .shade{transform-origin:200px 478px;animation:sh .62s ease-in-out infinite}@keyframes sh{50%{transform:scale(.72)}}
#stage .grump .head{animation:no 3.4s ease-in-out infinite}@keyframes no{0%,55%,100%{transform:none}65%,85%{transform:translateX(-7px) rotate(-2deg)}75%,95%{transform:translateX(7px) rotate(2deg)}}
#stage .think .head{animation:ti 3.6s ease-in-out infinite}@keyframes ti{50%{transform:rotate(4deg)}}
#stage .smug .head{animation:ti 2.4s ease-in-out infinite}
#stage .oops .head{animation:tr .16s linear infinite alternate}@keyframes tr{from{transform:translateX(-1.5px)}to{transform:translateX(1.5px)}}
#stage .drop{animation:dr 1.5s ease-in infinite}@keyframes dr{0%{transform:translateY(-12px);opacity:0}25%{opacity:1}80%{opacity:1}100%{transform:translateY(34px);opacity:0}}
#stage .wow .hat{animation:ha 1.3s ease-in-out infinite}@keyframes ha{0%,100%{transform:none}50%{transform:translateY(-30px) rotate(2deg)}}
#stage .sleepy .all{animation-duration:4.4s}#stage .zzz{animation:zz 2.8s ease-in-out infinite}@keyframes zz{0%{transform:translate(-14px,16px);opacity:0}40%,70%{opacity:1}100%{transform:translate(8px,-14px);opacity:0}}
#stage .dead :is(.all,.head,.prop){animation:none!important}
#stage .scared .all{animation:tr .07s linear infinite alternate}
#stage .fall{transform-origin:355px 385px;animation:fa .85s cubic-bezier(.45,0,.7,1)}
@keyframes fa{0%{transform:translate(-155px,89px) rotate(83deg) scale(1.176);animation-timing-function:ease-out}22%{transform:translate(-165px,50px) rotate(74deg) scale(1.15);animation-timing-function:cubic-bezier(.5,0,.9,.6)}66%{transform:none;animation-timing-function:ease-out}80%{transform:translateY(-16px) rotate(3deg);animation-timing-function:ease-in}100%{transform:none}}
#stage .deadhat{transform-origin:302px 280px;animation:dh 1.25s}
@keyframes dh{0%{transform:translate(-102px,-126px) rotate(-17deg) scale(1.4);animation-timing-function:ease-out}42%{transform:translate(-10px,-215px) rotate(190deg) scale(1.1);animation-timing-function:ease-in}84%{transform:rotate(343deg);animation-timing-function:ease-out}91%{transform:translateY(-12px) rotate(352deg)}100%{transform:rotate(360deg)}}
#stage .puddle{transform-origin:150px 476px;animation:pu 1.5s .6s cubic-bezier(.2,.8,.3,1) backwards}@keyframes pu{from{transform:scale(0)}}
.aim .gun{animation:gi .55s cubic-bezier(.2,.9,.3,1)}@keyframes gi{from{transform:translateX(420px)}}
.fire .gun{animation:rc .13s ease-out forwards}@keyframes rc{to{transform:translate(34px,-14px) rotate(3deg)}}
.leave .gun{animation:go 1.1s cubic-bezier(.6,0,.9,.4) forwards}@keyframes go{0%{transform:translate(34px,-14px) rotate(3deg)}25%{transform:none}100%{transform:translateX(460px)}}
.bang{transform-origin:344px 196px}.fire .bang{animation:ba .13s ease-out}@keyframes ba{from{transform:scale(.2)}}.leave .bang{animation:bo .18s ease-in forwards}@keyframes bo{to{opacity:0;transform:scale(1.15)}}
.dance .all{animation:sw .96s ease-in-out infinite}@keyframes sw{0%,100%{transform:translateX(-16px) rotate(-7deg)}25%,75%{transform:translateY(-12px)}50%{transform:translateX(16px) rotate(7deg)}}
.dance .head{animation:hd .96s ease-in-out infinite}@keyframes hd{0%,100%{transform:rotate(10deg)}50%{transform:rotate(-10deg)}}
.dance .arm{transform-origin:160px 330px;animation:am .96s ease-in-out infinite}.dance .r .arm{animation-delay:-.48s}@keyframes am{0%,100%{transform:rotate(14deg)}50%{transform:rotate(-38deg)}}
.dance .leg{animation:lg .96s ease-in-out infinite}.dance .r .leg{animation-delay:-.48s}@keyframes lg{0%,50%,100%{transform:none}25%{transform:translateY(-20px)}}
.note{animation:nt 1.92s ease-in-out infinite}.n2{animation-delay:-.96s}@keyframes nt{0%{transform:translateY(24px);opacity:0}30%,65%{opacity:1}100%{transform:translateY(-26px) rotate(3deg);opacity:0}}
html:not(.move) *{animation:none!important}</style></head><body>
<section id="stage" style="background:${MOODS[0].bg}"><button type="button" id="tap" aria-label="Shoot the panda">${STAGE.map((k) => pandaSvg(k).replace('panda-svg', k === 'happy' ? 'on' : '').replace('<svg ', `<svg data-k="${k}" `)).join('')}${GUN_SVG}</button><div aria-live="polite"><h1>${MOODS[0].name}</h1><p>${MOODS[0].use}</p><p id="hint">Tap the panda to shoot it. Tap again to bring it back.</p></div></section>
<section id="moods" aria-label="Choose a mood">${MOODS.map((m, i) => `<button type="button" data-k="${m.k}" aria-pressed="${!i}" style="background:${m.bg}">${pandaSvg(m.k)}<b>${m.name}</b><span>${m.use}</span></button>`).join('')}</section>
<script>{const $=(s)=>document.querySelector(s),tap=$('#tap'),bs=[...document.querySelectorAll('[data-k]:is(button)')];
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;const root=document.documentElement;if(!calm())root.classList.add('move');let now='happy',back='happy',timers=[];
const face=(k)=>{now=k;for(const v of tap.querySelectorAll('svg[data-k]'))v.classList.toggle('on',v.dataset.k===k)};
const show=(k)=>{timers.forEach(clearTimeout);timers=[];tap.className='';face(k);const b=$('#moods [data-k="'+(k.startsWith('happy')?'happy':k)+'"]');
bs.forEach((x)=>x.setAttribute('aria-pressed',x===b||x.dataset.k===k));$('#stage').style.background=b.style.background;$('h1').textContent=b.querySelector('b').textContent;$('#stage p').textContent=b.querySelector('span').textContent;tap.setAttribute('aria-label',k==='dead'?'Bring the panda back':'Shoot the panda')};
const shoot=()=>{root.classList.add('move');if(now==='dead')return show(back);if(now==='scared')return;back=now;
face('scared');tap.className='aim';timers=[setTimeout(()=>{tap.className='fire'},1000),setTimeout(()=>{show('dead');tap.className='leave'},1130),setTimeout(()=>{tap.className=''},2300)]};
tap.addEventListener('click',shoot);bs.forEach((b)=>b.addEventListener('click',()=>{root.classList.add('move');$('#stage').scrollIntoView({block:'start',behavior:calm()?'auto':'smooth'});if(b.dataset.k!=='dead')return show(b.dataset.k);if(now==='dead')show(back);else if(now==='scared')return;shoot()}))}</script>
</body></html>`);
