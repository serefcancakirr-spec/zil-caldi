// Shapes used by the pictures of grades 5, 6 and 7.
import { arrow, box, CHALK, CORAL, dot, el, FILL, line, MINT, path, poly, SLATE, svg, text, through, YELLOW } from './draw.ts';

export const Y5 = { stroke: YELLOW, 'stroke-width': 5 }, M5 = { stroke: MINT, 'stroke-width': 5 }, C5 = { stroke: CORAL, 'stroke-width': 5 };
export const TY = { fill: YELLOW }, TM = { fill: MINT }, TC = { fill: CORAL }, W4 = { 'stroke-width': 4 }, DASH = { 'stroke-dasharray': '7 9' }, F4 = { 'stroke-width': 4, fill: FILL };
export const INK = '#16332a', EARTH = '#7a5c3a', RED = '#d96a5a', BLUE = '#6aa3d9', GREEN = '#7fc26a', BROWN = '#c08a5a', WATER = '#3f7f8c', GREY = '#8d9a9f', TI = { fill: INK };
export const big = (at: object = {}) => ({ ...at, 'font-size': 26 });
export const range = (n: number) => Array.from({ length: n }, (_, i) => i);
export const both = (x1: number, y1: number, x2: number, y2: number, at = {}) => arrow((x1 + x2) / 2, (y1 + y2) / 2, x2, y2, at) + arrow((x1 + x2) / 2, (y1 + y2) / 2, x1, y1, at);
export const arc = (x: number, y: number, r: number, a: number, b: number, at = {}) => through(range(15).map((i) => { const g = ((a + ((b - a) * i) / 14) * Math.PI) / 180; return [x + r * Math.cos(g), y - r * Math.sin(g)]; }), { stroke: YELLOW, 'stroke-width': 4, ...at });
export const ring = (cx: number, cy: number, r: number, at = {}) => el('circle', { cx, cy, r, fill: 'none', stroke: CHALK, 'stroke-width': 3, ...at });
export const oval = (cx: number, cy: number, rx: number, ry: number, at = {}) => el('ellipse', { cx, cy, rx, ry, fill: 'none', stroke: CHALK, 'stroke-width': 3, ...at });
export const disc = (x: number, y: number, r: number, fill: string, at = {}) => dot(x, y, { r, fill, stroke: CHALK, 'stroke-width': 3, ...at });
/** A slice of a circle; from and to are parts of the whole, clockwise from the top. */
export const slice = (cx: number, cy: number, r: number, from: number, to: number, fill: string) => { const q = (t: number) => `${(cx + r * Math.sin(t * 2 * Math.PI)).toFixed(1)} ${(cy - r * Math.cos(t * 2 * Math.PI)).toFixed(1)}`; return path(`M${cx} ${cy}L${q(from)}A${r} ${r} 0 ${to - from > 0.5 ? 1 : 0} 1 ${q(to)}Z`, { fill, stroke: SLATE, 'stroke-width': 3 }); };
export const cells = (x: number, y: number, cols: number, rows: number, u: number, fill: (c: number, r: number) => string = () => FILL, at = {}) => range(rows).flatMap((r) => range(cols).map((c) => box(x + c * u, y + r * u, u, u, { fill: fill(c, r), 'stroke-width': 2, ...at }))).join('');
/** Solids seen from a corner: x goes to the right, y to the left, z up. */
export const solid = (cx: number, cy: number, u: number) => {
  const P = (x: number, y: number, z: number) => [cx + (x - y) * u * 0.87, cy + (x + y) * u * 0.5 - z * u];
  const block = (x: number, y: number, z: number, a = 1, b = 1, h = 1) => poly([P(x, y, z + h), P(x + a, y, z + h), P(x + a, y + b, z + h), P(x, y + b, z + h)], { fill: '#f3e2b0', stroke: INK }) + poly([P(x, y + b, z + h), P(x + a, y + b, z + h), P(x + a, y + b, z), P(x, y + b, z)], { fill: '#d9b868', stroke: INK }) + poly([P(x + a, y, z + h), P(x + a, y + b, z + h), P(x + a, y + b, z), P(x + a, y, z)], { fill: '#b8934a', stroke: INK });
  /** Columns of cubes, [x, y, height], from the back to the front. */
  const cubes = (list: number[][]) => list.map(([x, y, h]) => range(h).map((z) => block(x, y, z)).join('')).join('');
  const label = (a: number[], b: number[], dx: number, dy: number, s: string) => text((a[0] + b[0]) / 2 + dx, (a[1] + b[1]) / 2 + dy, s, big(TY));
  const sizes = (a: number, b: number, h: number, sa: string, sb: string, sh: string) => label(P(0, b, 0), P(a, b, 0), -26, 24, sa) + label(P(a, 0, 0), P(a, b, 0), 30, 24, sb) + label(P(a, 0, 0), P(a, 0, h), 38, 0, sh);
  return { block, cubes, sizes };
};
/** Years (or steps) down a line, "?" in a dashed box. */
export const time = (rows: [string, string][]) => { const g = Math.min(64, 300 / rows.length); return svg(420, 40 + g * (rows.length - 1) + 36, line(110, 14, 110, 60 + g * (rows.length - 1), { stroke: BROWN, 'stroke-width': 6 }), rows.map(([y, s], i) => { const Y = 38 + i * g; return dot(110, Y, { r: 10 }) + text(52, Y, y, { ...TY, 'font-size': 24 }) + cell(136, Y - 23, 274, 46, s); }).join('')); };
export const cell = (x: number, y: number, w: number, h: number, s: string, at = {}, t = {}) => s === '?' ? box(x, y, w, h, { fill: SLATE, stroke: YELLOW, ...DASH }) + text(x + w / 2, y + h / 2, s, { ...TY, 'font-size': 28 }) : box(x, y, w, h, { rx: 8, 'stroke-width': 2, ...at }) + text(x + w / 2, y + h / 2, s, t);
/** Boxes under each other with arrows. */
export const flow = (rows: string[], w = 260) => svg(420, rows.length * 66 - 10, rows.map((s, i) => cell(210 - w / 2, 4 + i * 66, w, 42, s) + (i ? arrow(210, 4 + i * 66 - 23, 210, 4 + i * 66 - 2, { head: 14 }) : '')).join(''));
export const lamp = (x: number, y: number, r = 20) => dot(x, y, { r, fill: SLATE, stroke: YELLOW, 'stroke-width': 4 }) + line(x - r * 0.7, y - r * 0.7, x + r * 0.7, y + r * 0.7, { stroke: YELLOW }) + line(x + r * 0.7, y - r * 0.7, x - r * 0.7, y + r * 0.7, { stroke: YELLOW });
export const battery = (x: number, y: number) => line(x - 8, y - 22, x - 8, y + 22, W4) + line(x + 8, y - 11, x + 8, y + 11, { 'stroke-width': 8 });
export const thermometer = (x: number, y: number, h: number, part: number) => box(x - 11, y, 22, h, { rx: 11, fill: SLATE }) + box(x - 5, y + h * (1 - part), 10, h * part + 10, { fill: RED, stroke: 'none' }) + dot(x, y + h + 10, { r: 20, fill: RED, stroke: CHALK, 'stroke-width': 3 });
/** Balance with number boxes on its pans, all on dark weights. */
export const scale = (left: string[][], right: string[][]) => {
  const pan = (x: number, list: string[][]) => path(`M${x} 50L${x - 82} 170M${x} 50L${x + 82} 170`) + path(`M${x - 92} 170Q${x} 216 ${x + 92} 170Z`, F4) + list.map(([s], i) => { const w = 62, X = x + (i - (list.length - 1) / 2) * 66 - w / 2; return cell(X, 128, w, 42, s, { fill: YELLOW }, { fill: s === '?' ? YELLOW : INK, 'font-size': 26 }); }).join('');
  return svg(420, 270, line(98, 50, 322, 50, { 'stroke-width': 8 }), line(210, 40, 210, 244, { 'stroke-width': 9 }), line(140, 248, 280, 248, { 'stroke-width': 11 }), dot(210, 42, { r: 11 }), pan(98, left), pan(322, right));
};
/** Head and body, for organs. */
export const body = () => path('M176 84V104Q112 108 104 150V330H296V150Q288 108 224 104V84Z', { fill: '#2f6b57', stroke: CHALK }) + dot(200, 50, { r: 42, fill: '#2f6b57', stroke: CHALK, 'stroke-width': 3 });
export const mark = (x: number, y: number, tx: number, ty: number, s: string) => line(x, y, tx, ty, { stroke: YELLOW }) + dot(x, y, { r: 5 }) + text(tx + (tx > x ? 18 : -18), ty, s, big(TY));
