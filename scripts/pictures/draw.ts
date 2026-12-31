// Small drawing tools for the pictures of the questions: chalk lines on the slate (see look: --chalk, --yellow, --mint in src/style.css).
// A picture is about 400 wide; a wide one (map, "-harita-" in its name) 620. Writing is at least 20 (24 on a wide one), so that it can be read on a phone.
export const CHALK = '#ece9dc', YELLOW = '#f0d58a', MINT = '#a5ebc7', CORAL = '#ffb9ad', SLATE = '#1c3d31', FILL = '#2f5d4c', GRID = '#ffffff24';
type At = Record<string, string | number>;
export const el = (name: string, at: At, inside = ''): string =>
  `<${name}${Object.entries(at).map(([k, v]) => ` ${k}="${typeof v === 'number' ? Math.round(v * 10) / 10 : v}"`).join('')}${inside ? `>${inside}</${name}>` : '/>'}`;
export const svg = (w: number, h: number, ...parts: string[]): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="'Baloo 2','Trebuchet MS',Verdana,sans-serif" font-weight="700" font-size="${w > 500 ? 26 : 21}">${el('rect', { width: w, height: h, rx: 10, fill: SLATE })}${parts.join('')}</svg>\n`;
/** Writing; `y` is the middle of the line. */
export const text = (x: number, y: number, s: string | number, at: At = {}): string => {
  const size = Number(at['font-size'] ?? 21);
  return el('text', { x, y: y + size * 0.35, 'text-anchor': 'middle', fill: CHALK, ...at }, String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'));
};
export const line = (x1: number, y1: number, x2: number, y2: number, at: At = {}): string => el('path', { d: `M${r(x1)} ${r(y1)}L${r(x2)} ${r(y2)}`, stroke: CHALK, 'stroke-width': 3, 'stroke-linecap': 'round', ...at });
const r = (n: number) => Math.round(n * 10) / 10;
export const path = (d: string, at: At = {}): string => el('path', { d, fill: 'none', stroke: CHALK, 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...at });
export const poly = (points: number[][], at: At = {}): string => path(`M${points.map((p) => p.map(r).join(' ')).join('L')}Z`, at);
export const through = (points: number[][], at: At = {}): string => path(`M${points.map((p) => p.map(r).join(' ')).join('L')}`, at);
/** A smooth line through points (Catmull-Rom). */
export const smooth = (p: number[][], at: At = {}): string =>
  path(`M${p[0].map(r).join(' ')}` + p.slice(1).map((q, i) => {
    const a = p[i - 1] ?? p[i], b = p[i], d = p[i + 2] ?? q;
    return `C${[b[0] + (q[0] - a[0]) / 6, b[1] + (q[1] - a[1]) / 6, q[0] - (d[0] - b[0]) / 6, q[1] - (d[1] - b[1]) / 6, q[0], q[1]].map(r).join(' ')}`;
  }).join(''), at);
export const dot = (x: number, y: number, at: At = {}): string => el('circle', { cx: x, cy: y, r: 6, fill: YELLOW, ...at });
export const box = (x: number, y: number, w: number, h: number, at: At = {}): string => el('rect', { x, y, width: w, height: h, fill: FILL, stroke: CHALK, 'stroke-width': 3, ...at });
export const arrow = (x1: number, y1: number, x2: number, y2: number, at: At = {}): string => {
  const a = Math.atan2(y2 - y1, x2 - x1), n = Number(at.head ?? 14), colour = at.stroke ?? CHALK;
  const { head: _, ...rest } = at;
  const p = (s: number) => [x2 - n * Math.cos(a + s), y2 - n * Math.sin(a + s)];
  return line(x1, y1, x2 - n * 0.7 * Math.cos(a), y2 - n * 0.7 * Math.sin(a), rest) + poly([[x2, y2], p(0.45), p(-0.45)], { fill: colour, stroke: 'none' });
};
/** A label in a circle, e.g. a numbered place. */
export const badge = (x: number, y: number, s: string, size = 26): string => dot(x, y, { r: size * 0.78 }) + text(x, y, s, { fill: '#16332a', 'font-size': size, 'font-weight': 800 });

/** Axes with a grid of whole numbers; gives back the drawing and the places of a point. */
export const plane = (x0: number, x1: number, y0: number, y1: number, u: number) => {
  const X = (x: number) => (x - x0) * u + 12, Y = (y: number) => (y1 - y) * u + 12, w = (x1 - x0) * u + 24, h = (y1 - y0) * u + 24;
  let g = '';
  for (let x = x0; x <= x1; x++) g += line(X(x), 6, X(x), h - 6, { stroke: GRID, 'stroke-width': 2 });
  for (let y = y0; y <= y1; y++) g += line(6, Y(y), w - 6, Y(y), { stroke: GRID, 'stroke-width': 2 });
  g += arrow(4, Y(0), w - 2, Y(0)) + arrow(X(0), h - 4, X(0), 2) + text(w - 14, Y(0) - 20, 'x') + text(X(0) - 18, 12, 'y') + text(X(0) - 13, Y(0) + 16, 0);
  return { w, h, X, Y, g, xs: (...n: number[]) => n.map((x) => text(X(x) + (x < 0 ? -4 : 0), Y(0) + 17, sign(x))).join(''), ys: (...n: number[]) => n.map((y) => text(X(0) - 20, Y(y), sign(y))).join('') };
};
export const sign = (n: number) => String(n).replace('-', '−').replace('.', ',');

/** Two axes for measured values: ticks with writing, names at the ends. */
export const chart = (w: number, h: number, x: { name: string; max: number; ticks: Array<[number, string]> }, y: { name: string; min?: number; max: number; ticks: number[] }) => {
  const L = 62, B = h - 54, T = 40, R = w - 16, low = y.min ?? 0;
  const X = (v: number) => L + (v / x.max) * (R - L - 14), Y = (v: number) => B - ((v - low) / (y.max - low)) * (B - T);
  const g = y.ticks.map((v) => line(L, Y(v), R - 10, Y(v), { stroke: GRID, 'stroke-width': 2 }) + text(L - 10, Y(v), sign(v), { 'text-anchor': 'end' })).join('') +
    arrow(L, B, R, B) + arrow(L, B, L, 24) + x.ticks.map(([v, s]) => text(X(v), B + 16, s)).join('') + text(4, 10, y.name, { 'text-anchor': 'start' }) + text(R, h - 14, x.name, { 'text-anchor': 'end' });
  return { X, Y, g, L, B, T, R };
};
