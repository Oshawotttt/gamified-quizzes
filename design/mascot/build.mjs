// Builds the mascot draft SVGs and the comparison page: node design/mascot/build.mjs
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { INK, FUR, SHADE, PINK, HAT, mirror, hat } from './shared.mjs';
const here = dirname(fileURLToPath(import.meta.url));

const shadow = (w = 95, y = 478) => `<ellipse cx="200" cy="${y}" rx="${w}" ry="10" fill="${INK}" opacity=".14"/>`;
const smile = (y, w = 11, sw = 5) => `<path d="M${200 - 2 * w} ${y}Q${200 - w} ${y + w} 200 ${y}Q${200 + w} ${y + w} ${200 + 2 * w} ${y}" fill="none" stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
const nose = (y, s = 1) => `<path transform="translate(200 ${y}) scale(${s})" d="M-15-6C-15-13 15-13 15-6C15 3 6 10 0 10S-15 3-15-6Z" fill="${INK}"/>`;

// A. Soft, no outline, seated, huge shiny eyes.
const mochi = `${shadow(118)}
${mirror(`<circle cx="88" cy="146" r="37" fill="${INK}"/><circle cx="90" cy="149" r="19" fill="#6a5288"/>`)}
<path d="M200 300C268 300 300 366 296 416C293 456 252 472 200 472S107 456 104 416C100 366 132 300 200 300Z" fill="${FUR}"/>
<path d="M112 372C122 326 156 304 200 304S278 326 288 372C262 350 236 344 200 344S138 350 112 372Z" fill="${INK}"/>
<ellipse cx="200" cy="412" rx="56" ry="46" fill="#fff"/>
${mirror(`<path d="M124 342C100 364 104 402 134 410C156 416 176 406 176 392C176 378 160 378 152 372C150 356 142 336 124 342Z" fill="${INK}"/>
<ellipse cx="120" cy="440" rx="43" ry="38" fill="${INK}"/><ellipse cx="119" cy="449" rx="19" ry="15" fill="${PINK}"/><circle cx="98" cy="427" r="7.5" fill="${PINK}"/><circle cx="118" cy="420" r="7.5" fill="${PINK}"/><circle cx="138" cy="427" r="7.5" fill="${PINK}"/>`)}
<path d="M200 104C284 104 338 158 338 230C338 296 280 328 200 328S62 296 62 230C62 158 116 104 200 104Z" fill="${FUR}"/>
<clipPath id="ah"><path d="M200 106C283 106 336 160 336 230C336 295 279 326 200 326S64 295 64 230C64 160 117 106 200 106Z"/></clipPath><path clip-path="url(#ah)" d="M66 252C76 302 132 328 200 328S324 302 334 252C314 290 264 308 200 308S86 290 66 252Z" fill="${SHADE}"/>
${mirror(`<ellipse cx="134" cy="234" rx="37" ry="43" transform="rotate(24 134 234)" fill="${INK}"/>
<circle cx="140" cy="236" r="26" fill="#180f26"/><path d="M119 246A23 23 0 0 0 161 246A30 30 0 0 1 119 246Z" fill="#8d6bc4"/>
<ellipse cx="101" cy="281" rx="18" ry="11" fill="${PINK}" opacity=".75"/>`)}
${[131, 251].map((x) => `<circle cx="${x}" cy="226" r="10.5" fill="#fff"/><circle cx="${x + 19}" cy="245" r="5" fill="#fff"/>`).join('')}
${nose(262)}${smile(277)}
${hat({ x: 200, y: 150, s: 1.04, r: -5, id: 'a' })}`;

// B. Closest to the reference: deadpan, bold outline, standing.
const L = `stroke="${INK}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"`;
const grump = `${shadow(92)}
${mirror(`<circle cx="92" cy="152" r="33" fill="${INK}" ${L}/>
<path d="M142 412C132 440 128 474 150 474H180C194 474 196 460 196 424Z" fill="${INK}" ${L}/>`)}
<path d="M200 296C256 296 284 352 284 396C284 438 248 450 200 450S116 438 116 396C116 352 144 296 200 296Z" fill="${FUR}" ${L}/>
<path d="M124 362C136 322 164 300 200 300S264 322 276 362C252 342 228 338 200 338S148 342 124 362Z" fill="${INK}"/>
${mirror(`<path d="M134 326C106 344 88 380 94 404C98 420 122 420 128 404C134 386 146 366 158 338Z" fill="${INK}" ${L}/>`)}
<path d="M200 108C280 108 326 160 328 220C329 230 333 238 340 246C336 250 332 252 327 253C326 262 327 268 329 276C322 279 314 280 308 279C288 308 248 320 200 320S112 308 92 279C86 280 78 279 71 276C73 268 74 262 73 253C68 252 64 250 60 246C67 238 71 230 72 220C74 160 120 108 200 108Z" fill="${FUR}" ${L}/>
${mirror(`<ellipse cx="136" cy="238" rx="38" ry="44" transform="rotate(26 136 238)" fill="${INK}"/>
<path d="M108 234H166C168 254 154 266 137 266S106 254 108 234Z" fill="#fff"/>
<path d="M107 233H167" stroke="#7d65a6" stroke-width="7" stroke-linecap="round"/>`)}
${[143, 257].map((x) => `<path d="M${x - 14} 236H${x + 14}C${x + 14} 248 ${x + 8} 255 ${x} 255S${x - 14} 248 ${x - 14} 236Z" fill="${INK}"/><circle cx="${x + 5}" cy="242" r="4" fill="#fff"/>`).join('')}
${mirror(`<ellipse cx="134" cy="293" rx="14" ry="7.5" fill="${PINK}" opacity=".8"/>`)}
${nose(266, 1.1)}<path d="M182 296Q200 285 218 296" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
${hat({ x: 200, y: 154, s: 1.03, id: 'b', line: 7 })}`;

// C. Glossy one-piece bubble toy.
const bubble = `<defs>
<radialGradient id="cf" cx=".36" cy=".26" r=".85"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#fdf4fb"/><stop offset="1" stop-color="#cdb5e6"/></radialGradient>
<radialGradient id="ck" cx=".35" cy=".25" r=".9"><stop offset="0" stop-color="#7a62a0"/><stop offset=".5" stop-color="#3d2d58"/><stop offset="1" stop-color="#241837"/></radialGradient>
<radialGradient id="cb" cx=".5" cy=".5" r=".5"><stop offset=".6" stop-color="#fff" stop-opacity=".1"/><stop offset=".88" stop-color="#8fd6ff" stop-opacity=".35"/><stop offset="1" stop-color="#ff9fe0" stop-opacity=".7"/></radialGradient></defs>
${shadow(112)}
${mirror(`<circle cx="90" cy="160" r="36" fill="url(#ck)"/><ellipse cx="148" cy="460" rx="40" ry="22" fill="url(#ck)"/>`)}
<path id="cbody" d="M200 120C290 120 336 186 338 264C339 296 346 334 342 372C335 438 282 464 200 464S65 438 58 372C54 334 61 296 62 264C64 186 110 120 200 120Z" fill="url(#cf)"/>
${mirror(`<path d="M66 322C38 334 24 366 38 382C52 396 88 380 102 356C112 336 88 314 66 322Z" fill="url(#ck)"/><path d="M50 350C54 342 60 338 68 336" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".45" fill="none"/>
<ellipse cx="138" cy="248" rx="33" ry="40" transform="rotate(22 138 248)" fill="url(#ck)"/>
<ellipse cx="102" cy="300" rx="19" ry="12" fill="${PINK}" opacity=".8"/>`)}
${[144, 256].map((x) => `<ellipse cx="${x}" cy="250" rx="16" ry="20" fill="#fff"/><ellipse cx="${x}" cy="252" rx="12.5" ry="16.5" fill="#1b1029"/><circle cx="${x - 4}" cy="244" r="5.5" fill="#fff"/>`).join('')}
${nose(276, 0.95)}<path d="M184 291Q200 312 216 291Z" fill="#d8456b" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
<ellipse cx="200" cy="398" rx="66" ry="46" fill="#fff" opacity=".75"/>
<path d="M92 400C98 424 116 438 138 444" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".8"/>
${hat({ x: 200, y: 166, s: 1.08, r: 4, id: 'c', gloss: true })}
${[[366, 236, 24], [30, 250, 18], [372, 176, 12]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#cb)"/><path d="M${x - r * 0.55} ${y - r * 0.1}A${r * 0.6} ${r * 0.6} 0 0 1 ${x - r * 0.05} ${y - r * 0.58}" fill="none" stroke="#fff" stroke-width="${r * 0.18}" stroke-linecap="round"/>`).join('')}`;

// D. Lifted off by the propeller, happy closed eyes.
const T = `stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
const flyer = `${shadow(58, 486)}
<g transform="rotate(7 200 250)">
<path d="M146 388C130 404 122 436 136 448C150 460 176 446 182 416Z" fill="${INK}"/><ellipse cx="143" cy="437" rx="10" ry="9" fill="${PINK}"/>
<path d="M254 384C274 394 292 420 282 436C272 452 238 444 224 414Z" fill="${INK}"/><ellipse cx="272" cy="426" rx="10" ry="9" fill="${PINK}"/>
<path d="M200 284C248 284 270 326 268 366C266 406 238 422 200 422S134 406 132 366C130 326 152 284 200 284Z" fill="${FUR}" ${T}/>
<path d="M137 340C144 306 168 286 200 286S256 306 263 340C242 326 224 322 200 322S158 326 137 340Z" fill="${INK}"/>
<path d="M184 326C130 330 62 310 38 270C24 244 50 224 70 242C94 264 130 284 172 296Z" fill="${INK}"/><ellipse cx="51" cy="254" rx="9" ry="8" fill="${PINK}"/>
<path d="M256 304C286 312 318 338 324 358C328 376 306 384 292 370C274 350 246 338 222 318Z" fill="${INK}"/>
${mirror(`<circle cx="94" cy="160" r="33" fill="${INK}"/><circle cx="95" cy="162" r="16" fill="${PINK}"/>`)}
<path d="M200 118C276 118 326 166 326 226C326 284 274 312 200 312S74 284 74 226C74 166 124 118 200 118Z" fill="${FUR}" ${T}/>
${mirror(`<ellipse cx="138" cy="232" rx="34" ry="36" transform="rotate(26 138 232)" fill="${INK}"/><path d="M120 238Q139 214 158 238" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/><ellipse cx="110" cy="279" rx="16" ry="10" fill="${PINK}" opacity=".85"/>`)}
${nose(252, 0.95)}<path d="M176 267Q200 274 224 267C224 292 212 301 200 301S176 292 176 267Z" fill="#a82c50" ${T}/><path d="M186 292Q200 280 214 292Q208 299 200 299T186 292Z" fill="#ff8fa6"/>
${hat({ x: 200, y: 162, s: 1, id: 'd', line: 5, spin: true })}
</g>
<g fill="none" stroke="${HAT.blue}" stroke-width="6" stroke-linecap="round" opacity=".45"><path d="M120 462V476M282 464V476M40 330V356M362 400V420"/></g>`;

// E. Study buddy: tiny body hugging a big pencil, one wink.
const pencil = `<g transform="rotate(14 292 360)"><path d="M266 210H318V440H266Z" fill="${HAT.yellow}" ${T}/><path d="M283 212V438M301 212V438" stroke="#eda91c" stroke-width="5"/><path d="M266 440H318L292 482Z" fill="#ffe3bd" ${T}/><path d="M282 466H302L292 482Z" fill="${INK}"/><path d="M266 186H318V214H266Z" fill="#cfd8ee" ${T}/><path d="M266 188V176C266 154 318 154 318 176V188Z" fill="${PINK}" ${T}/></g>`;
const scholar = `${shadow(104)}
${mirror(`<path d="M146 426C134 446 134 474 152 474H182C194 474 194 456 192 430Z" fill="${INK}"/>`)}
<path d="M200 300C250 300 274 344 274 386C274 432 244 448 200 448S126 432 126 386C126 344 150 300 200 300Z" fill="${FUR}" ${T}/>
<path d="M131 358C140 322 166 302 200 302S260 322 269 358C246 342 226 338 200 338S154 342 131 358Z" fill="${INK}"/>
<g transform="translate(-8 0)">${mirror(`<circle cx="96" cy="162" r="34" fill="${INK}"/><circle cx="98" cy="165" r="17" fill="#6a5288"/>`)}
<path d="M200 116C274 116 318 164 322 222C326 288 268 320 200 320S74 288 78 222C82 164 126 116 200 116Z" fill="${FUR}" ${T}/>
${mirror(`<ellipse cx="140" cy="236" rx="34" ry="39" transform="rotate(24 140 236)" fill="${INK}"/><ellipse cx="112" cy="281" rx="16" ry="10" fill="${PINK}" opacity=".85"/>`)}
<circle cx="146" cy="238" r="21" fill="#fff"/><circle cx="148" cy="239" r="16.5" fill="#1b1029"/><circle cx="142" cy="232" r="6.5" fill="#fff"/><circle cx="155" cy="246" r="3.5" fill="#fff"/>
<path d="M238 232L260 241L238 250" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
${nose(258, 0.95)}${smile(273, 10)}<path d="M193 281H207V288C207 298 193 298 193 288Z" fill="#ff7f9c" stroke="${INK}" stroke-width="4"/>
${hat({ x: 200, y: 160, s: 1, r: -7, id: 'e', line: 5 })}</g>
${pencil}
<path d="M248 334C280 336 312 344 322 358C330 374 312 386 296 380C270 372 240 352 226 336Z" fill="${INK}"/>
<path d="M150 326C122 338 132 378 168 398C202 416 250 420 280 414C308 408 308 380 280 381C236 384 206 368 188 342C178 326 164 320 150 326Z" fill="${INK}" stroke="#7d65a6" stroke-width="4"/>`;

const drafts = [
  { k: 'a', name: 'Mochi', bg: '#ffd3df', art: mochi, d: 'Seated and squishy, with huge shiny eyes and no outlines. The sweetest one.', head: '40 0 320 330' },
  { k: 'b', name: 'Grumpling', bg: '#ffe48a', art: grump, d: 'Keeps the unimpressed stare from your screenshot, on a pudgy toddler body.', head: '40 0 320 330' },
  { k: 'c', name: 'Bubble', bg: '#bfe6ff', art: bubble, d: 'Glossy vinyl toy. Head and body are one big bubble with nub arms.', head: '40 5 320 330' },
  { k: 'd', name: 'Liftoff', bg: '#c9f2d3', art: flyer, d: 'The propeller works. Happiest pose, made for correct answers.', head: '40 0 330 330' },
  { k: 'e', name: 'Study buddy', bg: '#ddd2ff', art: scholar, d: 'Winks, pokes its tongue out and hugs a pencil. The most quiz-like.', head: '30 0 320 330' },
];
for (const { k, name, art } of drafts)
  writeFileSync(join(here, `panda-${k}-${name.toLowerCase().replace(/ /g, '-')}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -20 400 520" role="img" aria-label="${name} panda">${art}</svg>\n`);

const page = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Panda mascot drafts</title>
<meta name="claude:search" content="Five full-body drafts of a cute cartoon panda mascot in a propeller cap, side by side on pastel panels, each also shown at small icon sizes. Character design sheet for choosing a quiz site mascot.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;800&family=Nunito:wght@600&display=swap">
<style>:root{color-scheme:light}*{box-sizing:border-box;min-width:0}body{margin:0;background:#fff;color:${INK};font:600 16px/1.5 Nunito,system-ui,sans-serif}
header{padding:28px 24px 20px}h1,h2{font-family:"Baloo 2",Nunito,sans-serif;line-height:1.05;margin:0}h1{font-size:40px;font-weight:800}header p{margin:6px 0 0}
main{display:grid;grid-template-columns:repeat(6,minmax(0,1fr))}section{grid-column:span 2;padding:24px;display:flex;flex-direction:column}section:nth-child(n+4){grid-column:span 3}
.full{display:block;width:100%;height:400px;margin-bottom:14px}h2{font-size:28px;font-weight:800}section p{margin:4px 0 14px;max-width:44ch}.s{display:flex;gap:14px;align-items:end;margin-top:auto}
@media(max-width:800px){main{display:block}.full{height:360px}}
.prop{animation:sp 1.1s linear infinite alternate}@keyframes sp{0%{transform:scaleX(1)}100%{transform:scaleX(-1)}}@media(prefers-reduced-motion:reduce){.prop{animation:none}}</style></head><body>
<header><h1>Pick a panda</h1><p>Five full-body drafts. The small heads show how each one holds up as an icon.</p></header><main>
${drafts.map((d) => `<section style="background:${d.bg}"><svg class="full" viewBox="0 -20 400 520" role="img" aria-label="${d.name} panda, full body"><g id="p${d.k}">${d.art}</g></svg><h2>${d.k.toUpperCase()}. ${d.name}</h2><p>${d.d}</p><div class="s" aria-hidden="true">${[96, 56, 32].map((n) => `<svg width="${n}" height="${n}" viewBox="${d.head}"><use href="#p${d.k}"/></svg>`).join('')}</div></section>`).join('\n')}
</main></body></html>`;
writeFileSync(join(here, 'index.html'), page);
