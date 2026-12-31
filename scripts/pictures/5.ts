// Pictures of the grade 5 questions; the questions are at the end of scripts/own/5-*.txt ("! <name> | <what the picture shows>").
import { map, place, water } from './9.ts';
import { arrow, badge, box, chart, CHALK, CORAL, dot, el, FILL, line, MINT, path, poly, SLATE, svg, text, through, YELLOW } from './draw.ts';
import { arc, battery, big, BLUE, both, BROWN, C5, cell, cells, DASH, disc, EARTH, F4, flow, GREEN, GREY, INK, lamp, M5, oval, range, RED, ring, slice, scale, solid, TC, thermometer, TI, time, TM, TY, W4, WATER, Y5 } from './kit.ts';

export const pictures: Record<string, string> = {};
const p = pictures;
const KLMN = ['K', 'L', 'M', 'N'];

// ---------- Matematik
p['5-mat-kesir-1'] = svg(420, 140, range(8).map((i) => box(18 + i * 48, 30, 48, 80, { fill: i < 3 ? YELLOW : FILL })).join(''));
p['5-mat-kesir-2'] = svg(400, 290, range(6).map((i) => slice(200, 145, 130, i / 6, (i + 1) / 6, i < 4 ? YELLOW : FILL)).join(''), ring(200, 145, 131));
p['5-mat-kesir-3'] = svg(420, 220, [0, 1].map((k) => range(4).map((i) => slice(108 + k * 204, 110, 90, i / 4, (i + 1) / 4, k === 0 || i < 3 ? YELLOW : FILL)).join('') + ring(108 + k * 204, 110, 91)).join(''));
p['5-mat-kesir-4'] = svg(420, 140, line(30, 80, 390, 80, W4), range(6).map((i) => line(40 + i * 68, i % 5 ? 70 : 62, 40 + i * 68, i % 5 ? 90 : 98, W4)).join(''), text(40, 120, 0), text(380, 120, 1), dot(40 + 3 * 68, 80, { r: 9 }), text(40 + 3 * 68, 42, 'K', big(TY)));
p['5-mat-kesir-5'] = svg(420, 220, text(24, 60, 'K', big(TY)), text(24, 160, 'L', big(TY)), range(2).map((i) => box(50 + i * 180, 30, 180, 60, { fill: i < 1 ? YELLOW : FILL })).join(''), range(4).map((i) => box(50 + i * 90, 130, 90, 60, { fill: i < 2 ? YELLOW : FILL })).join(''));
p['5-mat-ondalik'] = svg(400, 320, cells(50, 10, 10, 10, 30, (c, r) => (r * 10 + c < 35 ? YELLOW : FILL), { stroke: SLATE }));
p['5-mat-basamak'] = svg(420, 180, ['Milyonlar', 'Binler', 'Birler'].map((s, i) => box([6, 120, 268][i], 20, [114, 148, 146][i], 50, { fill: SLATE, 'stroke-width': 2 }) + text([63, 194, 341][i], 45, s)).join(''), ['4', '050', '302'].map((s, i) => box([6, 120, 268][i], 70, [114, 148, 146][i], 80, { 'stroke-width': 2 }) + [...s].map((d, k) => text([63, 194, 341][i] + (k - (s.length - 1) / 2) * 44, 112, d, { ...TY, 'font-size': 36 })).join('')).join(''));
p['5-mat-esitlik'] = scale([['7'], ['5']], [['?'], ['4']]);
p['5-mat-islem'] = svg(420, 190, [0, 1, 2].map((k) => box(12 + k * 104, 40, 92, 92, {}) + range(4).map((i) => dot(38 + k * 104 + (i % 2) * 40, 66 + Math.floor(i / 2) * 40, { r: 14, fill: RED })).join('')).join(''), dot(350, 86, { r: 14, fill: RED }), dot(390, 86, { r: 14, fill: RED }), text(160, 160, '3 kutu elma'), text(368, 160, '2 elma'));
{
  const sq = (x: number, n: number) => range(n).map((i) => path(`M${x + i * 40} 60h40v40h-40Z`, Y5) ).join('') + range(n + 1).flatMap((i) => [dot(x + i * 40, 60, { r: 4, fill: CORAL }), dot(x + i * 40, 100, { r: 4, fill: CORAL })]).join('');
  p['5-mat-oruntu'] = svg(420, 170, sq(20, 1), sq(110, 2), sq(250, 3), text(42, 134, '1. adım'), text(150, 134, '2. adım'), text(310, 134, '3. adım'));
}
p['5-mat-algoritma'] = flow(['Başla: 6', '3 ile çarp', '4 çıkar', '?']);
{
  const at = (g: number, r: number) => [200 + r * Math.cos((g * Math.PI) / 180), 220 - r * Math.sin((g * Math.PI) / 180)];
  p['5-mat-iletki'] = svg(400, 270, path('M30 220A170 170 0 0 1 370 220Z', F4), range(19).map((i) => line(...(at(i * 10, 170) as [number, number]), ...(at(i * 10, i % 3 ? 158 : 150) as [number, number]), { 'stroke-width': 2 })).join(''), range(7).map((i) => text(...(at(i * 30, 128) as [number, number]), i * 30, i === 0 || i === 6 ? { y: 208 } : {})).join('').replace(/ y="[\d.]+"([^>]*) y="208"/g, ' y="208"$1'), line(200, 220, 390, 220, Y5), line(200, 220, ...(at(50, 200) as [number, number]), Y5), dot(200, 220), arc(200, 220, 44, 0, 50));
}
p['5-mat-kesisen'] = svg(420, 240, line(20, 120, 400, 120, W4), line(210 - 120 / Math.tan(0.698) , 220 + 20 - 20, 210 + 110 / Math.tan(0.698), 10, W4).replace(/y1="[\d.]+"/, 'y1="220"'), arc(210, 120, 54, 0, 40), arc(210, 120, 34, 40, 180, { stroke: MINT }), text(290, 96, '40°', big(TY)), text(166, 72, 'x', big(TM)));
p['5-mat-tumler'] = svg(400, 280, line(60, 240, 360, 240, W4), line(60, 240, 60, 20, W4), line(60, 240, 60 + 270 * Math.cos(0.611), 240 - 270 * Math.sin(0.611), Y5), path('M60 216h24v24'), arc(60, 240, 80, 0, 35), arc(60, 240, 60, 35, 90, { stroke: MINT }), text(172, 208, '35°', big(TY)), text(110, 150, 'x', big(TM)));
p['5-mat-cokgen'] = svg(420, 280, poly([[40, 120], [104, 20], [168, 120]], F4), poly([[260, 70], [290, 20], [350, 20], [380, 70], [350, 120], [290, 120]], F4), path('M40 250A64 64 0 0 1 168 250Z', F4), poly([[262, 250], [286, 176], [366, 190], [380, 250]], F4), text(104, 90, 'K', big()), text(320, 70, 'L', big()), text(104, 226, 'M', big()), text(322, 222, 'N', big()));
p['5-mat-ucgen'] = svg(400, 290, poly([[110, 240], [290, 240], [200, 20]], W4), text(116, 124, '6 cm', big(TY)), text(286, 124, '6 cm', big(TY)), text(200, 268, '4 cm', big(TY)));
{
  const h = range(6).map((i) => [200 + 120 * Math.cos((i * Math.PI) / 3 - Math.PI / 2 - Math.PI / 6), 150 + 120 * Math.sin((i * Math.PI) / 3 - Math.PI / 2 - Math.PI / 6)]);
  p['5-mat-kosegen'] = svg(400, 300, poly(h, F4), line(h[0][0], h[0][1], h[2][0], h[2][1], { ...Y5, ...DASH }), dot(h[0][0], h[0][1], { r: 9 }), text(h[0][0] - 18, h[0][1] - 18, 'A', big(TY)));
}
p['5-mat-cember'] = svg(420, 270, ring(160, 135, 110), ring(260, 135, 110), poly([[160, 135], [210, 37], [260, 135], [210, 233]], { ...Y5, fill: '#f0d58a33' }), dot(160, 135), dot(260, 135), text(136, 135, 'K', big()), text(284, 135, 'L', big()), text(210, 14, 'A', big()), text(210, 256, 'B', big()));
p['5-mat-dogru'] = svg(420, 270, line(20, 60, 400, 100, Y5), text(384, 72, 'd', big(TY)), line(20, 170, 400, 210, W4), text(384, 184, 'K', big()), line(150, 20, 124, 260, W4), text(104, 246, 'L', big()), line(240, 250, 350, 20, W4), text(222, 236, 'M', big()));
p['5-mat-cevre'] = svg(420, 300, cells(30, 16, 6, 4, 60), box(30, 16, 360, 240, { fill: 'none', stroke: YELLOW, 'stroke-width': 6 }), text(210, 280, 'Her karenin kenarı 1 birim'));
p['5-mat-alan'] = svg(420, 300, cells(60, 16, 5, 4, 60, (c, r) => (c > 2 && r < 2 ? 'none' : YELLOW)), text(210, 280, 'Her kare 1 birimkare'));
p['5-mat-bahce'] = svg(420, 260, box(40, 20, 300, 175, { ...F4, stroke: YELLOW, 'stroke-width': 6 }), text(190, 224, '12 m', big(TY)), text(378, 108, '7 m', big(TY)), text(190, 108, 'Bahçe', big()));
{
  const c = chart(420, 310, { name: 'Meyve', max: 4, ticks: ['Elma', 'Muz', 'Kiraz', 'Çilek'].map((s, i) => [i + 0.5, s]) }, { name: 'Öğrenci sayısı', max: 11, ticks: [0, 2, 4, 6, 8, 10] });
  p['5-mat-sutun'] = svg(420, 310, c.g, [6, 4, 3, 10].map((v, i) => box(c.X(i + 0.5) - 26, c.Y(v), 52, c.B - c.Y(v), { fill: [RED, YELLOW, CORAL, GREEN][i] })).join(''));
  const bag = (balls: string[]) => path('M120 60Q70 120 70 190Q70 280 200 280Q330 280 330 190Q330 120 280 60Z', F4) + line(116, 56, 284, 56, { stroke: BROWN, 'stroke-width': 12 }) + balls.map((f, i) => dot([130, 178, 226, 274, 112, 160, 208, 256, 296, 154, 202, 250][i], [132, 132, 132, 132, 182, 182, 182, 182, 190, 234, 234, 234][i], { r: 21, fill: f, stroke: INK, 'stroke-width': 2 })).join('');
  p['5-mat-torba-1'] = svg(400, 290, bag([RED, RED, YELLOW, RED, RED, BLUE, RED, YELLOW, RED, RED, YELLOW, RED]));
  p['5-mat-torba-2'] = svg(400, 290, bag(range(8).map(() => GREEN)));
}

// ---------- Fen Bilimleri
{
  const moon = (x: number, y: number, s: string, tx: number, ty: number) => dot(x, y, { r: 17, fill: '#3a4a52', stroke: CHALK, 'stroke-width': 2 }) + path(`M${x} ${y - 17}A17 17 0 0 0 ${x} ${y + 17}Z`, { fill: '#f4f1e8', stroke: 'none' }) + text(tx, ty, s, big(TY));
  p['5-fen-ay-1'] = svg(420, 300, range(5).map((i) => arrow(12, 70 + i * 40, 66, 70 + i * 40, { stroke: YELLOW, 'stroke-width': 4 })).join(''), text(70, 36, 'Güneş ışığı', TY), ring(270, 150, 108, DASH), disc(270, 150, 36, BLUE), text(270, 150, 'Dünya', TI), moon(162, 150, 'K', 126, 150), moon(270, 42, 'N', 306, 28), moon(378, 150, 'M', 408, 150), moon(270, 258, 'L', 306, 276));
  p['5-fen-ay-2'] = svg(400, 260, dot(200, 130, { r: 100, fill: '#3a4a52', stroke: CHALK, 'stroke-width': 3 }), path('M200 30A100 100 0 0 1 200 230Z', { fill: '#f4f1e8', stroke: 'none' }));
  p['5-fen-boyut'] = svg(420, 270, dot(130, 130, { r: 118 }), disc(300, 130, 30, BLUE), disc(384, 130, 12, '#c9d3d6'), text(130, 130, 'K', { ...TI, 'font-size': 32 }), text(300, 130, 'L', big(TI)), text(384, 100, 'M', big(TY)));
  p['5-fen-dolanma'] = svg(420, 300, oval(200, 150, 186, 120, DASH), dot(200, 150, { r: 46 }), text(200, 150, 'Güneş', TI), disc(330, 236, 24, BLUE), text(252, 288, 'Dünya'), line(284, 276, 312, 254), ring(330, 236, 46, DASH), disc(374, 222, 9, '#c9d3d6'), text(402, 222, 'Ay'), arrow(66, 66, 50, 82, { ...W4, head: 18 }));
  const sun = (x: number, spot: number, s: string) => dot(x, 110, { r: 84 }) + oval(x + spot, 104, spot ? 8 : 13, 11, { fill: INK, stroke: 'none' }) + oval(x + spot * 0.86, 126, 7, 6, { fill: INK, stroke: 'none' }) + text(x, 216, s);
  p['5-fen-leke'] = svg(420, 240, sun(100, -50, 'Pazartesi'), sun(320, 44, 'Bir hafta sonra'), arrow(192, 110, 228, 110, W4));
}
p['5-fen-dinamometre'] = svg(400, 330, line(110, 16, 290, 16, { 'stroke-width': 8 }), box(166, 34, 68, 200, { rx: 10 }), line(200, 16, 200, 34, W4), range(6).map((i) => line(170, 60 + i * 30, 190, 60 + i * 30) + text(146, 60 + i * 30, i * 2)).join(''), text(146, 34, 'N', TY), line(178, 150, 230, 150, { ...Y5, 'stroke-width': 7 }), line(210, 60, 210, 150, { stroke: MINT, 'stroke-width': 4, ...DASH }), line(200, 234, 200, 262, W4), box(164, 262, 72, 58, { fill: EARTH }));
p['5-fen-terazi'] = svg(420, 270, line(80, 70, 340, 70, { 'stroke-width': 8 }), line(210, 60, 210, 240, { 'stroke-width': 9 }), line(140, 244, 280, 244, { 'stroke-width': 11 }), dot(210, 62, { r: 11 }), [80, 340].map((x) => path(`M${x} 70L${x - 48} 170M${x} 70L${x + 48} 170`) + path(`M${x - 60} 170Q${x} 212 ${x + 60} 170Z`, F4)).join(''), dot(80, 146, { r: 26, fill: RED }), line(80, 120, 88, 110, { stroke: GREEN, 'stroke-width': 5 }), box(312, 130, 56, 40, { fill: GREY }), text(340, 151, '200 g', { ...TI, 'font-size': 20 }));
{
  const road = (y: number, s: string, f: string, d: number, t: string) => box(20, y, 380, 16, { fill: f, 'stroke-width': 2 }) + box(24, y - 32, 50, 20, { rx: 6, fill: RED }) + dot(36, y - 8, { r: 7, fill: CHALK }) + dot(62, y - 8, { r: 7, fill: CHALK }) + arrow(84, y - 18, 84 + d, y - 18, Y5) + text(84 + d + 22, y - 18, s, big(TY)) + (t ? '' : '');
  p['5-fen-surtunme'] = svg(420, 270, road(60, 'K', '#cfe6ee', 270, 'buz'), road(150, 'L', '#777f86', 150, 'asfalt'), road(240, 'M', '#b9685a', 60, 'halı'));
}
{
  p['5-fen-hucre'] = svg(420, 280, box(40, 24, 300, 232, { fill: '#4f9a4a', stroke: '#a7d88f', 'stroke-width': 12, rx: 18 }), box(54, 38, 272, 204, { fill: '#cfe3b0', stroke: INK, 'stroke-width': 3, rx: 12 }), dot(120, 100, { r: 34, fill: '#7b5a9c', stroke: INK, 'stroke-width': 3 }), box(170, 110, 130, 104, { rx: 30, fill: '#9fd0e0', stroke: INK }), [[90, 190], [130, 214], [220, 74], [280, 78]].map(([x, y]) => oval(x, y, 19, 11, { fill: '#3c7a45', stroke: INK })).join(''), ([['1', 384, 50, 342, 60], ['2', 384, 110, 326, 100], ['3', 384, 180, 270, 166]] as const).map(([s, x, y, a, b]) => line(x, y, a, b, { stroke: s === '1' ? CHALK : INK, 'stroke-width': 3 }) + line(x, y, 346, y + ((b - y) * (x - 346)) / (x - a), {}) + badge(x, y, s, 22)).join(''), badge(120, 100, '4', 22));
  p['5-fen-sistem'] = flow(['Hücre', '?', 'Organ', 'Sistem', 'Organizma'], 220);
  const bone = (x1: number, y1: number, x2: number, y2: number) => line(x1, y1, x2, y2, { 'stroke-width': 26 }) + [[x1, y1], [x2, y2]].map(([x, y]) => dot(x - 10, y, { r: 17, fill: CHALK }) + dot(x + 10, y, { r: 17, fill: CHALK })).join('');
  p['5-fen-eklem'] = svg(400, 320, path('M150 10Q140 90 156 160Q140 240 158 314H250Q262 240 250 160Q268 90 262 10Z', { fill: '#c98f6a' }), bone(206, 24, 206, 128), bone(206, 186, 206, 296), oval(206, 157, 44, 20, { fill: '#8fc1d6', stroke: INK }), line(250, 157, 312, 157, { stroke: YELLOW }), text(332, 157, 'K', big(TY)));
}
{
  const card = (x: number, y: number) => box(x, y, 16, 190, { fill: BROWN }) + dot(x + 8, y + 95, { r: 9, fill: SLATE });
  p['5-fen-karton'] = svg(420, 260, card(130, 30), card(210, 66), card(290, 30), box(24, 126, 26, 100, { fill: '#f4f1e8' }), path('M37 124Q22 104 37 84Q52 104 37 124Z', { fill: YELLOW, stroke: CORAL }), arrow(56, 125, 128, 125, Y5), arrow(150, 125, 206, 125, Y5), oval(380, 125, 26, 15, { fill: CHALK }), dot(376, 125, { r: 8, fill: INK }), text(380, 166, 'Göz'), text(40, 246, 'Mum'));
  const pane = (y: number, s: string, f: string, n: number) => dot(40, y, { r: 20 }) + [-18, 0, 18].map((d) => arrow(68, y + d, 176, y + d, { stroke: YELLOW, 'stroke-width': 4 })).join('') + box(184, y - 36, 24, 72, { fill: f }) + (n === 3 ? [-18, 0, 18].map((d) => arrow(214, y + d, 330, y + d, { stroke: YELLOW, 'stroke-width': 4 })).join('') : n ? arrow(214, y, 300, y - 16, { stroke: YELLOW, 'stroke-width': 2 }) + arrow(214, y, 300, y + 16, { stroke: YELLOW, 'stroke-width': 2 }) : '') + text(376, y, s, big(TY));
  p['5-fen-gecirgen'] = svg(420, 280, pane(46, 'K', '#cfe6ee55', 3), pane(140, 'L', '#cfe6eeaa', 1), pane(234, 'M', EARTH, 0));
  p['5-fen-golge-1'] = svg(420, 290, box(394, 10, 16, 270, { fill: '#f4f1e8' }), box(382, 34, 12, 222, { fill: INK, stroke: 'none' }), dot(40, 145, { r: 22 }), line(40, 145, 382, 34, { stroke: YELLOW, ...DASH }), line(40, 145, 382, 256, { stroke: YELLOW, ...DASH }), disc(190, 145, 50, RED), text(40, 186, 'Işık'), text(190, 222, 'Top'), text(336, 145, 'Gölge'));
  p['5-fen-golge-2'] = svg(420, 270, line(10, 240, 410, 240, { stroke: GREEN, 'stroke-width': 6 }), arc(210, 240, 190, 20, 160, { ...DASH, stroke: CHALK, 'stroke-width': 2 }), line(210, 238, 210, 150, { stroke: BROWN, 'stroke-width': 12 }), ([['K', 30, 176], ['L', 210, 50], ['M', 390, 176]] as const).map(([s, x, y]) => dot(x, y, { r: 24 }) + text(x, y, s, big(TI))).join(''), text(260, 196, 'Direk'));
}
{
  const jar = (x: number, pts: number[][], s: string) => path(`M${x} 30V190H${x + 116}V30`, W4) + pts.map(([a, b]) => dot(x + a, b, { r: 10, stroke: INK, 'stroke-width': 1 })).join('') + text(x + 58, 222, s, big(TY));
  p['5-fen-tanecik'] = svg(420, 250, jar(14, range(20).map((i) => [16 + (i % 5) * 21, 179 - Math.floor(i / 5) * 21]), 'K'), jar(152, [[14, 178], [40, 176], [64, 179], [90, 176], [104, 156], [24, 154], [52, 152], [78, 154], [14, 132], [40, 130], [66, 130], [94, 132]], 'L'), jar(290, [[20, 60], [84, 48], [54, 98], [100, 120], [22, 140], [70, 160]], 'M'));
  p['5-fen-termometre'] = svg(400, 330, thermometer(200, 14, 260, 0.7 * 0.92 + 0.04), range(6).map((i) => { const y = 14 + 260 * (1 - 0.04 - i * 0.184); return line(216, y, 238, y) + text(264, y, i * 10); }).join(''), range(5).map((i) => { const y = 14 + 260 * (1 - 0.04 - (i + 0.5) * 0.184); return line(216, y, 228, y); }).join(''), text(304, 30, '°C', big(TY)));
  const cup = (x: number, y: number, w: number, h: number, top: number, f: string, t: string) => box(x + 2, y + top, w - 4, h - top, { fill: f, stroke: 'none' }) + path(`M${x} ${y}V${y + h}H${x + w}V${y}`, W4) + text(x + w / 2, y + (h + top) / 2, t, big());
  p['5-fen-karisim'] = svg(420, 290, cup(20, 10, 110, 110, 40, '#b9685a', '80 °C'), cup(290, 10, 110, 110, 40, WATER, '20 °C'), cup(145, 150, 130, 130, 30, '#7d7086', '? °C'), arrow(120, 134, 150, 164, W4), arrow(300, 134, 270, 164, W4), text(210, 60, 'Eşit miktarda'), text(210, 86, 'su'));
  p['5-fen-hal'] = svg(420, 200, [0, 1, 2, 3].map((i) => box(20 + (i % 2) * 44, 64 + Math.floor(i / 2) * 44, 42, 42, { fill: '#cfe6ee', stroke: INK })).join(''), text(64, 176, 'Buz'), path('M210 50Q180 96 180 118A30 30 0 0 0 240 118Q240 96 210 50Z', { fill: BLUE }), text(210, 176, 'Su'), [336, 362, 388].map((x) => path(`M${x} 146Q${x - 16} 124 ${x} 104T${x} 60`, W4)).join(''), text(362, 176, 'Su buharı'), arrow(118, 104, 170, 104, Y5), text(142, 74, 'K', big(TY)), arrow(254, 104, 312, 104, M5), text(282, 74, 'L', big(TM)));
  const spoon = (x: number, f: string, s: string, t: string) => line(x, 230, x + 22, 62, { stroke: f, 'stroke-width': 11 }) + dot(x + 22, 56, { r: 10 }) + text(x + 24, 26, s, big(TY)) + (t ? '' : '');
  p['5-fen-kasik'] = svg(420, 290, water('M70 150H350V270H70Z'), spoon(120, GREY, 'K', 'metal'), spoon(200, BROWN, 'L', 'tahta'), spoon(280, RED, 'M', 'plastik'), path('M66 110V272H354V110', W4), text(210, 252, 'Sıcak su'), text(386, 60, 'Yağ', TY));
  p['5-fen-cam'] = svg(420, 260, box(150, 20, 22, 210, { fill: '#cfe6ee' }), box(248, 20, 22, 210, { fill: '#cfe6ee' }), text(210, 125, 'Hava', TY), text(70, 60, 'Ev içi', TC), text(70, 88, '22 °C', TC), text(348, 60, 'Dışarı', { fill: BLUE }), text(348, 88, '2 °C', { fill: BLUE }), arrow(40, 160, 140, 160, C5), line(178, 160, 242, 160, { stroke: CORAL, ...DASH }), text(210, 246, 'Çift cam'));
}
{
  const loop = (y: number, x0: number, x1: number, h: number) => box(x0, y, x1 - x0, h, { fill: 'none', 'stroke-width': 4 });
  const gap = (x: number, y: number, w: number) => line(x - w, y, x + w, y, { stroke: SLATE, 'stroke-width': 12, 'stroke-linecap': 'butt' });
  p['5-fen-sembol'] = svg(420, 270, loop(60, 60, 360, 160), lamp(210, 60, 26), gap(210, 220, 8), battery(210, 220), line(360, 114, 360, 166, { stroke: SLATE, 'stroke-width': 12, 'stroke-linecap': 'butt' }), dot(360, 114, { fill: CHALK }), dot(360, 166, { fill: CHALK }), line(360, 166, 334, 122, W4), text(210, 18, 'K', big(TY)), text(210, 178, 'L', big(TY)), text(392, 140, 'M', big(TY)));
  p['5-fen-devre'] = svg(420, 270, loop(60, 60, 360, 160), lamp(210, 60, 26), gap(210, 220, 8), battery(210, 220), line(60, 110, 60, 170, { stroke: SLATE, 'stroke-width': 12, 'stroke-linecap': 'butt' }), dot(60, 110, { fill: CHALK }), dot(60, 170, { fill: CHALK }), line(60, 170, 104, 124, W4), text(136, 148, 'Anahtar'), text(210, 18, 'Lamba'), text(210, 256, 'Pil'));
  const c = (x: number, n: number, s: string) => loop(70, x, x + 116, 110) + lamp(x + 58, 70) + range(n).map((i) => { const bx = x + 58 + (i - (n - 1) / 2) * 32; return gap(bx, 180, 8) + battery(bx, 180); }).join('') + text(x + 58, 232, s, big(TY));
  p['5-fen-parlaklik'] = svg(420, 260, c(12, 1, 'K'), c(152, 2, 'L'), c(292, 3, 'M'));
  const item = (x: number, y: number, s: string, d: string) => box(x, y, 196, 120, { 'stroke-width': 2, rx: 8 }) + d + text(x + 98, y + 102, s);
  p['5-fen-donusum'] = svg(420, 270, item(8, 8, 'Cam şişe', path('M94 82V50L100 40V22H112V40L118 50V82Z', { fill: GREEN })), item(216, 8, 'Gazete', box(276, 24, 76, 56, { fill: '#f4f1e8' }) + [38, 50, 62].map((y) => line(286, y, 342, y, { stroke: INK, 'stroke-width': 3 })).join('')), item(8, 140, 'Muz kabuğu', path('M66 170Q80 214 128 206Q142 202 148 190Q112 196 88 164Z', { fill: YELLOW })), item(216, 140, 'Metal kutu', box(292, 156, 44, 58, { fill: GREY }) + oval(314, 156, 22, 7, { fill: '#c9d3d6' })));
}

// ---------- Sosyal Bilgiler
const compass = (x: number, y: number) => poly([[x, y - 34], [x + 9, y], [x - 9, y]], { fill: CORAL, stroke: 'none' }) + poly([[x, y + 34], [x + 9, y], [x - 9, y]], { fill: CHALK, stroke: 'none' }) + text(x, y - 48, 'K', { 'font-size': 24 });
p['5-sos-harita-komsu-1'] = map(badge(48, 22, 'I'), badge(552, 20, 'II'), badge(594, 130, 'III'), badge(410, 240, 'IV'));
p['5-sos-harita-komsu-2'] = map(badge(40, 40, 'K'), badge(552, 20, 'L'), badge(594, 130, 'M'), badge(556, 212, 'N'));
p['5-sos-harita-yon'] = map(place('I', 32.8, 39.9), place('II', 41.2, 39.9), compass(578, 66).replace(/>K</, '>Kuzey<'));
p['5-sos-harita-heyelan'] = map(oval(470, 72, 78, 26, { fill: '#e8837a66', stroke: CORAL, transform: 'rotate(-3 470 72)' }), text(470, 72, 'K', { 'font-size': 28 }));
p['5-sos-harita-catalhoyuk'] = map(place('I', 27.5, 38.6), place('II', 32.8, 37.65), place('III', 43.2, 38.6), place('IV', 36.2, 41.1));
p['5-sos-harita-gobeklitepe'] = map(place('I', 29, 41.1), place('II', 32.8, 39.9), place('III', 38.8, 37.35), place('IV', 41.3, 40.1));
p['5-sos-harita-irmak'] = map(through([[41.2, 39.9], [39.6, 39.6], [38.6, 38.9], [38.6, 38], [38, 37.4], [38, 36.85]].map(([l, a]) => [(l - 25.4) * 30.5, (42.5 - a) * 39.5]), { stroke: BLUE, 'stroke-width': 6 }), through([[39.4, 38.45], [40.2, 37.9], [41.2, 37.75], [42.2, 37.3], [42.6, 37]].map(([l, a]) => [(l - 25.4) * 30.5, (42.5 - a) * 39.5]), { stroke: BLUE, 'stroke-width': 6 }), text(378, 128, 'K', { 'font-size': 28, ...TY }), text(500, 160, 'L', { 'font-size': 28, ...TY }));
p['5-sos-miras'] = svg(420, 220, ([['Sümerler', 'Yazı'], ['Lidyalılar', '?'], ['Hititler', 'Anal (yıllık)']] as const).map(([a, b], i) => cell(10, 10 + i * 70, 170, 52, a) + arrow(186, 36 + i * 70, 232, 36 + i * 70, Y5) + cell(240, 10 + i * 70, 170, 52, b)).join(''));
p['5-sos-butce'] = svg(420, 270, text(210, 22, 'Haftalık harçlık: 500 TL', { ...TY, 'font-size': 24 }), ([['Yemek', '200 TL'], ['Ulaşım', '150 TL'], ['Kitap', '100 TL'], ['Biriken', '?']] as const).map(([a, b], i) => cell(40, 48 + i * 54, 170, 46, a) + cell(214, 48 + i * 54, 166, 46, b)).join(''));
p['5-sos-yangin'] = svg(400, 290, box(100, 120, 200, 150, { fill: '#f4f1e8' }), poly([[76, 124], [200, 30], [324, 124]], { fill: RED }), box(180, 200, 44, 70, { fill: BROWN }), [128, 238].map((x) => box(x, 144, 40, 40, { fill: INK }) + path(`M${x + 20} 182Q${x - 8} 160 ${x + 8} 136Q${x + 14} 146 ${x + 20} 116Q${x + 46} 146 ${x + 32} 176Z`, { fill: '#e8963a', stroke: CORAL })).join(''), line(20, 272, 380, 272, { stroke: GREEN, 'stroke-width': 6 }));
void [solid, time, C5, TM];
