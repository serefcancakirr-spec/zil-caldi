// Pictures of the grade 9 questions; the questions are at the end of scripts/own/9-*.txt ("! <name> | <what the picture shows>").
import { readFileSync } from 'node:fs';
import { arrow, badge, box, chart, CHALK, CORAL, dot, el, FILL, GRID, line, MINT, path, plane, poly, sign, SLATE, smooth, svg, text, through, YELLOW } from './draw.ts';

const Y5 = { stroke: YELLOW, 'stroke-width': 5 }, M5 = { stroke: MINT, 'stroke-width': 5 }, TY = { fill: YELLOW }, TM = { fill: MINT };
export const pictures: Record<string, string> = {};
const p = pictures;

// ---------- Matematik
{
  const a = plane(-2, 5, -5, 4, 34);
  p['9-mat-dogru-1'] = svg(a.w, a.h, a.g, line(a.X(-0.4), a.Y(-4.8), a.X(3.9), a.Y(3.8), Y5), dot(a.X(2), a.Y(0)), dot(a.X(0), a.Y(-4)), text(a.X(2) + 14, a.Y(0) + 17, 2), a.ys(-4), text(a.X(3.1), a.Y(3.5), 'f', TY));
  const b = plane(-3, 5, -2, 5, 38);
  p['9-mat-dogru-2'] = svg(b.w, b.h, b.g, line(b.X(-1.8), b.Y(4.8), b.X(4.7), b.Y(-1.7), Y5), dot(b.X(3), b.Y(0)), dot(b.X(0), b.Y(3)), b.xs(3), b.ys(3));
  const c = plane(-4, 4, -3, 5, 36);
  p['9-mat-oteleme'] = svg(c.w, c.h, c.g.replace(text(c.X(0) - 13, c.Y(0) + 16, 0), text(c.X(0) + 14, c.Y(0) + 17, 0)), line(c.X(-2.8), c.Y(-2.8), c.X(3.8), c.Y(3.8), { 'stroke-dasharray': '8 9', 'stroke-width': 4 }), line(c.X(-3.8), c.Y(-1.8), c.X(2.8), c.Y(4.8), Y5), dot(c.X(0), c.Y(2)), text(c.X(0) + 22, c.Y(2) + 8, 2), text(c.X(3.6), c.Y(2.6), 'f'), text(c.X(1.4), c.Y(4.4), 'g', TY));
  const d = plane(-2, 6, -2, 4, 40);
  p['9-mat-mutlak-1'] = svg(d.w, d.h, d.g, through([[d.X(-1.8), d.Y(2.8)], [d.X(2), d.Y(-1)], [d.X(5.8), d.Y(2.8)]], Y5), dot(d.X(2), d.Y(-1)), dot(d.X(1), d.Y(0)), dot(d.X(3), d.Y(0)), text(d.X(1) - 14, d.Y(0) + 17, 1), text(d.X(3) + 14, d.Y(0) + 17, 3), text(d.X(2), d.Y(-1) + 22, '(2, −1)', TY));
  const e = plane(-6, 4, -2, 4, 36);
  p['9-mat-mutlak-2'] = svg(e.w, e.h, e.g, through([[e.X(-5.7), e.Y(-1.7)], [e.X(-1), e.Y(3)], [e.X(3.7), e.Y(-1.7)]], Y5), dot(e.X(-1), e.Y(3)), dot(e.X(-4), e.Y(0)), dot(e.X(2), e.Y(0)), text(e.X(-4) - 14, e.Y(0) - 20, '−4'), text(e.X(2) + 16, e.Y(0) - 20, 2), text(e.X(-1) - 52, e.Y(3) - 6, '(−1, 3)', TY));
  const t = chart(420, 330, { name: 'Yol (km)', max: 7, ticks: [1, 2, 3, 4, 5, 6].map((n) => [n, `${n}`]) }, { name: 'Ücret (TL)', max: 100, ticks: [20, 40, 60, 80, 100] });
  p['9-mat-taksi'] = svg(420, 330, t.g, line(t.X(0), t.Y(20), t.X(7), t.Y(90), Y5), line(t.X(0), t.Y(0), t.X(6.5), t.Y(97.5), { ...M5, 'stroke-dasharray': '12 9' }), dot(t.X(4), t.Y(60)), text(t.X(0.9), t.Y(43), 'K', TY), text(t.X(1.6), t.Y(10), 'L', TM));
}
{
  // Number lines
  const X = (n: number) => 200 + (n - 2.5) * 38;
  const axis = (y: number) => arrow(6, y, 416, y) + line(8, y, 8, y, { 'stroke-width': 1 });
  const end = (n: number, y: number, closed: boolean, colour: string) => dot(X(n), y, closed ? { r: 8, fill: colour } : { r: 8, fill: SLATE, stroke: colour, 'stroke-width': 4 });
  const ticks = (y: number, from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => line(X(from + i), y - 6, X(from + i), y + 6) + text(X(from + i), y + 26, sign(from + i))).join('');
  p['9-mat-aralik-1'] = svg(420, 190, axis(130), ticks(130, -2, 7), line(X(-1), 85, X(4), 85, Y5), end(-1, 85, true, YELLOW), end(4, 85, false, YELLOW), text(X(-1) - 26, 85, 'A', TY), line(X(2), 40, X(6), 40, M5), end(2, 40, false, MINT), end(6, 40, true, MINT), text(X(2) - 26, 40, 'B', TM));
  const Z = (n: number) => 200 + n * 34;
  p['9-mat-aralik-2'] = svg(420, 130, arrow(20, 60, 416, 60), Array.from({ length: 11 }, (_, i) => line(Z(i - 5), 54, Z(i - 5), 66) + text(Z(i - 5), 92, sign(i - 5))).join(''), arrow(Z(-2), 60, 6, 60, { ...Y5, 'stroke-width': 8, head: 20 }), arrow(Z(3), 60, 418, 60, { ...Y5, 'stroke-width': 8, head: 20 }), dot(Z(-2), 60, { r: 9 }), dot(Z(3), 60, { r: 9, fill: SLATE, stroke: YELLOW, 'stroke-width': 4 }));
}
{
  // Triangles
  const T3 = { 'stroke-width': 4 };
  const arc = (x: number, y: number, rad: number, a: number, b: number, at = {}) => {
    const q = (g: number) => `${Math.round(x + rad * Math.cos((g * Math.PI) / 180))} ${Math.round(y - rad * Math.sin((g * Math.PI) / 180))}`;
    return path(`M${q(a)}A${rad} ${rad} 0 0 0 ${q(b)}`, { stroke: YELLOW, ...at });
  };
  // B(50,240) 50°, C(270,240) 60° inside, 120° outside
  const tan = (g: number) => Math.tan((g * Math.PI) / 180);
  const top = (bx: number, cx: number, y: number, b: number, c: number) => { const h = ((cx - bx) * tan(b) * tan(c)) / (tan(b) + tan(c)); return [bx + h / tan(b), y - h]; };
  const A = top(50, 270, 250, 50, 60);
  p['9-mat-dis-aci'] = svg(420, 290, line(50, 250, 390, 250, T3), through([[50, 250], A, [270, 250]], T3), arc(50, 250, 34, 0, 50), arc(270, 250, 30, 0, 120), arc(A[0], A[1], 34, 230, 300), text(103, 230, '50°'), text(316, 212, '120°'), text(A[0] + 2, A[1] + 55, 'x', TY), text(34, 268, 'B'), text(270, 272, 'C'), text(394, 272, 'D'), text(A[0], A[1] - 18, 'A'));
  const G = top(50, 370, 250, 60, 40);
  p['9-mat-uzun-kenar'] = svg(420, 290, poly([[50, 250], G, [370, 250]], T3), arc(50, 250, 34, 0, 60), arc(370, 250, 44, 140, 180), text(100, 226, '60°'), text(304, 232, '40°'), text(34, 268, 'B'), text(386, 268, 'C'), text(G[0], G[1] - 18, 'A'));
  const I = top(90, 310, 260, 65, 65);
  const mark = (x: number, y: number, dx: number, dy: number) => line(x - dx, y - dy, x + dx, y + dy);
  p['9-mat-ikizkenar'] = svg(400, 300, poly([[90, 260], I, [310, 260]], T3), arc(90, 260, 34, 0, 65), arc(I[0], I[1], 40, 245, 295), text(140, 236, '65°'), text(200, I[1] + 60, 'x', TY), mark((90 + I[0]) / 2, (260 + I[1]) / 2, 9, 4), mark((310 + I[0]) / 2, (260 + I[1]) / 2, 9, -4), text(74, 276, 'B'), text(326, 276, 'C'), text(200, I[1] - 18, 'A'));
}
{
  const a = plane(-5, 5, -2, 4, 36);
  p['9-mat-yansima'] = svg(a.w, a.h, a.g, poly([[a.X(-4), a.Y(1)], [a.X(-1), a.Y(1)], [a.X(-4), a.Y(3)]], { fill: FILL, stroke: YELLOW, 'stroke-width': 4 }), poly([[a.X(4), a.Y(1)], [a.X(1), a.Y(1)], [a.X(4), a.Y(3)]], { fill: FILL, stroke: MINT, 'stroke-width': 4 }), text(a.X(-3.3), a.Y(1.65), 'K', TY), text(a.X(3.3), a.Y(1.65), 'L', TM));
  const b = plane(-4, 4, -4, 4, 36);
  p['9-mat-donme'] = svg(b.w, b.h, b.g, line(b.X(0), b.Y(0), b.X(3), b.Y(1), { stroke: YELLOW, 'stroke-width': 4 }), dot(b.X(3), b.Y(1), { r: 8 }), text(b.X(3) + 4, b.Y(1) - 20, 'A', TY), b.xs(-3, 1, 3), b.ys(1, 3, -3));
}
{
  const T3 = { 'stroke-width': 4 };
  // Equal angle 50° at the left corner; sides 4-6 and 6-9 (24 per unit)
  const tri = (x: number, y: number, s1: number, s2: number, u: number) => [[x, y], [x + s2 * u, y], [x + s1 * u * Math.cos(0.8727), y - s1 * u * Math.sin(0.8727)]];
  const k = tri(20, 210, 4, 6, 24), l = tri(200, 210, 6, 9, 24);
  const at50 = (x: number, y: number) => path(`M${x + 30} ${y}A30 30 0 0 0 ${Math.round(x + 30 * 0.643)} ${Math.round(y - 30 * 0.766)}`, { stroke: YELLOW });
  p['9-mat-benzer-kak'] = svg(430, 250, poly(k, T3), poly(l, T3), at50(20, 210), at50(200, 210), text(70, 194, '50°'), text(250, 194, '50°'), text(92, 232, 6), text(308, 232, 9), text(32, 164, 4), text(230, 144, 6));
  const A = [170, 24], B = [40, 270], C = [360, 270], D = [A[0] + (B[0] - A[0]) * 2 / 3, A[1] + (B[1] - A[1]) * 2 / 3], E = [A[0] + (C[0] - A[0]) * 2 / 3, A[1] + (C[1] - A[1]) * 2 / 3];
  p['9-mat-tales'] = svg(400, 306, poly([A, B, C], T3), line(D[0], D[1], E[0], E[1], Y5), text(170 - 20, 20, 'A'), text(24, 286, 'B'), text(378, 286, 'C'), text(D[0] - 18, D[1], 'D'), text(E[0] + 18, E[1], 'E'), text(108, 96, 4), text(40, 218, 2), text(252, 96, 6), text(346, 220, 'x', TY));
  // Right angle at A, BH = 4, HC = 9, h = 6 (27 per unit)
  const u = 27, H = [30 + 4 * u, 230], P = [H[0], 230 - 6 * u];
  p['9-mat-oklid'] = svg(410, 280, poly([[30, 230], P, [30 + 13 * u, 230]], T3), line(H[0], H[1], P[0], P[1], Y5), path(`M${H[0]} ${H[1] - 16}h16v16`), el('g', { transform: `translate(${P[0]} ${P[1]}) rotate(33.7)` }, path('M16 0v16h-16', {})), text(P[0], P[1] - 20, 'A'), text(16, 250, 'B'), text(396, 250, 'C'), text(H[0], 254, 'H'), text(30 + 2 * u, 210, 4), text(30 + 8 * u, 210, 9), text(H[0] + 18, 150, 'h', TY));
  p['9-mat-golge'] = svg(420, 260, line(10, 200, 410, 200, { 'stroke-width': 4 }), line(300, 80, 300, 200, { stroke: MINT, 'stroke-width': 8 }), el('circle', { cx: 300, cy: 72, r: 32, fill: FILL, stroke: MINT, 'stroke-width': 4 }), line(100, 200, 300, 40, { stroke: YELLOW, 'stroke-dasharray': '8 9' }), line(20, 200, 60, 168, { stroke: YELLOW, 'stroke-dasharray': '8 9' }), line(60, 184, 60, 200, { 'stroke-width': 6 }), dot(60, 176, { r: 8, fill: CHALK }), text(96, 150, '1,6 m'), text(40, 222, '2 m'), text(200, 222, '10 m'), text(366, 130, 'x', TY), arrow(345, 130, 345, 40), arrow(345, 130, 345, 198));
}
{
  const X = (n: number) => 30 + ((n - 30) / 70) * 360, y = 80;
  p['9-mat-kutu'] = svg(420, 180, line(X(40), y, X(55), y), line(X(80), y, X(95), y), line(X(40), y - 18, X(40), y + 18), line(X(95), y - 18, X(95), y + 18), box(X(55), y - 32, X(80) - X(55), 64), line(X(70), y - 32, X(70), y + 32, Y5), arrow(12, 135, 412, 135), [40, 55, 70, 80, 95].map((n) => line(X(n), 129, X(n), 141) + text(X(n), 160, n)).join(''), text(12, 14, 'Sınav puanı', { 'text-anchor': 'start' }));
  const c = chart(400, 320, { name: '', max: 3, ticks: [[0.9, 'A okulu'], [2.1, 'B okulu']] }, { name: 'Ortalama puan', min: 48, max: 53, ticks: [48, 49, 50, 51, 52] });
  p['9-mat-yaniltici'] = svg(400, 320, c.g, box(c.X(0.9) - 38, c.Y(50), 76, c.B - c.Y(50)), box(c.X(2.1) - 38, c.Y(52), 76, c.B - c.Y(52), { fill: YELLOW }));
}
{
  // Flow chart: n = 3; while n < 20: n = 2n; write n
  const round = (y: number, s: string) => box(110, y, 140, 36, { rx: 18 }) + text(180, y + 18, s);
  p['9-mat-akis'] = svg(420, 392, round(4, 'Başla'), arrow(180, 40, 180, 64), box(110, 64, 140, 40) + text(180, 84, 'n = 3', TY), arrow(180, 104, 180, 140), poly([[180, 140], [270, 190], [180, 240], [90, 190]], { fill: FILL }), text(180, 190, 'n < 20 ?', TY), arrow(270, 190, 330, 190), text(298, 170, 'Evet'), box(330, 168, 86, 44), text(373, 190, 'n = 2n', { ...TY, 'font-size': 22 }), through([[373, 168], [373, 122], [194, 122]]), arrow(200, 122, 182, 122), arrow(180, 240, 180, 284), text(214, 260, 'Hayır'), box(110, 284, 140, 40), text(180, 304, 'n’yi yaz', TY), arrow(180, 324, 180, 350), round(352, 'Bitir'));
}

// ---------- Fizik
export const grid = (w: number, h: number, u: number) => Array.from({ length: Math.floor(w / u) + 1 }, (_, i) => line(i * u, 0, i * u, h, { stroke: GRID, 'stroke-width': 2 })).join('') + Array.from({ length: Math.floor(h / u) + 1 }, (_, i) => line(0, i * u, w, i * u, { stroke: GRID, 'stroke-width': 2 })).join('');
p['9-fiz-vektor-1'] = svg(400, 200, grid(400, 200, 40), arrow(200, 80, 320, 80, { ...Y5, head: 20 }), arrow(200, 120, 0, 120, { ...M5, head: 20 }), text(260, 56, 'K', TY), text(100, 146, 'L', TM));
p['9-fiz-vektor-2'] = svg(320, 280, grid(320, 280, 40), arrow(80, 240, 200, 240, { ...Y5, head: 20 }), arrow(200, 240, 200, 80, { ...M5, head: 20 }), text(140, 260, 'K', TY), text(224, 160, 'L', TM));
p['9-fiz-bilesen'] = svg(320, 240, grid(320, 240, 40), arrow(80, 200, 240, 80, { ...Y5, head: 20 }), dot(80, 200, { fill: CHALK }), text(140, 124, 'F', TY));
p['9-fiz-yol'] = svg(400, 270, arrow(40, 220, 300, 220, Y5), arrow(300, 216, 300, 34, M5), dot(40, 220, { r: 8 }), dot(300, 220, { r: 8 }), text(40, 246, 'A'), text(300, 246, 'B'), text(300, 14, 'C'), text(170, 196, '40 m', TY), text(336, 128, '30 m', TM), arrow(60, 100, 60, 46), text(60, 30, 'Kuzey'));
{
  const swing = (g: number) => [200 + 190 * Math.sin((g * Math.PI) / 180), 20 + 190 * Math.cos((g * Math.PI) / 180)];
  const [k, m] = [swing(-32), swing(32)], bob = (q: number[], at = {}) => dot(q[0], q[1], { r: 20, ...at });
  p['9-fiz-sarkac'] = svg(400, 262, line(130, 20, 270, 20, { 'stroke-width': 7 }), [k, m].map((q) => line(200, 20, q[0], q[1], { 'stroke-dasharray': '7 9' }) + bob(q, { fill: FILL, stroke: YELLOW, 'stroke-width': 3 })).join(''), line(200, 20, 200, 210), bob([200, 210]), text(k[0] - 38, k[1], 'K'), text(m[0] + 38, m[1], 'M'), text(200, 246, 'L'), path(`M130 222A190 190 0 0 0 166 234`, { stroke: MINT }), path(`M270 222A190 190 0 0 1 234 234`, { stroke: MINT }));
}
p['9-fiz-tugla'] = svg(420, 220, line(6, 180, 414, 180, { 'stroke-width': 5 }), [[20, 150, 50, 'K', '3S'], [205, 100, 75, 'L', '2S'], [342, 50, 150, 'M', 'S']].map(([x, w, h, n, s]) => box(+x, 178 - +h, +w, +h) + text(+x + +w / 2, 178 - +h / 2, n, TY) + text(+x + +w / 2, 202, s)).join(''));
export const water = (d: string) => path(d, { fill: '#3f7f8c', stroke: 'none' });
p['9-fiz-derinlik'] = svg(400, 300, water('M60 60H340V280H60Z'), path('M60 24V280H340V24'), line(60, 60, 340, 60, { stroke: MINT }), [[120, 115, 'K'], [200, 175, 'L'], [280, 240, 'M']].map(([x, y, n]) => dot(+x, +y) + text(+x + 22, +y, n)).join(''), text(200, 40, 'Su'));
p['9-fiz-kaplar'] = svg(420, 240, water('M20 60H120V200H20Z'), path('M20 30V200H120V30'), water('M146 60H274L244 200H176Z'), path('M139.6 30L176 200H244L280.4 30'), water('M324.6 60H375.4L400 200H300Z'), path('M329.9 30L300 200H400L370.1 30'), line(6, 60, 414, 60, { stroke: MINT, 'stroke-dasharray': '6 8' }), ['K', 'L', 'M'].map((n, i) => text([70, 210, 350][i], 222, n)).join(''));
p['9-fiz-barometre'] = svg(340, 320, path('M40 210V290H300V210'), el('path', { d: 'M40 240H300V290H40Z', fill: '#b9c6cc' }), box(152, 20, 36, 240, { fill: SLATE }), el('path', { d: 'M154 80H186V262H154Z', fill: '#b9c6cc' }), text(254, 48, 'Boşluk'), line(192, 48, 206, 48), text(76, 266, 'Cıva', { fill: '#16332a' }), arrow(120, 160, 120, 82, { stroke: YELLOW }), arrow(120, 160, 120, 238, { stroke: YELLOW }), text(100, 160, 'h', TY));
p['9-fiz-yuzme'] = svg(400, 290, water('M40 80H360V270H40Z'), path('M40 34V270H360V34'), line(40, 80, 360, 80, { stroke: MINT }), [[70, 55, 'K'], [170, 140, 'L'], [270, 208, 'M']].map(([x, y, n]) => box(+x, +y, 60, 60) + text(+x + 30, +y + 30, n, TY)).join(''));
p['9-fiz-boru'] = svg(420, 220, water('M10 40H150L220 80H410V140H220L150 180H10Z'), path('M10 40H150L220 80H410'), path('M10 180H150L220 140H410'), arrow(26, 110, 60, 110), arrow(368, 110, 402, 110), dot(100, 110), text(100, 86, 'K'), dot(300, 110), text(300, 92, 'L'), text(210, 204, 'Suyun akış yönü →'));
{
  const c = chart(420, 310, { name: 'Zaman (dk)', max: 5, ticks: [[1, '1'], [2, '2'], [3, '3'], [4, '4']] }, { name: 'Sıcaklık (°C)', max: 80, ticks: [20, 40, 60, 80] });
  p['9-fiz-oz-isi'] = svg(420, 310, c.g, line(c.X(0), c.Y(20), c.X(4), c.Y(80), Y5), line(c.X(0), c.Y(20), c.X(4), c.Y(40), M5), text(c.X(4.35), c.Y(78), 'K', TY), text(c.X(4.35), c.Y(41), 'L', TM));
  const d = chart(420, 330, { name: 'Zaman', max: 10, ticks: [] }, { name: 'Sıcaklık (°C)', min: -30, max: 130, ticks: [-20, 0, 100, 120] });
  const q = [[0, -20], [1, 0], [3, 0], [5, 100], [8.4, 100], [9.4, 120]].map(([a, b]) => [d.X(a), d.Y(b)]);
  p['9-fiz-hal'] = svg(420, 330, d.g, through(q, Y5), q.slice(1).map((b, i) => dot(b[0], b[1], { r: 5 }) + text((q[i][0] + b[0]) / 2 + [20, 0, 20, 0, -14][i], (q[i][1] + b[1]) / 2 + [12, -20, 12, -20, -14][i], ['I', 'II', 'III', 'IV', 'V'][i])).join(''));
  const f = chart(420, 310, { name: 'Zaman (dk)', max: 10, ticks: [[2, '2'], [4, '4'], [6, '6'], [8, '8']] }, { name: 'Sıcaklık (°C)', max: 90, ticks: [10, 30, 50, 70, 90] });
  const curve = (from: number) => [0, 1, 2, 3, 4, 5, 6].map((t) => [f.X(t), f.Y(50 + (from - 50) * (1 - t / 6) ** 2)]);
  p['9-fiz-isil-denge'] = svg(420, 310, f.g, smooth(curve(90), Y5), smooth(curve(10), M5), line(f.X(6), f.Y(50), f.X(9.5), f.Y(50), { ...Y5, stroke: CHALK }), text(f.X(1.6), f.Y(82), 'K', TY), text(f.X(1.6), f.Y(18), 'L', TM));
}
p['9-fiz-cubuk'] = svg(420, 290, box(10, 14, 70, 262, { fill: '#8c4a3a' }), text(45, 145, '90 °C', { 'font-size': 20 }), [[30, 48, 120, 'K'], [130, 20, 120, 'L'], [222, 20, 250, 'M']].map(([y, h, w, n]) => box(80, +y, +w, +h, { fill: '#7f8f96' }) + box(80 + +w, +y + +h / 2 - 27, 46, 54, { fill: '#4b8a9c' }) + text(80 + +w + 23, +y + +h / 2, n)).join(''), text(300, 54, 'Buz', TM), line(256, 54, 276, 54, { stroke: MINT }));

// ---------- Coğrafya
const land = el('path', { d: readFileSync(new URL('./turkey.txt', import.meta.url), 'utf8').trim(), fill: FILL, stroke: CHALK, 'stroke-width': 2 });
const lon = (l: number) => (l - 25.4) * 30.5, lat = (a: number) => (42.5 - a) * 39.5;
export const map = (...parts: string[]) => svg(620, 280, land, ...parts);
export const place = (s: string, a: number, b: number) => badge(lon(a), lat(b), s);
p['9-cog-harita-gunes'] = map(place('K', 26.9, 41.4), place('L', 30.6, 39.8), place('M', 36.2, 40.6), place('N', 43.7, 39.6));
p['9-cog-harita-meridyen'] = map([30, 42].map((l) => line(lon(l), 4, lon(l), 252, { stroke: YELLOW, 'stroke-width': 4, 'stroke-dasharray': '10 8' }) + text(lon(l), 266, `${l}° D`, { ...TY, 'font-size': 26 })).join(''), badge(lon(30), lat(39.2), 'K'), badge(lon(42), lat(39.2), 'L'));
p['9-cog-harita-iklim'] = map(place('I', 40.4, 40.6), place('II', 30.9, 37.3), place('III', 33, 39.2), place('IV', 42.7, 39.5));
p['9-cog-harita-yogunluk'] = map(place('I', 28.8, 41.2), place('II', 27.6, 38.5), place('III', 35.4, 37.2), place('IV', 43.6, 37.7));
{
  const ring = (cx: number, cy: number, rx: number, ry: number, at = {}) => el('ellipse', { cx, cy, rx, ry, fill: 'none', stroke: CHALK, 'stroke-width': 3, ...at });
  const north = (x: number, y: number) => arrow(x, y + 60, x, y + 14) + text(x, y, 'K');
  p['9-cog-yamac'] = svg(420, 300, ring(190, 150, 170, 130), ring(222, 150, 128, 104), ring(253, 150, 86, 76), ring(284, 150, 44, 46), el('path', { d: 'M284 138l12 20h-24z', fill: YELLOW }), text(46, 150, 100, { stroke: SLATE, 'stroke-width': 8, 'paint-order': 'stroke' }), text(118, 150, 200, { stroke: SLATE, 'stroke-width': 8, 'paint-order': 'stroke' }), text(182, 150, 300, { stroke: SLATE, 'stroke-width': 8, 'paint-order': 'stroke' }), north(396, 14));
  p['9-cog-yukselti'] = svg(420, 300, ring(200, 150, 190, 136), ring(200, 150, 142, 100), ring(200, 150, 94, 66), ring(200, 150, 46, 32), text(200, 286, '200 m', { stroke: SLATE, 'stroke-width': 10, 'paint-order': 'stroke', ...TY }), dot(294, 150, { r: 8 }), text(316, 150, 'K', TY));
}
p['9-cog-olcek'] = svg(400, 230, grid(400, 160, 40), dot(80, 80, { r: 8 }), dot(320, 80, { r: 8 }), line(80, 80, 320, 80, { stroke: YELLOW, 'stroke-dasharray': '8 9' }), text(80, 54, 'A'), text(320, 54, 'B'), box(160, 176, 40, 12, { fill: CHALK }), box(200, 176, 40, 12), text(160, 206, 0), text(240, 206, '10 km'));
const climate = (temp: number[], rain: number[], top: number) => {
  const L = 48, R = 372, B = 270, T = 44, w = (R - L) / 12, months = 'OŞMNMHTAEEKA';
  const y = (v: number, max: number) => B - (v / max) * (B - T);
  return svg(420, 304, [0, 1, 2, 3].map((i) => { const v = i * 10; return line(L, y(v, 30), R, y(v, 30), { stroke: GRID, 'stroke-width': 2 }) + text(L - 8, y(v, 30), v, { 'text-anchor': 'end', ...TY }) + text(R + 6, y(v, 30), (top / 3) * i, { 'text-anchor': 'start', ...TM }); }).join(''),
    rain.map((v, i) => el('rect', { x: L + i * w + 4, y: y(v, top), width: w - 8, height: B - y(v, top), fill: MINT })).join(''), line(L, B, R, B),
    smooth(temp.map((v, i) => [L + (i + 0.5) * w, y(v, 30)]), { stroke: SLATE, 'stroke-width': 10 }), smooth(temp.map((v, i) => [L + (i + 0.5) * w, y(v, 30)]), Y5), [...months].map((m, i) => text(L + (i + 0.5) * w, B + 18, m)).join(''), text(2, 12, 'Sıcaklık (°C)', { 'text-anchor': 'start', ...TY }), text(418, 12, 'Yağış (mm)', { 'text-anchor': 'end', ...TM }));
};
p['9-cog-grafik-1'] = climate([10, 11, 13, 16, 21, 25, 28, 28, 25, 20, 15, 11], [230, 150, 100, 50, 30, 10, 5, 5, 15, 70, 130, 260], 300);
p['9-cog-grafik-2'] = climate([26, 26, 27, 27, 26, 26, 26, 26, 27, 27, 27, 26], [250, 240, 270, 280, 240, 180, 160, 170, 190, 220, 240, 260], 300);
p['9-cog-meltem'] = svg(420, 270, water('M200 200H414V262H200Z'), path('M6 262V170H150L200 200V262Z', { fill: '#7a5c3a' }), dot(330, 44, { r: 22 }), Array.from({ length: 8 }, (_, i) => line(330 + 30 * Math.cos(i * 0.785), 44 + 30 * Math.sin(i * 0.785), 330 + 40 * Math.cos(i * 0.785), 44 + 40 * Math.sin(i * 0.785), { stroke: YELLOW })).join(''), text(78, 236, 'Kara 35 °C'), text(320, 236, 'Deniz 24 °C'), text(78, 140, 'Alçak basınç'), text(318, 140, 'Yüksek basınç'), text(196, 90, '?', { ...TY, 'font-size': 44 }));
{
  const q = [[4, 20.9], [22, 35.6], [40, 56.5], [58, 73.7]];
  const c = chart(420, 310, { name: '', max: 72, ticks: [[4, '1950'], [22, '1970'], [40, '1990'], [58, '2010']] }, { name: 'Nüfus (milyon)', max: 80, ticks: [20, 40, 60, 80] });
  p['9-cog-nufus'] = svg(420, 310, c.g, through(q.map(([a, b]) => [c.X(a), c.Y(b)]), Y5), q.map(([a, b], i) => dot(c.X(a), c.Y(b)) + text(c.X(a) + (i ? -8 : 12), c.Y(b) - 22, [21, 36, 56, 74][i])).join(''));
}
const pyramid = (cx: number, half: number[], bottom: number, h: number, u: number) => half.map((v, i) => el('rect', { x: cx - v * u, y: bottom - (i + 1) * h, width: v * u, height: h - 3, fill: YELLOW }) + el('rect', { x: cx + 2, y: bottom - (i + 1) * h, width: v * u, height: h - 3, fill: MINT })).join('');
p['9-cog-piramit-1'] = svg(400, 300, pyramid(220, [15, 12.5, 10.5, 8.5, 6.8, 5, 3.4, 2, 0.9], 250, 25, 10), ['0–9', '20–29', '40–49', '60–69', '80+'].map((s, i) => text(62, 250 - 12 - i * 50, s, { 'text-anchor': 'end', 'font-size': 20 })).join(''), text(140, 272, 'Erkek', TY), text(300, 272, 'Kadın', TM), text(32, 12, 'Yaş'));
p['9-cog-piramit-2'] = svg(420, 280, pyramid(92, [10, 8.6, 7.2, 6, 4.6, 3.3, 2.2, 1.2, 0.5], 230, 23, 8), pyramid(338, [4, 4.6, 5.4, 6.2, 7.2, 7.4, 6.6, 5.2, 3.6], 230, 23, 8), text(92, 252, 'K ülkesi'), text(338, 252, 'L ülkesi'), text(202, 40, 'Yaşlılar', { 'font-size': 20 }), text(236, 218, 'Çocuklar', { 'font-size': 20 }));
p['9-cog-afet'] = svg(420, 300, [[105, 50, 'Zarar azaltma'], [315, 50, 'Hazırlık'], [315, 220, 'Müdahale'], [105, 220, '?']].map(([x, y, s]) => box(+x - 88, +y - 32, 176, 64, { rx: 12, ...(s === '?' ? { stroke: YELLOW } : {}) }) + text(+x, +y, s, s === '?' ? { ...TY, 'font-size': 34 } : {})).join(''), arrow(196, 50, 224, 50), arrow(315, 84, 315, 186), arrow(224, 220, 196, 220), arrow(105, 186, 105, 84), text(262, 135, 'AFET', { fill: CORAL, 'font-size': 26 }));
{
  const bar = (y: number, name: string, parts: number[]) => { let x = 60; return text(30, y + 30, name) + parts.map((v, i) => { const w = v * 3.4, out = box(x, y, w, 60, { fill: [YELLOW, SLATE, MINT][i], 'stroke-width': 2 }) + (v > 5 ? text(x + w / 2, y + 30, `%${v}`, { fill: i === 1 ? CHALK : '#16332a' }) : ''); x += w; return out; }).join(''); };
  p['9-cog-sektor'] = svg(420, 250, bar(56, 'K', [58, 14, 28]), bar(140, 'L', [3, 24, 73]), [['Tarım', YELLOW, 60], ['Sanayi', SLATE, 170], ['Hizmet', MINT, 290]].map(([s, f, x]) => box(+x, 14, 20, 20, { fill: f, 'stroke-width': 2 }) + text(+x + 28, 24, s, { 'text-anchor': 'start' })).join(''));
}

// ---------- Biyoloji
{
  const c = chart(420, 310, { name: 'Sıcaklık (°C)', max: 66, ticks: [[10, '10'], [20, '20'], [37, '37'], [55, '55']] }, { name: 'Tepkime hızı', max: 10, ticks: [] });
  p['9-biy-enzim-isi'] = svg(420, 310, c.g, smooth([[0, 0.7], [10, 2], [20, 4.4], [30, 7.8], [37, 9.3], [43, 7.2], [49, 2.6], [55, 0.2]].map(([a, b]) => [c.X(a), c.Y(b)]), Y5), line(c.X(37), c.Y(9.3), c.X(37), c.B, { stroke: GRID, 'stroke-dasharray': '6 8' }));
  const d = chart(420, 310, { name: 'pH', max: 14, ticks: [2, 4, 6, 8, 10, 12].map((n) => [n, `${n}`]) }, { name: 'Tepkime hızı', max: 10, ticks: [] });
  p['9-biy-enzim-ph'] = svg(420, 310, d.g, smooth([[0.2, 1], [1, 5.6], [2, 8.8], [3, 5.6], [4, 1.4], [5, 0.1]].map(([a, b]) => [d.X(a), d.Y(b)]), Y5), smooth([[5, 0.1], [6, 1.6], [7, 5.8], [8, 8.8], [9, 5.8], [10, 1.6], [11, 0.1]].map(([a, b]) => [d.X(a), d.Y(b)]), M5), text(d.X(3.4), d.Y(8.6), 'K', TY), text(d.X(9.4), d.Y(8.6), 'L', TM));
}
p['9-biy-dna'] = svg(400, 230, line(20, 40, 380, 40, { 'stroke-width': 8 }), line(20, 190, 380, 190, { 'stroke-width': 8 }), ['A', 'T', 'G', 'C'].map((b, i) => box(38 + i * 88, 44, 60, 62, { fill: FILL }) + text(68 + i * 88, 74, b, { 'font-size': 30, ...TY }) + box(38 + i * 88, 124, 60, 62, { fill: SLATE, 'stroke-dasharray': '7 7' }) + text(68 + i * 88, 154, '?', { 'font-size': 30 })).join(''), text(60, 16, '1. zincir'), text(60, 214, '2. zincir'));
const mito = (x: number, y: number, turn = 0) => el('g', { transform: `translate(${x} ${y}) rotate(${turn})` }, el('ellipse', { cx: 0, cy: 0, rx: 38, ry: 20, fill: '#8c4a3a', stroke: CHALK, 'stroke-width': 3 }) + path('M-26 -8v14M-14 13v-16M-2 -16v18M10 14v-16M22 -10v14', { stroke: CORAL }));
const nucleus = (x: number, y: number, rad: number) => el('circle', { cx: x, cy: y, r: rad, fill: '#5b4a7a', stroke: CHALK, 'stroke-width': 3 }) + dot(x + rad / 4, y - rad / 5, { r: rad / 4, fill: '#a996cf' });
p['9-biy-hucre'] = svg(420, 300, el('ellipse', { cx: 210, cy: 150, rx: 190, ry: 134, fill: FILL, stroke: CHALK, 'stroke-width': 5 }), nucleus(200, 150, 48), mito(110, 210, 20), mito(310, 90, -20), path('M290 184q30 14 60 0M284 198q36 18 72 0M290 214q30 14 60 0M298 230q22 10 44 0', { stroke: YELLOW, 'stroke-width': 5 }), badge(180, 160, '1', 24), badge(128, 172, '2', 24), badge(368, 178, '3', 24), badge(62, 64, '4', 24));
const chloro = (x: number, y: number) => el('ellipse', { cx: x, cy: y, rx: 34, ry: 19, fill: '#4f9a4a', stroke: CHALK, 'stroke-width': 3 }) + [-16, 0, 16].map((d) => line(x + d, y - 8, x + d, y + 8, { stroke: '#c9f0b0', 'stroke-width': 6 })).join('');
p['9-biy-bitki'] = svg(420, 300, box(10, 10, 400, 280, { fill: SLATE, 'stroke-width': 9, stroke: '#8fbf6a', rx: 10 }), box(24, 24, 372, 252, { rx: 14 }), box(130, 60, 190, 130, { rx: 40, fill: '#3f7f8c' }), nucleus(80, 220, 36), chloro(200, 236), chloro(357, 120), chloro(80, 70), badge(28, 146, '1', 24), badge(254, 236, '2', 24), badge(225, 125, '3', 24), badge(70, 226, '4', 24));
p['9-biy-alyuvar'] = svg(420, 250, el('circle', { cx: 105, cy: 110, r: 74, fill: '#9c3f3f', stroke: CHALK, 'stroke-width': 3 }), poly([[315, 58], [330, 84], [360, 72], [352, 102], [378, 116], [350, 130], [356, 160], [328, 148], [312, 172], [298, 146], [268, 156], [278, 126], [254, 110], [282, 98], [274, 68], [302, 82]], { fill: '#9c3f3f' }), arrow(194, 110, 238, 110), text(105, 214, 'Önce'), text(315, 214, 'Sonra'));
p['9-biy-aktif'] = svg(420, 300, line(6, 126, 160, 126, { stroke: MINT, 'stroke-width': 16 }), line(260, 126, 414, 126, { stroke: MINT, 'stroke-width': 16 }), line(6, 160, 160, 160, { stroke: MINT, 'stroke-width': 16 }), line(260, 160, 414, 160, { stroke: MINT, 'stroke-width': 16 }), path('M176 104Q190 143 176 182H200V104ZM244 104Q230 143 244 182H220V104Z', { fill: '#8c4a3a' }), arrow(210, 226, 210, 74, { ...Y5, head: 20 }), [[40, 60], [80, 84], [120, 56], [60, 34], [150, 86], [280, 60], [320, 84], [350, 40], [390, 70], [300, 30], [250, 40]].map(([x, y]) => dot(x, y, { r: 9 })).join(''), [[60, 226], [330, 240]].map(([x, y]) => dot(x, y, { r: 9 })).join(''), text(66, 278, 'Hücre dışı'), text(360, 12, 'Hücre içi'), text(284, 208, 'ATP harcanır', { fill: CORAL }));
p['9-biy-torba'] = svg(400, 310, water('M50 70H350V290H50Z'), path('M50 30V290H350V30'), line(200, 6, 200, 100), path('M180 100H220L250 140V230Q200 270 150 230V140Z', { fill: '#7a5c3a', stroke: YELLOW }), [[180, 150], [215, 160], [190, 190], [225, 200], [170, 220], [205, 230]].map(([x, y]) => dot(x, y, { r: 7 })).join(''), text(300, 180, 'Saf su'), text(100, 130, 'Şekerli', TY), text(100, 154, 'su', TY));
p['9-biy-basamak'] = svg(400, 316, ['Âlem', 'Şube', 'Sınıf', 'Takım', '?', 'Cins', 'Tür'].map((s, i) => box(20 + i * 22, 6 + i * 44, 360 - i * 44, 38, s === '?' ? { stroke: YELLOW, fill: SLATE } : {}) + text(200, 25 + i * 44, s, s === '?' ? { ...TY, 'font-size': 28 } : {})).join(''));
p['9-biy-ust-alem'] = svg(420, 290, line(210, 280, 210, 230, { 'stroke-width': 6 }), through([[210, 230], [70, 60]], { 'stroke-width': 6 }), through([[210, 230], [280, 145], [350, 60]], { 'stroke-width': 6 }), line(280, 145, 210, 60, { 'stroke-width': 6 }), dot(210, 230, { r: 9 }), dot(280, 145, { r: 9 }), text(64, 34, 'Bakteriler', TY), text(210, 34, 'Arkeler', TY), text(352, 34, 'Ökaryotlar', TY), text(120, 262, 'Ortak ata'), line(168, 256, 200, 238));
