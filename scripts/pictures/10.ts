// Pictures of the grade 10 questions; the questions are at the end of scripts/own/10-*.txt ("! <name> | <what the picture shows>").
import { grid, map, place, water } from './9.ts';
import { arrow, badge, box, chart, CHALK, CORAL, dot, el, FILL, GRID, line, MINT, path, plane, poly, SLATE, smooth, svg, text, through, YELLOW } from './draw.ts';

const Y5 = { stroke: YELLOW, 'stroke-width': 5 }, M5 = { stroke: MINT, 'stroke-width': 5 }, TY = { fill: YELLOW }, TM = { fill: MINT }, W4 = { 'stroke-width': 4 }, DASH = { 'stroke-dasharray': '7 9' };
const EARTH = '#7a5c3a', MAGMA = '#c65a3c', WATER = '#3f7f8c';
export const pictures: Record<string, string> = {};
const p = pictures;
const curve = (from: number, to: number, f: (x: number) => number, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const x = from + ((to - from) * i) / n; return [x, f(x)]; });

// ---------- Matematik
{
  const square = (x: number, y: number) => path(`M${x - 18} ${y}v-18h18`);
  p['10-mat-trig-1'] = svg(420, 230, poly([[40, 190], [364, 190], [364, 55]], W4), square(364, 190), path('M90 190A50 50 0 0 0 86.200 170.800', { stroke: YELLOW }), text(112, 176, 'α', TY), text(202, 212, 12), text(390, 122, 5), text(188, 104, 13));
  p['10-mat-trig-2'] = svg(420, 240, poly([[40, 210], [350, 210], [350, 31]], { ...W4, fill: FILL }), square(350, 210), path('M100 210A60 60 0 0 0 92 180', { stroke: YELLOW }), text(128, 190, '30°', TY), text(176, 98, '8 m', TY), text(376, 122, '?', { ...TY, 'font-size': 28 }));
  const A = [150, 30], B = [40, 250], C = [380, 250], D = [210, 250], G = [190, 176.7];
  p['10-mat-kenarortay'] = svg(420, 285, poly([A, B, C], W4), line(A[0], A[1], D[0], D[1], Y5), line(B[0], B[1], 265, 140, DASH), line(C[0], C[1], 95, 140, DASH), dot(G[0], G[1], { r: 8 }), text(150, 12, 'A'), text(24, 266, 'B'), text(396, 266, 'C'), text(210, 270, 'D'), text(178, 206, 'G', TY), text(188, 100, 8, TY));
  // Angle bisector: sides 6, 9 and base 4 + 6 (32 per unit)
  const u = 32, ax = 50 + ((36 + 100 - 81) / 20) * u, ay = 250 - Math.sqrt(36 - (55 / 20) ** 2) * u, n = 50 + 4 * u;
  p['10-mat-aciortay'] = svg(420, 285, poly([[50, 250], [ax, ay], [50 + 10 * u, 250]], W4), line(ax, ay, n, 250, Y5), text(ax, ay - 18, 'A'), text(34, 266, 'B'), text(386, 266, 'C'), text(n, 270, 'N'), text(76, 160, 6), text(270, 146, 9), text(112, 232, 4), text(272, 232, 'x', TY), path(`M${ax - 15} ${ay + 29}Q${ax - 4} ${ay + 38} ${ax + 7} ${ay + 34}`, { stroke: MINT }), path(`M${ax + 10} ${ay + 42}Q${ax + 26} ${ay + 40} ${ax + 34} ${ay + 26}`, { stroke: MINT }));
  p['10-mat-alan'] = svg(420, 270, line(10, 50, 410, 50, { stroke: MINT, ...DASH, 'stroke-width': 4 }), poly([[110, 50], [90, 220], [290, 220]], { stroke: YELLOW, 'stroke-width': 4 }), poly([[360, 50], [90, 220], [290, 220]], W4), dot(110, 50), dot(360, 50, { fill: CHALK }), text(110, 26, 'K', TY), text(360, 26, 'L'), text(24, 28, 'd', TM), text(74, 238, 'B'), text(306, 238, 'C'));
  // 5, 8 and 60° (36 per unit)
  const t = [50 + 2.5 * 36, 220 - 4.33 * 36];
  p['10-mat-kosinus'] = svg(400, 262, poly([[50, 220], t, [338, 220]], W4), path('M86 220A36 36 0 0 0 68 188.800', { stroke: YELLOW }), text(106, 200, '60°', TY), text(76, 134, 5), text(194, 242, 8), text(254, 128, 'x', TY));
}
{
  const a = plane(-4, 4, -4, 4, 34);
  p['10-mat-cember'] = svg(a.w, a.h, a.g, el('circle', { cx: a.X(0), cy: a.Y(0), r: 102, fill: 'none', ...Y5 }), line(a.X(2), 8, a.X(2), a.h - 8, { stroke: MINT, 'stroke-width': 4, 'stroke-dasharray': '10 8' }), dot(a.X(2), a.Y(Math.sqrt(5))), dot(a.X(2), a.Y(-Math.sqrt(5))));
  const b = plane(-2, 6, -2, 5, 40), at = (q: typeof b, pts: number[][]) => pts.map(([x, y]) => [q.X(x), q.Y(y)]);
  p['10-mat-parabol-1'] = svg(b.w, b.h, b.g, smooth(at(b, curve(-0.3, 4.3, (x) => (x - 2) ** 2 - 1)), Y5), dot(b.X(2), b.Y(-1)), dot(b.X(1), b.Y(0)), dot(b.X(3), b.Y(0)), text(b.X(1) - 14, b.Y(0) + 17, 1), text(b.X(3) + 14, b.Y(0) + 17, 3), text(b.X(2), b.Y(-1) + 21, '(2, −1)', TY), text(b.X(4.6), b.Y(4), 'f', TY));
  const c = plane(-3, 5, -3, 5, 36);
  p['10-mat-parabol-2'] = svg(c.w, c.h, c.g, smooth(at(c, curve(-1.6, 3.6, (x) => 4 - (x - 1) ** 2)), Y5), dot(c.X(1), c.Y(4)), dot(c.X(-1), c.Y(0)), dot(c.X(3), c.Y(0)), text(c.X(1) + 8, c.Y(4) - 20, '(1, 4)', TY), text(c.X(-1) - 34, c.Y(0) + 17, '−1'), text(c.X(3) + 16, c.Y(0) + 17, 3), text(c.X(4), c.Y(-2), 'f', TY));
  const d = plane(-2, 7, -2, 4, 40);
  p['10-mat-karekok'] = svg(d.w, d.h, d.g, through(at(d, curve(0, 2.38, (s) => s).map(([s]) => [1 + s * s, s])), Y5), dot(d.X(1), d.Y(0)), dot(d.X(2), d.Y(1)), dot(d.X(5), d.Y(2)), d.xs(1, 2, 5), d.ys(1, 2), text(d.X(6), d.Y(2.9), 'g', TY));
  const e = plane(-3, 6, -3, 5, 36);
  const h = (x: number) => 1 / (x - 2) + 1, dash = { stroke: MINT, 'stroke-dasharray': '9 8' };
  p['10-mat-rasyonel'] = svg(e.w, e.h, e.g, line(e.X(2), 8, e.X(2), e.h - 8, dash), line(8, e.Y(1), e.w - 8, e.Y(1), dash), smooth(at(e, curve(-2.8, 1.76, h, 40)), Y5), smooth(at(e, curve(2.26, 5.8, h, 40)), Y5), text(e.X(2) + 15, e.Y(0) + 17, 2, TM), text(e.X(0) - 15, e.Y(1) - 17, 1, TM));
  const f = plane(-3, 4, -3, 5, 38);
  p['10-mat-ters'] = svg(f.w, f.h, f.g, line(f.X(-1.9), f.Y(-2.8), f.X(1.9), f.Y(4.8), Y5), dot(f.X(1), f.Y(3)), dot(f.X(-1), f.Y(-1)), line(f.X(1), f.Y(3), f.X(1), f.Y(0), DASH), line(f.X(1), f.Y(3), f.X(0), f.Y(3), DASH), line(f.X(-1), f.Y(-1), f.X(-1), f.Y(0), DASH), line(f.X(-1), f.Y(-1), f.X(0), f.Y(-1), DASH), f.xs(1), text(f.X(-1) - 4, f.Y(0) - 18, '−1'), text(f.X(0) - 15, f.Y(3), 3), text(f.X(0) + 18, f.Y(-1) + 4, '−1'), text(f.X(2.3), f.Y(4.4), 'f', TY));
  const g = plane(-3, 5, -2, 5, 38);
  p['10-mat-uzaklik'] = svg(g.w, g.h, g.g, line(g.X(-1), g.Y(1), g.X(3), g.Y(4), Y5), dot(g.X(-1), g.Y(1), { r: 8 }), dot(g.X(3), g.Y(4), { r: 8 }), text(g.X(-1) - 34, g.Y(1) - 22, 'A(−1, 1)', TY), text(g.X(3) + 26, g.Y(4) - 22, 'B(3, 4)', TY));
}
{
  const cell = (x: number, y: number, w: number, s: string, at = {}, t = {}) => box(x, y, w, 60, { 'stroke-width': 2, ...at }) + text(x + w / 2, y + 30, s, t);
  p['10-mat-tablo'] = svg(420, 212, [['', 'Kulüpte', 'Kulüpte değil'], ['9. sınıf', '30', '20'], ['10. sınıf', '45', '15']].map((row, i) => row.map((s, j) => cell([10, 130, 250][j], 16 + i * 60, [120, 120, 160][j], s, i === 0 || j === 0 ? { fill: SLATE } : {}, i === 0 || j === 0 ? {} : { ...TY, 'font-size': 26 })).join('')).join(''));
  p['10-mat-venn'] = svg(420, 260, el('circle', { cx: 155, cy: 150, r: 98, fill: '#f0d58a22', stroke: YELLOW, 'stroke-width': 4 }), el('circle', { cx: 265, cy: 150, r: 98, fill: '#a5ebc722', stroke: MINT, 'stroke-width': 4 }), text(118, 28, 'Futbol', TY), text(306, 28, 'Basketbol', TM), [[108, 8], [210, 4], [312, 6]].map(([x, n]) => text(x, 150, n, { 'font-size': 32 })).join(''));
}

// ---------- Fizik
{
  const down = (c: ReturnType<typeof chart>, x: number, y: number) => line(c.X(x), c.Y(y), c.X(x), c.B, DASH);
  const a = chart(420, 310, { name: 'Zaman (s)', max: 11, ticks: [0, 4, 8, 10].map((n) => [n, `${n}`]) }, { name: 'Konum (m)', max: 24, ticks: [10, 20] });
  p['10-fiz-konum'] = svg(420, 310, a.g, down(a, 4, 20), down(a, 8, 20), through([[0, 0], [4, 20], [8, 20], [10, 0]].map(([x, y]) => [a.X(x), a.Y(y)]), Y5));
  const b = chart(420, 310, { name: 'Zaman (s)', max: 9, ticks: [2, 4, 6, 8].map((n) => [n, `${n}`]) }, { name: 'Hız (m/s)', max: 23, ticks: [0, 4, 8, 12, 16, 20] });
  p['10-fiz-ivme'] = svg(420, 310, b.g, down(b, 8, 20), line(b.X(0), b.Y(4), b.X(8), b.Y(20), Y5), dot(b.X(0), b.Y(4)), dot(b.X(8), b.Y(20)));
  const c = chart(420, 310, { name: 'Zaman (s)', max: 9, ticks: [2, 4, 6, 8].map((n) => [n, `${n}`]) }, { name: 'Hız (m/s)', max: 12, ticks: [0, 5, 10] });
  p['10-fiz-hiz'] = svg(420, 310, c.g, down(c, 4, 10), down(c, 8, 10), through([[0, 0], [4, 10], [8, 10]].map(([x, y]) => [c.X(x), c.Y(y)]), Y5));
  const d = chart(420, 310, { name: 'Yer değiştirme (m)', max: 6.8, ticks: [2, 4, 6].map((n) => [n, `${n}`]) }, { name: 'Kuvvet (N)', max: 12, ticks: [0, 5, 10] });
  p['10-fiz-is'] = svg(420, 310, d.g, down(d, 4, 10), through([[0, 10], [4, 10], [6, 0]].map(([x, y]) => [d.X(x), d.Y(y)]), Y5));
  const e = chart(420, 310, { name: 'Akım (A)', max: 4.8, ticks: [1, 2, 3, 4].map((n) => [n, `${n}`]) }, { name: 'Potansiyel fark (V)', max: 14, ticks: [0, 6, 12] });
  p['10-fiz-ohm'] = svg(420, 310, e.g, down(e, 2, 12), down(e, 4, 12), line(e.X(0), e.Y(0), e.X(2.2), e.Y(13.2), Y5), line(e.X(0), e.Y(0), e.X(4.3), e.Y(12.9), M5), dot(e.X(2), e.Y(12)), dot(e.X(4), e.Y(12), { fill: MINT }), text(e.X(1.45), e.Y(11.6), 'K', TY), text(e.X(3.2), e.Y(11.6), 'L', TM));
}
{
  const ball = (x: number, y: number, s: string) => dot(x, y, { r: 15 }) + text(x + 4, y - 32, s, TY);
  p['10-fiz-ray'] = svg(420, 290, path('M20 70C90 70 100 245 190 245S260 150 320 150S370 262 414 262V284H20Z', { fill: FILL, 'stroke-width': 4 }), ball(24, 54, 'K'), dot(188, 228, { r: 15 }), text(188, 196, 'L', TY), dot(318, 134, { r: 15 }), text(318, 102, 'M', TY));
  const bar = (x: number, top: number, fill: string, s: string) => box(x, 230 - top, 64, top, { fill, 'stroke-width': 2 }) + text(x + 32, 230 - top - 18, s);
  p['10-fiz-sutun'] = svg(420, 290, bar(50, 160, YELLOW, '80 J'), text(146, 212, '0 J'), bar(240, 100, YELLOW, '50 J'), box(320, 170, 64, 60, { fill: SLATE, stroke: MINT, 'stroke-dasharray': '8 7' }), text(352, 200, '?', { ...TM, 'font-size': 30 }), line(14, 230, 406, 230), text(112, 254, 'K noktası'), text(312, 254, 'M noktası'), box(68, 8, 18, 18, { fill: YELLOW, 'stroke-width': 2 }), text(94, 18, 'Potansiyel', { 'text-anchor': 'start' }), box(232, 8, 18, 18, { fill: SLATE, stroke: MINT }), text(258, 18, 'Kinetik', { 'text-anchor': 'start' }));
}
{
  const res = (x: number, y: number, s: string) => box(x - 40, y - 15, 80, 30, { stroke: YELLOW }) + text(x, y - 32, s, TY);
  const cell = (x: number, y: number) => line(x - 12, y - 24, x - 12, y + 24, W4) + line(x + 12, y - 12, x + 12, y + 12, { 'stroke-width': 8 });
  const lamp = (x: number, y: number, s: string, up = -34) => dot(x, y, { r: 19, fill: SLATE, stroke: YELLOW, 'stroke-width': 4 }) + line(x - 13, y - 13, x + 13, y + 13, { stroke: YELLOW }) + line(x + 13, y - 13, x - 13, y + 13, { stroke: YELLOW }) + text(x, y + up, s, TY);
  p['10-fiz-direnc'] = svg(420, 300, path('M190 250H30V120H230M230 60V180M230 60H350M350 60V180M230 180H350M350 120H394V250H214', W4), res(130, 120, '4 Ω'), res(290, 60, '6 Ω'), res(290, 180, '3 Ω'), cell(202, 250), dot(230, 120, { fill: CHALK }), dot(350, 120, { fill: CHALK }), text(202, 288, 'Pil'));
  p['10-fiz-lamba'] = svg(420, 300, path('M190 250H30V120H170M170 60V180M170 60H380M380 60V180M170 180H222M262 180H380M380 120H404V250H214', W4), lamp(100, 120, 'K'), lamp(275, 60, 'L'), lamp(320, 180, 'M'), line(222, 180, 264, 178, W4), dot(222, 180, { fill: CHALK }), dot(262, 180, { fill: CHALK }), cell(202, 250), dot(170, 120, { fill: CHALK }), dot(380, 120, { fill: CHALK }), text(238, 156, 'Anahtar'), text(202, 288, 'Pil'));
  p['10-fiz-pil'] = svg(420, 240, path('M138 180H40V60H380V180H282M162 180H258', W4), cell(150, 180), cell(270, 180), text(150, 222, '1,5 V', TY), text(270, 222, '1,5 V', TY), lamp(210, 60, 'Lamba', 38));
}
{
  const wave = (x0: number, y0: number, len: number, amp: number, n: number) => curve(0, n, (q) => q, n * 16).map(([q]) => [x0 + q * len, y0 - amp * Math.sin(q * 2 * Math.PI)]);
  p['10-fiz-dalga-1'] = svg(420, 210, grid(420, 210, 35), line(0, 105, 420, 105, DASH), smooth(wave(0, 105, 140, 70, 3), Y5));
  const two = (x1: number, y1: number, x2: number, y2: number, c: string) => arrow((x1 + x2) / 2, (y1 + y2) / 2, x2, y2, { stroke: c, 'stroke-width': 4 }) + arrow((x1 + x2) / 2, (y1 + y2) / 2, x1, y1, { stroke: c, 'stroke-width': 4 });
  p['10-fiz-dalga-2'] = svg(420, 270, line(6, 140, 414, 140, DASH), smooth(wave(10, 140, 160, 70, 2.5), Y5), two(50, 74, 50, 138, MINT), text(64, 110, 'I', TM), two(210, 74, 210, 206, CORAL), text(230, 160, 'II', { fill: CORAL }), two(52, 44, 208, 44, CHALK), text(130, 20, 'III'), two(132, 236, 210, 236, CHALK), text(171, 258, 'IV'));
  const coils = [0, 14, 28, 42, 62, 88, 116, 142, 162, 176, 190, 204, 224, 250, 278, 304, 324, 338, 352, 366];
  p['10-fiz-boyuna'] = svg(420, 200, coils.map((x) => el('ellipse', { cx: 28 + x, cy: 90, rx: 9, ry: 38, fill: 'none', stroke: YELLOW, 'stroke-width': 4 })).join(''), arrow(210, 24, 160, 24, W4) + arrow(210, 24, 260, 24, W4), text(210, 176, 'Dalganın ilerleme yönü'), arrow(330, 176, 396, 176, W4));
  p['10-fiz-engel'] = svg(420, 260, line(10, 220, 410, 220, { 'stroke-width': 10, stroke: MINT }), line(210, 215, 210, 20, DASH), arrow(75, 54, 207, 212, { ...Y5, head: 20 }), arrow(213, 212, 345, 54, { ...Y5, head: 20, stroke: CHALK }), path('M160 214A50 50 0 0 1 177 176', { stroke: YELLOW }), text(134, 188, '50°', TY), path('M210 160A56 56 0 0 1 247 172', {}), text(244, 142, '?', { 'font-size': 28 }), text(210, 246, 'Engel'), text(62, 36, 'Gelen'), text(352, 36, 'Yansıyan'));
  const ringed = [30, 56, 82].map((r) => el('circle', { cx: 211, cy: 210, r, fill: 'none', stroke: CORAL, 'stroke-width': 3, 'stroke-dasharray': '8 7' })).join('');
  p['10-fiz-deprem'] = svg(420, 300, path('M6 90H414V294H6Z', { fill: EARTH }), line(6, 90, 414, 90, { stroke: MINT, 'stroke-width': 6 }), line(150, 290, 300, 95, { stroke: SLATE, 'stroke-width': 5 }), ringed, line(211, 200, 211, 96, DASH), dot(211, 210, { r: 10, fill: CORAL }), text(240, 226, 'K', { fill: CHALK, 'font-size': 26 }), dot(211, 90, { r: 10 }), text(211, 60, 'L', { ...TY, 'font-size': 26 }), text(70, 66, 'Yeryüzü'), text(330, 118, 'Fay'));
}

// ---------- Kimya
{
  const A = (x: number, y: number) => dot(x, y, { r: 17, fill: YELLOW, stroke: SLATE, 'stroke-width': 2 }), B = (x: number, y: number) => dot(x, y, { r: 11, fill: MINT, stroke: SLATE, 'stroke-width': 2 });
  const AA = (x: number, y: number) => A(x - 15, y) + A(x + 15, y), BB = (x: number, y: number) => B(x - 10, y) + B(x + 10, y), AB3 = (x: number, y: number) => B(x - 21, y + 12) + B(x + 21, y + 12) + B(x, y - 24) + A(x, y), AB = (x: number, y: number) => A(x - 12, y) + B(x + 14, y);
  const frame = box(6, 46, 172, 190, { fill: SLATE, 'stroke-width': 2, rx: 10 }) + box(242, 46, 172, 190, { fill: SLATE, 'stroke-width': 2, rx: 10 }) + arrow(188, 141, 232, 141, W4);
  const key = A(140, 20) + text(164, 21, 'A', TY) + B(236, 20) + text(256, 21, 'B', TM);
  p['10-kim-model'] = svg(420, 246, key, frame, AA(92, 82), BB(50, 140), BB(130, 150), BB(86, 204), AB3(290, 108), AB3(366, 184));
  p['10-kim-tur'] = svg(420, 246, key, frame, AB(62, 100), AB(122, 184), AA(328, 100), BB(328, 188));
}
{
  const c = chart(420, 310, { name: 'Zaman', max: 10, ticks: [] }, { name: 'Mol sayısı', max: 7, ticks: [0, 2, 4, 6] });
  const run = (a: number, b: number, at = {}) => smooth(curve(0, 7, (t) => b + (a - b) * (1 - t / 7) ** 2, 14).concat([[9.6, b]]).map(([x, y]) => [c.X(x), c.Y(y)]), at);
  p['10-kim-mol'] = svg(420, 310, c.g, run(4, 2, Y5), run(6, 0, M5), run(0, 4, { stroke: CORAL, 'stroke-width': 5 }), text(c.X(9), c.Y(2) - 20, 'X', TY), text(c.X(1), c.Y(5.7), 'Y', TM), text(c.X(9), c.Y(4) - 20, 'Z', { fill: CORAL }));
  const b = chart(420, 310, { name: 'Hacim (L)', max: 9, ticks: [2, 4, 6, 8].map((n) => [n, `${n}`]) }, { name: 'Basınç (atm)', max: 7.4, ticks: [0, 6] });
  p['10-kim-boyle'] = svg(420, 310, b.g, smooth(curve(1.75, 8.6, (v) => 12 / v).map(([x, y]) => [b.X(x), b.Y(y)]), Y5), line(b.X(2), b.Y(6), b.X(2), b.B, DASH), line(b.X(4), b.Y(3), b.X(4), b.B, DASH), line(b.X(4), b.Y(3), b.L, b.Y(3), DASH), dot(b.X(2), b.Y(6)), dot(b.X(4), b.Y(3)), text(b.L - 18, b.Y(3), '?', { ...TY, 'font-size': 28 }));
  const cyl = (x: number, top: number, t: string, v: string) => box(x + 3, top, 114, 230 - top, { fill: '#3f7f8c55', stroke: 'none' }) + path(`M${x} 40V230H${x + 120}V40`, W4) + box(x + 3, top - 16, 114, 16, { fill: '#8d9a9f', 'stroke-width': 2 }) + line(x + 60, top - 18, x + 60, top - 44, { 'stroke-width': 6 }) + text(x + 60, 252, t, TY) + text(x + 60, (top + 230) / 2, v, { 'font-size': 26 });
  p['10-kim-piston'] = svg(420, 272, cyl(40, 168, '300 K', '2 L'), cyl(260, 98, '600 K', '? L'), arrow(178, 140, 242, 140, W4), text(210, 114, 'Isıtma'));
  p['10-kim-boru'] = svg(420, 190, box(50, 70, 320, 60, { fill: SLATE, 'stroke-width': 4 }), box(30, 66, 34, 68, { fill: YELLOW }), box(356, 66, 34, 68, { fill: MINT }), text(56, 40, 'NH₃', TY), text(366, 40, 'HCl', TM), [['K', 182], ['L', 210], ['M', 238]].map(([s, x]) => line(+x, 74, +x, 126, { ...DASH, 'stroke-width': 4 }) + text(+x, 156, s)).join(''));
}
{
  const mol = (deg: number) => { const a = (deg * Math.PI) / 180, x = 200 + 92 * Math.cos(a), y = 150 + 92 * Math.sin(a), h = (s: number) => [x + 34 * Math.cos(a + s), y + 34 * Math.sin(a + s)]; const [q, w] = [h(0.9), h(-0.9)]; return dot(q[0], q[1], { r: 14, fill: CHALK }) + dot(w[0], w[1], { r: 14, fill: CHALK }) + dot(x, y, { r: 24, fill: '#c9574a', stroke: CHALK, 'stroke-width': 2 }) + text(x, y, 'X') + text(q[0], q[1], 'Y', { fill: '#16332a', 'font-size': 17 }) + text(w[0], w[1], 'Y', { fill: '#16332a', 'font-size': 17 }); };
  p['10-kim-iyon'] = svg(400, 300, [0, 60, 120, 180, 240, 300].map(mol).join(''), dot(200, 150, { r: 36 }), text(200, 150, 'Na⁺', { fill: '#16332a', 'font-size': 26 }));
  const c = chart(420, 330, { name: 'Sıcaklık (°C)', max: 88, ticks: [20, 40, 60, 80].map((n) => [n, `${n}`]) }, { name: 'Çözünürlük (g / 100 g su)', max: 125, ticks: [0, 30, 60, 90, 120] });
  const X = smooth([[0, 28], [20, 40], [40, 60], [60, 87], [80, 120]].map(([t, g]) => [c.X(t), c.Y(g)]), Y5);
  const at = (t: number, g: number) => line(c.X(t), c.Y(g), c.X(t), c.Y(0), DASH) + line(c.X(t), c.Y(g), c.L, c.Y(g), DASH) + dot(c.X(t), c.Y(g));
  p['10-kim-cozunurluk'] = svg(420, 330, c.g, X, at(40, 60), at(80, 120), text(c.X(58), c.Y(104), 'X', { ...TY, 'font-size': 24 }));
  p['10-kim-doygun'] = svg(420, 330, c.g, X, [['K', 40, 98], ['L', 40, 60], ['M', 40, 22]].map(([s, t, g]) => dot(c.X(+t), c.Y(+g), { r: 8, fill: CHALK }) + text(c.X(+t) + 24, c.Y(+g) + (s === 'L' ? 12 : 0), s)).join(''));
  const k = chart(420, 310, { name: 'Zaman (dk)', max: 10, ticks: [] }, { name: 'Sıcaklık (°C)', min: 80, max: 108, ticks: [80, 90, 100] });
  p['10-kim-kaynama'] = svg(420, 310, k.g, through([[0, 80], [4, 100], [9.6, 100]].map(([x, y]) => [k.X(x), k.Y(y)]), Y5), through([[0, 80], [4.6, 102], [9.6, 106]].map(([x, y]) => [k.X(x), k.Y(y)]), M5), text(k.X(8), k.Y(100) + 22, 'K', TY), text(k.X(7.4), k.Y(104.3) - 22, 'L', TM));
}

// ---------- Biyoloji
{
  const disc = (x: number, y: number) => box(x, y, 52, 12, { fill: '#7fc26a', stroke: '#16332a', 'stroke-width': 2, rx: 6 }), granum = (x: number, y: number) => [0, 1, 2, 3, 4].map((i) => disc(x, y + i * 13)).join('');
  p['10-biy-kloroplast'] = svg(420, 270, el('ellipse', { cx: 200, cy: 135, rx: 190, ry: 116, fill: '#3c7a45', stroke: CHALK, 'stroke-width': 4 }), el('ellipse', { cx: 200, cy: 135, rx: 176, ry: 103, fill: '#2f6238', stroke: CHALK, 'stroke-width': 2 }), line(110, 108, 200, 136, { stroke: '#7fc26a', 'stroke-width': 6 }), line(220, 136, 300, 100, { stroke: '#7fc26a', 'stroke-width': 6 }), granum(74, 76), granum(180, 104), granum(284, 70), badge(206, 84, '1', 22), badge(130, 190, '2', 22), badge(384, 128, '3', 22));
  const c = chart(420, 310, { name: 'Işık şiddeti', max: 10, ticks: [[5.4, 'K']] }, { name: 'Fotosentez hızı', max: 10, ticks: [] });
  p['10-biy-isik'] = svg(420, 310, c.g, smooth([[0, 0], [1, 2.6], [2, 4.9], [3, 6.7], [4, 7.8], [5.4, 8.3], [7, 8.3], [9.6, 8.3]].map(([x, y]) => [c.X(x), c.Y(y)]), Y5), line(c.X(5.4), c.Y(8.3), c.X(5.4), c.B, DASH));
  const d = chart(420, 310, { name: '', max: 3, ticks: [[0.5, 'Kırmızı'], [1.5, 'Yeşil'], [2.5, 'Mavi']] }, { name: 'Kabarcık sayısı (dakikada)', max: 48, ticks: [0, 10, 20, 30, 40] });
  p['10-biy-renk'] = svg(420, 310, d.g, [[0.5, 35, '#d96a5a'], [1.5, 6, '#7fc26a'], [2.5, 40, '#6aa3d9']].map(([x, v, f]) => box(d.X(+x) - 32, d.Y(+v), 64, d.B - d.Y(+v), { fill: f })).join(''));
}
p['10-biy-sindirim'] = svg(400, 370, path('M170 6V70Q170 92 196 98', { stroke: CORAL, 'stroke-width': 16 }), path('M196 84C280 60 300 130 250 158C216 176 190 166 184 146C200 150 214 134 204 112Z', { fill: '#b9685a' }), path('M60 100Q110 66 186 96Q170 150 78 156Q50 140 60 100Z', { fill: '#8c4a3a' }),
  path('M92 338V196H308V338', { stroke: '#c08a5a', 'stroke-width': 26, 'stroke-linejoin': 'round' }), path('M308 338H214V364', { stroke: '#c08a5a', 'stroke-width': 26 }), path('M186 160C150 184 150 214 190 224H250C282 226 282 250 250 252H150C122 254 122 280 150 282H252C280 284 276 304 250 306H112', { stroke: CORAL, 'stroke-width': 13 }), badge(248, 124, '1', 22), badge(106, 122, '2', 22), badge(200, 252, '3', 22), badge(308, 236, '4', 22));
{
  const villus = (x: number) => path(`M${x} 230V90Q${x} 30 ${x + 45} 30T${x + 90} 90V230`, { fill: '#b9685a', 'stroke-width': 4 }) + path(`M${x + 24} 240V96Q${x + 24} 56 ${x + 45} 56T${x + 66} 96V240`, { stroke: '#f08a7a', 'stroke-width': 6 }) + line(x + 45, 240, x + 45, 88, { stroke: YELLOW, 'stroke-width': 7 });
  p['10-biy-villus'] = svg(420, 290, villus(40), villus(165), villus(290), box(10, 228, 400, 30, { fill: '#8c4a3a', stroke: 'none' }), text(210, 274, 'İnce bağırsak duvarı'));
  const step = (y: number, s: string, at = {}, t = {}) => box(20, y, 180, 38, { rx: 10, ...at }) + text(110, y + 19, s, t);
  p['10-biy-solunum'] = svg(420, 372, box(8, 6, 404, 190, { fill: 'none', stroke: MINT, ...DASH }), text(306, 100, 'Sitoplazma', TM), box(8, 208, 404, 156, { fill: 'none', stroke: YELLOW, ...DASH }), text(306, 284, 'Mitokondri', TY), step(16, 'Glikoz'), arrow(110, 56, 110, 78), step(80, '?', { fill: SLATE, stroke: YELLOW }, { ...TY, 'font-size': 28 }), arrow(110, 120, 110, 142), step(144, 'Pirüvat'), arrow(110, 184, 110, 222), step(224, 'Krebs döngüsü'), arrow(110, 264, 110, 306), step(308, 'ETS'));
  p['10-biy-maya'] = svg(400, 320, el('ellipse', { cx: 200, cy: 62, rx: 66, ry: 54, fill: '#d96a5a', stroke: CHALK, 'stroke-width': 3 }), path('M180 112L184 140H216L220 112', { fill: '#d96a5a' }), water('M146 226H254L290 290H110Z'), path('M182 138V170L104 296H296L218 170V138', W4), [[170, 270], [200, 250], [226, 276], [186, 240], [246, 258], [150, 284]].map(([x, y]) => dot(x, y, { r: 5, fill: CHALK })).join(''), text(338, 62, 'Balon'), text(338, 212, 'Maya,'), text(338, 238, 'şekerli su'));
}
{
  const c = chart(420, 310, { name: 'Zaman', max: 10, ticks: [] }, { name: 'Birey sayısı', max: 10, ticks: [] });
  p['10-biy-populasyon'] = svg(420, 310, c.g, line(c.L, c.Y(8), c.X(10), c.Y(8), { stroke: MINT, 'stroke-width': 4, 'stroke-dasharray': '10 8' }), smooth(curve(0, 9.8, (t) => 7.9 / (1 + Math.exp(-1.15 * (t - 4)))).map(([x, y]) => [c.X(x), c.Y(y)]), Y5), text(c.X(1), c.Y(8) - 18, 'K', { ...TM, 'font-size': 26 }));
  const row = (i: number, s: string, v: string) => { const h = 66, y = 18 + i * h, half = (k: number) => 24 + k * 44; return poly([[210 - half(i), y], [210 + half(i), y], [210 + half(i + 1), y + h - 6], [210 - half(i + 1), y + h - 6]], { fill: [CORAL, '#c08a5a', YELLOW, '#7fc26a'][i], stroke: SLATE }) + text(210, y + (i ? 19 : 30), s, { fill: '#16332a', 'font-size': i ? 20 : 22 }) + (v ? text(210, y + 42, v, { fill: '#16332a' }) : ''); };
  p['10-biy-piramit'] = svg(420, 292, row(0, '', ''), text(338, 48, '3. tüketici'), row(1, '2. tüketici', '? kcal'), row(2, '1. tüketici', ''), row(3, 'Üretici', '10 000 kcal'));
  p['10-biy-karbon'] = svg(420, 300, box(80, 10, 260, 50, { rx: 25, fill: WATER }), text(210, 35, 'Havadaki CO₂'), line(6, 262, 414, 262, { stroke: '#8fbf6a', 'stroke-width': 6 }), line(80, 260, 80, 200, { stroke: '#c08a5a', 'stroke-width': 12 }), el('circle', { cx: 80, cy: 176, r: 40, fill: '#4f9a4a', stroke: CHALK, 'stroke-width': 3 }), el('ellipse', { cx: 212, cy: 218, rx: 42, ry: 22, fill: CHALK }), dot(262, 200, { r: 14, fill: CHALK }), [184, 200, 226, 242].map((x) => line(x, 236, x, 258, { 'stroke-width': 6 })).join(''), box(316, 196, 84, 64), poly([[330, 196], [334, 140], [350, 140], [354, 196]], { fill: FILL }), arrow(92, 66, 80, 130, { ...Y5, head: 20 }), arrow(222, 188, 214, 70, { ...M5, head: 20 }), arrow(342, 128, 326, 70, { stroke: CORAL, 'stroke-width': 5, head: 20 }), text(62, 98, 'K', { ...TY, 'font-size': 26 }), text(242, 120, 'L', { ...TM, 'font-size': 26 }), text(364, 96, 'M', { fill: CORAL, 'font-size': 26 }), text(80, 284, 'Bitki'), text(212, 284, 'Hayvan'), text(358, 284, 'Fabrika'));
}

// ---------- Coğrafya
p['10-cog-levha-1'] = svg(420, 290, path('M6 200H414V284H6Z', { fill: MAGMA, stroke: 'none' }), path('M6 50H414V130H6Z', { fill: WATER, stroke: 'none' }), poly([[6, 128], [130, 128], [198, 98], [204, 104], [196, 200], [6, 200]], { fill: EARTH }), poly([[414, 128], [290, 128], [222, 98], [216, 104], [224, 200], [414, 200]], { fill: EARTH }), path('M196 201L204 100H216L224 201Z', { fill: MAGMA, stroke: 'none' }), path('M204 104Q210 90 216 104', { stroke: CORAL, 'stroke-width': 6 }), arrow(130, 170, 40, 170, { ...Y5, head: 20 }), arrow(290, 170, 380, 170, { ...Y5, head: 20 }), arrow(210, 272, 210, 214, { 'stroke-width': 5, head: 18 }), text(70, 82, 'Okyanus'), text(110, 250, 'Manto'), text(66, 148, 'Levha'), text(354, 148, 'Levha'));
p['10-cog-levha-2'] = svg(420, 300, path('M6 150H414V294H6Z', { fill: MAGMA, stroke: 'none' }), path('M6 84H214V160H6Z', { fill: WATER, stroke: 'none' }), path('M210 128L240 84L296 74L330 40L362 74L414 80V176H262Z', { fill: EARTH }), path('M6 126H150Q196 128 216 156L330 288H272L176 190Q160 172 130 172H6Z', { fill: '#4d4a55' }), arrow(40, 150, 118, 150, { ...Y5, head: 20 }), arrow(390, 130, 320, 130, { ...Y5, head: 20 }), text(66, 104, 'Okyanus'), dot(206, 132, { r: 8 }), text(206, 60, 'K', { ...TY, 'font-size': 26 }), line(206, 76, 206, 122, { stroke: YELLOW }), text(90, 200, 'Okyanus levhası'), text(346, 156, 'Kıta levhası', { 'font-size': 20 }));
p['10-cog-katman'] = svg(400, 300, el('circle', { cx: 170, cy: 150, r: 142, fill: '#8fbf6a', stroke: CHALK, 'stroke-width': 3 }), el('circle', { cx: 170, cy: 150, r: 130, fill: MAGMA }), el('circle', { cx: 170, cy: 150, r: 82, fill: '#e09a4a' }), el('circle', { cx: 170, cy: 150, r: 40, fill: YELLOW }), [[60, 'I', 280, 64], [120, 'II', 274, 112], [180, 'III', 224, 172], [240, 'IV', 186, 164]].map(([y, s, x, y2]) => line(+x, +y2, 344, +y, { stroke: SLATE, 'stroke-width': 7 }) + line(+x, +y2, 344, +y) + dot(+x, +y2, { fill: CHALK }) + text(370, +y, s, { 'font-size': 26 })).join(''));
{
  const lon = (l: number) => (l - 25.4) * 30.5, lat = (a: number) => (42.5 - a) * 39.5, fault = (pts: number[][], c: string) => through(pts.map(([a, b]) => [lon(a), lat(b)]), { stroke: c, 'stroke-width': 7 });
  p['10-cog-harita-fay'] = map(fault([[26.8, 40.5], [29, 40.7], [31, 40.75], [33, 41], [35, 40.9], [37, 40.3], [39.5, 39.75], [41, 39.3]], YELLOW), fault([[41, 39.3], [39.5, 38.5], [38.3, 38], [37, 37.4], [36.3, 36.6]], CORAL), fault([[27, 38.45], [28.7, 38.4]], MINT), fault([[27.3, 37.85], [29, 37.95]], MINT), badge(lon(34), lat(40.2), 'K'), badge(lon(39.6), lat(37.75), 'L'), badge(lon(30), lat(38.4), 'M'));
  p['10-cog-harita-delta'] = map(place('I', 35.9, 41.3), place('II', 35.3, 37.1), place('III', 27.3, 38.7), place('IV', 32.8, 38));
}
p['10-cog-magara'] = svg(420, 290, box(6, 6, 408, 278, { fill: '#8d8672', stroke: 'none' }), path('M30 150Q40 50 120 46L134 46L146 132L158 46H200L214 160L228 46H262L272 110L284 46Q390 50 392 160V250H300L286 196L272 250H226L214 206L200 250H40Z', { fill: SLATE }), text(96, 110, 'K', { ...TY, 'font-size': 28 }), arrow(110, 110, 138, 106, { stroke: YELLOW, 'stroke-width': 4 }), text(340, 196, 'L', { ...TM, 'font-size': 28 }), arrow(324, 200, 294, 214, { stroke: MINT, 'stroke-width': 4 }), text(210, 26, 'Kireç taşı', { fill: '#16332a' }));
p['10-cog-menderes'] = svg(420, 280, box(6, 6, 408, 268, { fill: FILL, stroke: 'none' }), path('M-10 210C80 210 90 60 200 60S330 210 430 210', { stroke: CHALK, 'stroke-width': 62, 'stroke-linecap': 'butt' }), path('M-10 210C80 210 90 60 200 60S330 210 430 210', { stroke: WATER, 'stroke-width': 56, 'stroke-linecap': 'butt' }), arrow(20, 208, 66, 182, W4), arrow(346, 186, 390, 206, W4), dot(203, 30, { r: 8 }), text(234, 20, 'K', { ...TY, 'font-size': 26 }), dot(203, 92, { r: 8 }), text(203, 122, 'L', { ...TY, 'font-size': 26 }), text(203, 236, 'Akarsu'));
p['10-cog-vadi'] = svg(420, 270, path('M6 40Q50 20 80 60C104 220 130 226 210 226S316 220 340 60Q370 20 414 40V264H6Z', { fill: EARTH }), path('M80 60C104 220 130 226 210 226S316 220 340 60', { stroke: CHALK, 'stroke-width': 6 }), text(210, 120, 'Tekne vadi', { ...TY, 'font-size': 26 }));
{
  const house = (x: number, y: number) => box(x - 13, y - 8, 26, 18, { fill: CHALK, stroke: 'none' }) + poly([[x - 17, y - 8], [x, y - 24], [x + 17, y - 8]], { fill: '#d96a5a', stroke: 'none' });
  const land = (x: number) => box(x, 46, 196, 200, { rx: 10, 'stroke-width': 2 });
  p['10-cog-doku'] = svg(420, 256, land(8), land(216), text(106, 22, 'K', { ...TY, 'font-size': 26 }), text(314, 22, 'L', { ...TY, 'font-size': 26 }), [[70, 120], [108, 112], [146, 122], [84, 154], [122, 150], [70, 188], [106, 186], [158, 156], [144, 194]].map(([x, y]) => house(x, y)).join(''), [[244, 90], [336, 82], [390, 128], [286, 140], [248, 200], [340, 180], [388, 228], [300, 228]].map(([x, y]) => house(x, y)).join(''));
  const block = (x: number, y: number, s: string) => box(x, y - 96, 66, 96, { fill: '#5b7f8c' }) + [0, 1, 2].map((i) => [0, 1].map((j) => box(x + 12 + j * 26, y - 86 + i * 28, 16, 16, { fill: YELLOW, stroke: 'none' })).join('')).join('') + text(x + 33, y - 114, s, { ...TY, 'font-size': 26 });
  p['10-cog-zemin'] = svg(420, 290, path('M6 150H200L230 230V284H6Z', { fill: '#777f86' }), path('M200 150H414V284H230V230Z', { fill: EARTH }), Array.from({ length: 26 }, (_, i) => [236 + ((i * 37) % 168), 172 + ((i * 53) % 100)]).filter(([x, y]) => x < 262 || x > 376 || y < 196 || y > 236).map(([x, y]) => dot(x, y, { r: 4, fill: '#c9a877' })).join(''), block(66, 150, 'K'), block(290, 150, 'L'), text(104, 210, 'Sağlam kaya'), text(318, 216, 'Alüvyon'));
}
