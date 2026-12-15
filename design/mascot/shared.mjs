// Colours and propeller cap shared by the mascot scripts.
export const INK = '#33264a', FUR = '#fffaf5', SHADE = '#e9ddf0', PINK = '#ff9db5';
export const HAT = { red: '#ff5964', yellow: '#ffd13b', green: '#2fc26e', greenD: '#1fa359', blue: '#3f8cff', blueD: '#2567dd' };
export const mirror = (s) => s + `<g transform="translate(400 0) scale(-1 1)">${s}</g>`;

// Propeller cap around (0,0) = middle of the dome's base; the dome is 200 wide.
export function hat({ x, y, s = 1, r = 0, id, line = 0, gloss = false, spin = false }) {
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

