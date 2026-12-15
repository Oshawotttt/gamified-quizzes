// The mascot: one panda in a propeller cap, drawn as SVG with swappable moods.
// DOM-free. Motion comes from CSS that targets the group classes used here.
const INK = '#33264a', FUR = '#fffaf5', SHADE = '#e9ddf0', PINK = '#ff9db5';
const HAT = { red: '#ff5964', yellow: '#ffd13b', green: '#2fc26e', greenD: '#1fa359', blue: '#3f8cff', blueD: '#2567dd' };
const mirror = (s) => s + `<g class="r" transform="translate(400 0) scale(-1 1)">${s}</g>`;

// Propeller cap around (0,0) = middle of the dome's base; the dome is 200 wide.
function hat({ x, y, s = 1, r = 0, id, line = 0, gloss = false, spin = false }) {
  const st = line ? `stroke="${INK}" stroke-width="${line}" stroke-linejoin="round" stroke-linecap="round"` : '';
  const dome = 'M-100 4C-102-72-56-112 0-112S102-72 100 4C60 22-60 22-100 4Z';
  const blade = 'M0 0C16-20 62-32 88-20C106-11 98 8 74 10C44 13 18 10 0 0Z';
  const prop = spin
    ? `<g transform="translate(0 -136)"><ellipse rx="104" ry="19" fill="${HAT.blue}" opacity=".28"/><ellipse rx="80" ry="12" fill="${HAT.blue}" opacity=".35"/><g class="prop"><path d="${blade}" fill="${HAT.blue}" ${st}/><path d="${blade}" transform="rotate(180)" fill="${HAT.blue}" ${st}/></g></g>`
    : `<g transform="translate(0 -136)"><g class="prop"><path d="${blade}" fill="${HAT.blue}" ${st}/><path d="${blade}" transform="rotate(180)" fill="${HAT.blueD}" ${st}/><path d="M30-13C48-20 66-21 78-15" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55"/></g></g>`;
  return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s} ${s * 0.84})">
  <clipPath id="${id}d"><path d="${dome}"/></clipPath>
  <path d="M-6-108L-4-136H4L6-108Z" fill="${HAT.blueD}" ${st}/>
  <g clip-path="url(#${id}d)">
    <rect x="-110" y="-120" width="220" height="150" fill="${HAT.blue}"/>
    <path d="M0-114C-58-104-76-50-74 30H74C76-50 58-104 0-114Z" fill="${HAT.yellow}"/>
    <path d="M0-114C-58-104-76-50-74 30H0Z" fill="${HAT.red}"/>
    <path d="M-110 0C-60 20 60 20 110 0V30H-110Z" fill="${INK}" opacity=".16"/>
    ${line ? `<path d="M0-114C-58-104-76-50-74 30M0-114V30M0-114C58-104 76-50 74 30" fill="none" stroke="${INK}" stroke-width="${line * 0.6}" stroke-linejoin="round"/>` : ''}
    <path d="M-50-30C-48-58-38-76-24-88" fill="none" stroke="#fff" stroke-width="${gloss ? 15 : 10}" stroke-linecap="round" opacity="${gloss ? 0.75 : 0.5}"/>
  </g>
  ${line ? `<path d="${dome}" fill="none" ${st}/>` : ''}
  <ellipse cy="-112" rx="15" ry="9" fill="${HAT.yellow}" ${st}/>
  ${prop}
  <circle cy="-137" r="9" fill="${HAT.red}" ${st}/>
  <path d="M-94 0C-50 15 50 15 94 0C108-3 114 14 102 25C62 53-62 53-102 25C-114 14-108-3-94 0Z" fill="${HAT.green}" ${st}/>
  <path d="M-84 24C-44 41 44 41 84 24" fill="none" stroke="${HAT.greenD}" stroke-width="5" stroke-linecap="round"/>
  ${gloss ? '<path d="M-80 10C-60 16-40 19-22 20" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".6"/>' : ''}
</g>`;
}

const LID = '#7d65a6';
const line = (w = 8) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const stroke = (d, c = INK, w = 6) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

// Closed symmetric outline from its right-hand cubic segments [x1,y1,x2,y2,x,y].
function symmetric([sx, sy], segs) {
  const m = (x) => 400 - x;
  const pts = [[sx, sy], ...segs.map((s) => [s[4], s[5]])];
  const right = segs.map((s) => `C${s.join(' ')}`).join('');
  const left = segs.map((s, i) => `C${m(s[2])} ${s[3]} ${m(s[0])} ${s[1]} ${m(pts[i][0])} ${pts[i][1]}`).reverse().join('');
  return `M${sx} ${sy}${right}${left}Z`;
}
// Two soft tufts per cheek; everything else is smooth.
const HEAD = symmetric([200, 108], [
  [280, 108, 326, 160, 328, 218], [329, 229, 333, 237, 341, 245], [337, 250, 332, 252, 327, 253],
  [326, 262, 327, 268, 330, 276], [322, 279, 314, 280, 308, 279], [288, 308, 248, 320, 200, 320]]);
const BODY = symmetric([200, 296], [[254, 296, 285, 350, 285, 394], [285, 438, 248, 450, 200, 450]]);

const armDown = `<path d="M134 326C106 344 88 380 94 404C98 420 122 420 128 404C134 386 146 366 158 338Z" fill="${INK}" ${line()}/>`;
const armUp = `<g class="arm"><path d="M160 348C116 344 48 312 26 262C16 232 46 218 64 240C84 268 126 296 172 308Z" fill="${INK}" ${line()}/><ellipse cx="41" cy="249" rx="10" ry="9" fill="${PINK}"/></g>`;
const flip = (s) => `<g class="r" transform="translate(400 0) scale(-1 1)">${s}</g>`;
const armChin = `<g class="chin">${stroke('M262 338C304 352 296 392 264 366Q250 350 240 318', INK, 38)}${stroke('M228 312Q230 304 238 303', LID, 5)}</g>`;
const armsMouth = mirror(stroke('M140 340C98 350 104 392 136 366Q152 348 164 314', INK, 36));

const patches = mirror(`<ellipse cx="136" cy="238" rx="38" ry="44" transform="rotate(26 136 238)" fill="${INK}"/>`);
const both = (f) => [142, 258].map(f).join('');
const openEyes = (dx = 0, dy = 0, r = 17) => both((x) => `<circle cx="${x}" cy="240" r="23" fill="#fff"/><circle cx="${x + dx}" cy="${240 + dy}" r="${r}" fill="#1b1029"/><circle cx="${x + dx - r * 0.35}" cy="${240 + dy - r * 0.4}" r="${r * 0.38}" fill="#fff"/><circle cx="${x + dx + r * 0.4}" cy="${240 + dy + r * 0.42}" r="${r * 0.2}" fill="#fff"/>`);
const crossEyes = both((x) => stroke(`M${x - 14} 226L${x + 14} 254M${x + 14} 226L${x - 14} 254`, '#fff', 9));
const smile = `<path d="M185 287Q200 293 215 287C214 303 208 308 200 308S186 303 185 287Z" fill="#ff7f9c" ${line(5)}/>` + stroke('M174 281Q187 295 200 283Q213 295 226 281');
const halfEyes = (dx = 0) => mirror(`<path d="M113 234H171C173 254 159 266 142 266S111 254 113 234Z" fill="#fff"/>`)
  + both((x) => `<path d="M${x + dx - 14} 236H${x + dx + 14}C${x + dx + 14} 248 ${x + dx + 8} 255 ${x + dx} 255S${x + dx - 14} 248 ${x + dx - 14} 236Z" fill="#1b1029"/><circle cx="${x + dx + 5}" cy="242" r="4" fill="#fff"/>`)
  + mirror(stroke('M110 233H174', LID, 7));
const arcs = (up) => both((x) => stroke(up ? `M${x - 20} 246Q${x} 218 ${x + 20} 246` : `M${x - 19} 238Q${x} 256 ${x + 19} 238`, '#fff', 8));
const blush = (o = 0.85) => mirror(`<ellipse cx="116" cy="287" rx="16" ry="9" fill="${PINK}" opacity="${o}"/>`);
const nose = `<path transform="translate(200 266) scale(1.1)" d="M-15-6C-15-13 15-13 15-6C15 3 6 10 0 10S-15 3-15-6Z" fill="${INK}"/>`;
const bigMouth = `<path d="M174 283Q200 289 226 283C226 304 214 313 200 313S174 304 174 283Z" fill="#a82c50" ${line(6)}/><path d="M186 305Q200 293 214 305Q208 310 200 310T186 305Z" fill="#ff8fa6"/>`;

const MOODS = [
  { k: 'happy', name: 'Happy', eyes: arcs(true), mouth: smile },
  { k: 'dance', name: 'Dancing', eyes: arcs(true), mouth: bigMouth, arms: 'up',
    extra: `<g class="note">${stroke('M352 110V66L384 58V100', INK, 7)}<ellipse cx="343" cy="111" rx="11" ry="8" fill="${INK}"/><ellipse cx="375" cy="101" rx="11" ry="8" fill="${INK}"/></g><g class="note n2">${stroke('M34 130V84Q52 88 52 104', INK, 7)}<ellipse cx="25" cy="131" rx="11" ry="8" fill="${INK}"/></g>` },
  { k: 'scared', name: 'Hands up', eyes: openEyes(0, 0, 7), mouth: `<ellipse cx="200" cy="295" rx="17" ry="11" fill="#a82c50" ${line(6)}/>`, arms: 'up', blush: 0 },
  { k: 'dead', name: 'Dead', eyes: crossEyes, mouth: stroke('M178 290H222') + `<path d="M203 291H221V304C221 317 203 317 203 304Z" fill="#ff7f9c" ${line(5)}/>`, blush: 0 },
  { k: 'cheer', name: 'Cheering', eyes: arcs(true), mouth: bigMouth, arms: 'up' },
  { k: 'grump', name: 'Unimpressed', eyes: halfEyes(), mouth: stroke('M182 297Q200 285 218 297'), blush: 0.5 },
  { k: 'think', name: 'Thinking', blink: 1, eyes: openEyes(-5, -6, 14), mouth: stroke('M184 290Q196 284 210 289'), arms: 'chin', tilt: -4 },
  { k: 'smug', name: 'Smug', eyes: halfEyes(9), mouth: stroke('M184 290Q208 300 224 280') },
  { k: 'oops', name: 'Oops', blink: 1, eyes: openEyes(0, 3, 13) + mirror(stroke('M116 211Q134 209 150 198', LID, 7)), mouth: stroke('M178 291Q185 283 192 290T206 290T222 290'),
    extra: `<g transform="translate(40 12)"><path class="drop" d="M318 160C330 178 334 186 334 194A15 15 0 0 1 304 194C304 186 308 178 318 160Z" fill="#69c3ff" ${line(6)}/></g>` },
  { k: 'wow', name: 'Amazed', eyes: both((x) => `<circle cx="${x}" cy="240" r="25" fill="#fff"/><path d="M${x} 219L${x + 6} 233L${x + 21} 234L${x + 10} 244L${x + 13} 259L${x} 251L${x - 13} 259L${x - 10} 244L${x - 21} 234L${x - 6} 233Z" fill="#ffb800" stroke="#ffb800" stroke-width="4" stroke-linejoin="round"/>`), mouth: `<ellipse cx="200" cy="297" rx="12" ry="13" fill="#a82c50" ${line(6)}/>`, arms: 'mouth' },
  { k: 'sleepy', name: 'Asleep', eyes: arcs(false), mouth: `<ellipse cx="200" cy="292" rx="8" ry="7" fill="#a82c50" ${line(5)}/>`, tilt: 5,
    extra: `<g class="zzz">${stroke('M364 120H388L364 148H388', INK, 8)}${stroke('M376 72H394L376 94H394', INK, 6)}</g>` },
];

function draw(m, id) {
  if (m.k === 'dead') return drawDead(m, id);
  return `<g class="panda ${m.k}"><ellipse class="shade" cx="200" cy="478" rx="92" ry="10" fill="${INK}" opacity=".15"/>${figure(m, id)}${m.extra || ''}</g>`;
}

function figure(m, id) {
  const a = m.arms || 'down';
  return `<g class="all">
${a === 'up' ? mirror(armUp) : ''}
${mirror(`<path class="leg" d="M142 412C132 440 126 474 150 474H180C194 474 196 460 196 424Z" fill="${INK}" ${line()}/>`)}
<path d="${BODY}" fill="${FUR}" ${line()}/>
<path d="M122 364C136 322 164 300 200 300S264 322 278 364C252 342 228 338 200 338S148 342 122 364Z" fill="${INK}"/>
${a === 'down' ? mirror(armDown) : a === 'chin' ? armDown : ''}
<g class="head"><g ${m.tilt ? `transform="rotate(${m.tilt} 200 310)"` : ''}>
${mirror(`<circle cx="92" cy="152" r="33" fill="${INK}" ${line()}/>`)}
<path d="${HEAD}" fill="${FUR}" ${line()}/>
${blush(m.blush)}${patches}<g class="eyes${m.blink ? ' blink' : ''}">${m.eyes}</g>${nose}${m.mouth}
${id ? `<g class="hat">${hat({ x: 200, y: 154, s: 1.03, id, line: 7 })}</g>` : ''}
</g></g>
${a === 'chin' ? armChin : a === 'mouth' ? armsMouth : ''}</g>`;
}

// On its side on the floor, the cap landed on its hip. Head to the left: the shot comes from the right.
const RED = '#e5384f';
function drawDead(m, id) {
  const hole = `<circle cx="200" cy="164" r="11" fill="#150c21" stroke="${RED}" stroke-width="6"/>${stroke('M188 168Q170 172 150 168', RED, 8)}`;
  return `<g class="panda dead"><path class="puddle" d="M18 476C10 462 60 458 90 464C130 452 210 456 250 462C300 456 350 466 342 478C330 494 250 486 200 492C140 498 100 486 70 490C40 494 22 488 18 476Z" fill="${RED}"/>
<g class="fall"><g transform="translate(355 385) rotate(-83) scale(.85) translate(-200 -474)">${figure(m, '')}${hole}</g></g>
<g class="deadhat">${hat({ x: 302, y: 280, s: 0.72, r: 17, id, line: 8 })}</g></g>`;
}

/** Cartoon revolver pointing left, with its bang. Same viewBox as the panda; lies partly outside it. */
export const GUN_SVG = `<svg class="gun-svg" viewBox="0 -20 400 520" aria-hidden="true"><g class="gun"><g class="recoil" transform="translate(356 196)">
<path d="M112 22C118 52 122 78 116 104C114 118 158 122 164 108C170 76 164 44 152 8Z" fill="#c47a3f" ${line()}/>
<path d="M66 18V34C66 56 104 56 110 30" fill="none" ${line()}/>${stroke('M88 20Q94 32 86 40', INK, 7)}
<path d="M132-22L150-40L162-34L154-10Z" fill="#7482a6" ${line()}/>
<path d="M0-18H120C142-18 156-6 156 14C156 24 148 28 138 28H62L52 14H0Z" fill="#a9b5d1" ${line()}/>
<path d="M6-18L10-30H20L22-18Z" fill="#7482a6" ${line()}/>
<rect x="64" y="-24" width="46" height="46" rx="10" fill="#8794b8" ${line()}/>${stroke('M68-8H106M68 7H106', INK, 5)}${stroke('M10-8H50', '#fff', 6)}
</g></g><g class="bang"><path d="M344 196L318 182L330 158L300 164L290 132L272 160L240 144L250 178L216 190L248 206L234 238L268 226L284 258L298 226L330 236L320 210Z" fill="#ffd13b" ${line()}/><path d="M322 195L300 188L304 174L286 182L270 172L272 188L252 193L272 201L268 216L286 208L302 216L302 202Z" fill="#fff"/></g></svg>`;

export const MOOD_NAMES = MOODS.map((m) => m.k);

let drawn = 0;
/** SVG markup of the panda in a mood. Decorative: the text beside it carries the meaning. */
export function pandaSvg(mood) {
  const m = MOODS.find((x) => x.k === mood);
  if (!m) throw new Error(`Unknown mood ${mood}`);
  // The clip path id must be unique per drawing, or hiding one panda breaks another.
  return `<svg class="panda-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 -20 400 520" aria-hidden="true">${draw(m, `panda${++drawn}`)}</svg>`;
}

/** The cap's propeller on its own, used as the streak icon. */
export const PROPELLER = `<svg viewBox="0 0 44 24" aria-hidden="true"><g class="prop" style="transform-origin:22px 12px"><path d="M22 12C26 5 38 2 41 8S32 17 22 12Z" fill="${HAT.blue}" stroke="${INK}" stroke-width="2.5"/><path d="M22 12C18 19 6 22 3 16S12 7 22 12Z" fill="${HAT.blue}" stroke="${INK}" stroke-width="2.5"/></g><circle cx="22" cy="12" r="4" fill="${HAT.red}" stroke="${INK}" stroke-width="2.5"/></svg>`;
