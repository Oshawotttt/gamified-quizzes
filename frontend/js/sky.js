// The page's backdrop: clouds and a sun by day, stars and a moon by night.
// DOM-free markup; app.css places it and shows the half that matches the device's colour scheme.
const CLOUD =
  '<svg class="cloud" viewBox="0 0 200 92"><path d="M42 88C18 88 4 74 4 56C4 38 18 26 36 27C42 10 62 2 82 6C98 9 108 18 112 28C122 20 142 20 152 32C158 39 160 46 159 50C180 48 196 58 196 70C196 82 184 88 168 88Z"/></svg>';
const MOON = '<svg class="moon" viewBox="0 0 80 80"><path d="M54 6A36 36 0 1 0 74 54A30 30 0 0 1 54 6Z"/></svg>';
const STARS = 46;

/** Repeatable pseudo-random number in [0, 1), so the sky looks the same on every visit. */
function scatter(i) {
  const x = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
}

const star = (i) =>
  `<i class="star${i % 6 ? "" : " big"}" style="left:${(scatter(i) * 98).toFixed(1)}%;top:${(scatter(i + 90) * 96).toFixed(1)}%;animation-delay:-${(scatter(i + 9) * 4).toFixed(1)}s"></i>`;

export const SKY = `<div class="day"><div class="sun"></div>${CLOUD.repeat(5)}</div><div class="night">${MOON}${Array.from({ length: STARS }, (_, i) => star(i)).join("")}</div>`;

const CONFETTI_COLOURS = ["#ff5964", "#ffd13b", "#2fc26e", "#3f8cff", "#ff9db5"];
const CONFETTI = 34;

/** Pieces that fall once; the page removes them when they have landed. */
export const CONFETTI_PIECES = Array.from(
  { length: CONFETTI },
  (_, i) =>
    `<i style="left:${(scatter(i) * 98).toFixed(1)}%;--turn:${(i * 67) % 180}deg;--drift:${(scatter(i + 20) * 120 - 60).toFixed(0)}px;--wait:${(scatter(i + 50) * 0.5).toFixed(2)}s;background:${CONFETTI_COLOURS[i % CONFETTI_COLOURS.length]}"></i>`,
).join("");
