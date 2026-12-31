// Pictures of the grade 6 questions; the questions are at the end of scripts/own/6-*.txt ("! <name> | <what the picture shows>").
import { map, place } from './9.ts';
import { arrow, badge, box, chart, CHALK, CORAL, dot, FILL, line, MINT, path, poly, SLATE, svg, text, through, YELLOW } from './draw.ts';
import { arc, battery, big, BLUE, body, both, BROWN, C5, cell, cells, DASH, disc, EARTH, F4, flow, GREEN, GREY, INK, lamp, mark, oval, range, RED, ring, scale, slice, TC, thermometer, TI, time, TM, TY, W4, WATER, Y5 } from './kit.ts';

export const pictures: Record<string, string> = {};
const p = pictures;

// ---------- Matematik
p['6-mat-carpan'] = svg(420, 290, cells(20, 20, 12, 1, 30, () => YELLOW, { stroke: SLATE }), cells(20, 76, 6, 2, 30, () => MINT, { stroke: SLATE }), cells(20, 164, 4, 3, 30, () => CORAL, { stroke: SLATE }), text(390, 72, '1 × 12').replace('x="390"', 'x="350"'), text(250, 106, '2 × 6'), text(190, 210, '3 × 4'));
p['6-mat-bolunebilme'] = svg(420, 120, ['4', '5', '?'].map((s, i) => cell(100 + i * 76, 24, 70, 74, s, {}, { 'font-size': 40 })).join(''));
{
  const node = (x: number, y: number, s: string, prime = 0) => dot(x, y, { r: 27, fill: prime ? YELLOW : FILL, stroke: CHALK, 'stroke-width': 3 }) + text(x, y, s, big(prime ? TI : s === '?' ? TY : {}));
  p['6-mat-agac'] = svg(400, 310, line(200, 40, 120, 115), line(200, 40, 280, 115), line(280, 115, 210, 195), line(280, 115, 340, 195), line(340, 195, 280, 270), line(340, 195, 370, 270), node(200, 36, '60'), node(120, 115, '2', 1), node(280, 115, '30'), node(210, 195, '2', 1), node(330, 195, '15'), node(276, 274, '3', 1), node(368, 274, '?', 0));
}
p['6-mat-ekok'] = svg(420, 200, text(20, 50, 'K', big(TY)), text(20, 120, 'L', big(TM)), range(3).map((i) => box(44 + i * 80, 28, 80, 44, { fill: YELLOW, stroke: SLATE }) + text(84 + i * 80, 50, '4 cm', TI)).join(''), range(2).map((i) => box(44 + i * 120, 98, 120, 44, { fill: MINT, stroke: SLATE }) + text(104 + i * 120, 120, '6 cm', TI)).join(''), line(284, 14, 284, 160, { stroke: CORAL, ...DASH }), text(284, 180, 'Uçlar burada buluşur', TC).replace('x="284"', 'x="270"'));
p['6-mat-ondalik'] = svg(420, 140, line(30, 80, 390, 80, W4), range(11).map((i) => line(40 + i * 34, i % 10 ? 70 : 62, 40 + i * 34, i % 10 ? 90 : 98, W4)).join(''), text(40, 120, 2), text(380, 120, 3), dot(40 + 7 * 34, 80, { r: 9 }), text(278, 42, 'K', big(TY)));
p['6-mat-bolme'] = svg(420, 270, [80, 210, 340].map((x) => range(5).map((i) => slice(x, 80, 58, i / 5, (i + 1) / 5, i ? FILL : YELLOW)).join('') + ring(x, 80, 59)).join(''), range(5).map((i) => dot(66 + i * 72, 190, { r: 13, fill: CHALK }) + path(`M${42 + i * 72} 236Q${66 + i * 72} 188 ${90 + i * 72} 236Z`, { fill: CHALK })).join(''), text(210, 256, '3 pide, 5 kişi'));
p['6-mat-yuzde-1'] = svg(420, 200, cells(20, 40, 10, 1, 38, (c) => (c < 4 ? YELLOW : FILL)), text(210, 20, '200 öğrenci', big()), both(22, 98, 170, 98, { stroke: YELLOW }), text(96, 128, 'Servisle gelenler', TY).replace('x="96"', 'x="112"'));
p['6-mat-yuzde-2'] = svg(420, 220, path('M50 60H270L370 120L270 180H50Z', { ...F4, stroke: YELLOW }), dot(322, 120, { r: 9, fill: SLATE }), text(160, 84, 'Çanta', big()), text(160, 156, '%25 indirim', { ...TC, 'font-size': 28 }), text(160, 120, '400 TL', big(TY)));
p['6-mat-cetvel'] = svg(420, 200, box(5, 100, 412, 70, { fill: '#d9b868', stroke: INK }), range(41).map((i) => line(20 + i * 9.5, 100, 20 + i * 9.5, i % 4 ? 114 : 126, { stroke: INK, 'stroke-width': 2 })).join('').replace(/stroke-width="2"/g, 'stroke-width="1.5"'), range(11).map((i) => text(20 + i * 38, 144, i, TI)).join(''), box(96, 58, 176, 26, { fill: RED }), poly([[272, 58], [305, 71], [272, 84]], { fill: '#f3e2b0' }), line(96, 58, 96, 100, { ...DASH }), line(305, 71, 305, 100, { ...DASH }), text(394, 186, 'cm', TY));
p['6-mat-denge'] = scale([['x'], ['x']], [['14']]);
p['6-mat-cevre'] = svg(420, 260, box(60, 40, 280, 150, { ...F4, stroke: YELLOW }), text(200, 218, 'a', { ...TY, 'font-size': 30 }), text(376, 115, '5 cm', big(TY)));
{
  const tri = (x: number, n: number) => range(n).map((i) => { const u = 20, X = x + i * u; return i % 2 ? poly([[X, 60], [X + 2 * u, 60], [X + u, 95]], Y5) : poly([[X, 95], [X + 2 * u, 95], [X + u, 60]], Y5); }).join('');
  p['6-mat-oruntu'] = svg(420, 160, tri(28, 1), tri(130, 2), tri(270, 3), text(48, 130, '1. adım'), text(160, 130, '2. adım'), text(310, 130, '3. adım'));
}
p['6-mat-algoritma'] = flow(['Bir sayı seç: n', '2 ile çarp', '5 ekle', '?']);
{
  const t = (65 * Math.PI) / 180, X = (y: number) => 200 + (110 - y) / Math.tan(t);
  const base = line(20, 90, 400, 90, W4) + line(20, 220, 400, 220, W4) + line(X(20), 20, X(290), 290, Y5) + text(388, 68, 'd₁') + text(388, 198, 'd₂');
  p['6-mat-paralel-1'] = svg(420, 310, base, arc(X(90), 90, 36, 0, 65), arc(X(220), 220, 36, 65, 180, { stroke: MINT }), text(X(90) + 66, 64, '65°', big(TY)), text(X(220) - 48, 184, 'x', big(TM)));
  p['6-mat-paralel-2'] = svg(420, 310, base, text(X(90) + 40, 66, '1', big(TY)), text(X(90) - 26, 66, '2', big(TY)), text(X(90) - 44, 114, '3', big(TY)), text(X(220) + 40, 196, '4', big(TM)));
}
p['6-mat-kosegen'] = svg(400, 300, poly([[60, 50], [340, 50], [340, 250], [60, 250]], F4), line(60, 50, 340, 250, Y5), line(60, 250, 340, 50, Y5), dot(200, 150), ([[130, 100], [270, 200], [130, 200], [270, 100]] as const).map(([x, y]) => line(x - 4, y - 11, x + 4, y + 11, { stroke: CORAL, 'stroke-width': 5 })).join(''));
p['6-mat-ucgen-aci'] = svg(420, 270, poly([[40, 230], [380, 230], [150, 40]], F4), text(92, 208, '60°', big(TY)), text(306, 208, '40°', big(TY)), text(158, 94, 'x', big(TM)));
p['6-mat-paralelkenar-aci'] = svg(420, 240, poly([[110, 40], [390, 40], [310, 200], [30, 200]], F4), text(82, 176, '65°', big(TY)), text(286, 176, 'x', big(TM)));
p['6-mat-ucgen-alan'] = svg(420, 270, poly([[40, 210], [380, 210], [150, 30]], F4), line(150, 30, 150, 210, { stroke: MINT, ...DASH, 'stroke-width': 4 }), path('M150 194h16v16'), text(192, 140, '5 cm', big(TM)), text(210, 240, '8 cm', big(TY)));
p['6-mat-paralelkenar-alan'] = svg(440, 260, poly([[110, 30], [390, 30], [310, 200], [30, 200]], F4), line(110, 30, 110, 200, { stroke: MINT, ...DASH, 'stroke-width': 4 }), path('M110 184h16v16'), text(152, 116, '6 cm', big(TM)), text(170, 232, '9 cm', big(TY)), text(398, 124, '7 cm', big()));
p['6-mat-bilesik'] = svg(420, 300, poly([[70, 30], [340, 30], [340, 125], [205, 125], [205, 250], [70, 250]], F4), text(205, 14, '8 m', big(TY)), text(34, 140, '7 m', big(TY)), text(374, 78, '3 m', big(TY)), text(137, 276, '4 m', big(TY)));
p['6-mat-teker'] = svg(420, 260, line(10, 220, 410, 220, W4), ring(100, 140, 80, { stroke: YELLOW, 'stroke-width': 8 }), range(4).map((i) => line(100 - 76 * Math.cos((i * Math.PI) / 4), 140 - 76 * Math.sin((i * Math.PI) / 4), 100 + 76 * Math.cos((i * Math.PI) / 4), 140 + 76 * Math.sin((i * Math.PI) / 4), { stroke: GREY })).join(''), line(20, 140, 180, 140, { stroke: MINT, 'stroke-width': 5 }), text(100, 30, 'Çap 50 cm', big(TM)), arrow(200, 140, 330, 140, W4), text(270, 112, '1 tam tur'));
p['6-mat-yay'] = svg(400, 310, ring(200, 155, 130, W4), line(200, 155, 330, 155, W4), line(200, 155, 200, 25, W4), arc(200, 155, 130, 0, 90, { 'stroke-width': 9 }), path('M200 133h22v22'), dot(200, 155), text(316, 44, 'A', big(TY)).replace(/>A</, '>?<'), text(256, 128, '90°', big(TY)));
p['6-mat-nokta'] = svg(420, 270, line(30, 220, 390, 220, W4), [3, 5, 2, 1].map((n, i) => text(80 + i * 86, 246, i) + range(n).map((k) => dot(80 + i * 86, 198 - k * 34, { r: 12 })).join('')).join(''), text(300, 40, 'Kardeş sayısı', TY));
p['6-mat-deney'] = svg(420, 290, poly([[168, 24], [252, 24], [240, 136], [180, 136]], { fill: RED }), oval(210, 24, 42, 10, { fill: SLATE }), cell(50, 160, 200, 46, 'Dik geldi'), cell(254, 160, 116, 46, '12'), cell(50, 212, 200, 46, 'Yan yattı'), cell(254, 212, 116, 46, '38'));
void [TC, TM];

// ---------- Fen Bilimleri
p['6-fen-gezegen'] = svg(420, 170, dot(-16, 90, { r: 62 }), ([[84, 10, '1', GREY], [140, 15, '2', '#e0b070'], [202, 16, '3', BLUE], [262, 12, '4', RED], [346, 36, '5', '#d9a070']] as const).map(([x, r, s, f]) => disc(x, 90, r, f) + text(x, 148, s, big(TY))).join(''), text(272, 24, 'Güneş’ten uzaklaşma sırası'));
{
  const rays = (x: number, w: number) => poly([[70, 150 - 60], [x, 150 - w], [x, 150 + w], [70, 150 + 60]], { fill: '#f0d58a22', stroke: 'none' });
  p['6-fen-gunes-tutulma'] = svg(420, 300, rays(330, 24), dot(60, 150, { r: 56 }), text(60, 150, 'Güneş', TI), disc(230, 150, 17, '#c9d3d6'), text(230, 112, 'K', big(TY)), disc(350, 150, 44, BLUE), text(350, 214, 'L', big(TY)), poly([[232, 133], [306, 146], [306, 154], [232, 167]], { fill: INK, stroke: 'none' }));
  p['6-fen-ay-tutulma'] = svg(420, 300, dot(60, 150, { r: 56 }), text(60, 150, 'Güneş', TI), poly([[222, 106], [410, 118], [410, 182], [222, 194]], { fill: '#0b1a15', stroke: 'none' }), disc(222, 150, 44, BLUE), text(222, 150, 'Dünya', TI), disc(354, 150, 17, '#b06a50'), text(354, 98, 'Ay'));
}
p['6-fen-bileske'] = svg(420, 200, line(8, 160, 412, 160, { 'stroke-width': 5 }), box(150, 70, 110, 88, { fill: EARTH }), arrow(262, 94, 400, 94, { ...Y5, head: 20 }), text(330, 68, '12 N', big(TY)), arrow(262, 138, 340, 138, { ...Y5, head: 20 }), text(376, 130, '5 N', big(TY)), arrow(148, 114, 46, 114, { ...C5, head: 20 }), text(92, 86, '9 N', big(TC)));
{
  const row = (y: number, s: string, l: number, r: number) => text(20, y + 24, s, big(TY)) + box(180, y, 70, 48, { fill: EARTH }) + arrow(178, y + 24, 178 - l * 14, y + 24, { ...C5, head: 18 }) + text(178 - l * 7, y - 2, `${l} N`, TC) + arrow(252, y + 24, 252 + r * 14, y + 24, { ...Y5, head: 18 }) + text(252 + r * 7, y - 2, `${r} N`, TY);
  p['6-fen-denge'] = svg(420, 280, row(24, 'K', 4, 8), row(116, 'L', 6, 6), row(208, 'M', 8, 5));
  const c = chart(420, 310, { name: 'Zaman (s)', max: 5, ticks: [0, 1, 2, 3, 4].map((v) => [v, v]) }, { name: 'Yol (m)', max: 45, ticks: [0, 10, 20, 30, 40] });
  p['6-fen-surat'] = svg(420, 310, c.g, line(c.X(0), c.Y(0), c.X(4), c.Y(40), Y5), range(4).map((i) => dot(c.X(i + 1), c.Y((i + 1) * 10), { r: 6 })).join(''));
}
p['6-fen-cicek'] = svg(420, 330, line(200, 220, 200, 326, { stroke: GREEN, 'stroke-width': 9 }), path('M200 226Q90 220 60 90Q160 90 200 226Z', { fill: '#e79ab4' }), path('M200 226Q310 220 340 90Q240 90 200 226Z', { fill: '#e79ab4' }), path('M200 232Q150 236 130 206Q170 204 200 232Z', { fill: GREEN }), path('M200 232Q250 236 270 206Q230 204 200 232Z', { fill: GREEN }), ([[-1], [1]] as const).map(([k]) => line(200 + k * 14, 210, 200 + k * 46, 96, { stroke: '#f3e2b0', 'stroke-width': 4 }) + oval(200 + k * 47, 84, 10, 17, { fill: YELLOW, stroke: INK })).join(''), path('M190 60H210V160Q230 180 222 206H178Q170 180 190 160Z', { fill: '#a9cf6a', stroke: INK }), mark(256, 84, 366, 40, 'K'), mark(200, 184, 30, 190, 'L'), mark(80, 116, 30, 60, 'M'), mark(256, 214, 366, 236, 'N'));
{
  const pot = (x: number, s: string, l: string[], grow: number) => text(x + 58, 14, s, big(TY)) + (grow ? path(`M${x + 58} 130Q${x + 54} 100 ${x + 58} 74`, { stroke: GREEN, 'stroke-width': 6 }) + oval(x + 42, 72, 17, 8, { fill: GREEN, stroke: INK }) + oval(x + 74, 72, 17, 8, { fill: GREEN, stroke: INK }) : '') + path(`M${x + 8} 120H${x + 108}L${x + 94} 190H${x + 22}Z`, { fill: '#b9685a' }) + l.map((t, i) => text(x + 58, 214 + i * 26, t)).join('');
  p['6-fen-cimlenme'] = svg(420, 260, pot(10, 'K', ['Su var', '22 °C'], 1), pot(152, 'L', ['Su yok', '22 °C'], 0), pot(294, 'M', ['Su var', '0 °C'], 0));
}
p['6-fen-kurbaga'] = svg(420, 200, cell(10, 20, 170, 54, 'Yumurta'), arrow(184, 47, 234, 47, Y5), cell(240, 20, 170, 54, '?'), arrow(325, 78, 325, 122, Y5), cell(240, 126, 170, 54, 'Genç kurbağa'), arrow(236, 153, 186, 153, Y5), cell(10, 126, 170, 54, 'Ergin kurbağa'));
p['6-fen-beyin'] = svg(420, 310, path('M110 170Q60 60 180 26Q320 10 340 110Q346 176 290 186L150 196Q120 196 110 170Z', { fill: '#e8a79c', stroke: INK }), [[130, 110, 176, 70, 214, 112], [200, 60, 250, 90, 236, 140], [270, 60, 300, 100, 280, 150], [150, 150, 190, 130, 220, 170]].map(([a, b, c, d, e, f]) => path(`M${a} ${b}Q${c} ${d} ${e} ${f}`, { stroke: '#a85c56', 'stroke-width': 4 })).join(''), oval(290, 206, 52, 32, { fill: '#d98a5a', stroke: INK }), path('M214 190Q236 230 226 300H250Q258 230 246 190Z', { fill: '#f3d08a', stroke: INK }), mark(150, 90, 40, 60, 'K'), mark(306, 210, 390, 236, 'L'), mark(238, 236, 130, 262, 'M'), mark(238, 288, 330, 292, 'N'));
p['6-fen-bezler'] = svg(400, 330, body(), dot(200, 58, { r: 8, fill: RED }), path('M182 92Q176 112 190 112Q200 102 210 112Q224 112 218 92Q200 104 182 92Z', { fill: RED }), path('M160 226Q200 206 246 214Q240 236 200 234Q176 244 160 226Z', { fill: '#e8b06a' }), [166, 234].map((x) => path(`M${x - 13} 194Q${x} 176 ${x + 13} 194Z`, { fill: RED })).join(''), mark(204, 58, 330, 40, 'K'), mark(214, 104, 330, 110, 'L'), mark(240, 190, 330, 176, 'M'), mark(226, 224, 330, 244, 'N'));
{
  const ray = (x: number, dx: number, y: number) => arrow(x, 24, x + 40, y, { ...Y5, 'stroke-width': 4 }) + arrow(x + 40, y, x + 40 + dx, 30, { stroke: MINT, 'stroke-width': 4 });
  p['6-fen-yansima-1'] = svg(420, 200, line(10, 130, 196, 130, { 'stroke-width': 6 }), [14, 54, 94].map((x) => ray(x, 40, 128)).join(''), through([[224, 130], [246, 116], [268, 136], [292, 118], [316, 134], [342, 114], [366, 136], [390, 120], [412, 132]], { 'stroke-width': 6 }), ray(216, -26, 118), ray(276, 40, 130), ray(326, -6, 122), text(104, 168, 'K', big(TY)), text(318, 168, 'L', big(TY)));
}
{
  const a = (40 * Math.PI) / 180, L = 170;
  p['6-fen-yansima-2'] = svg(420, 260, line(50, 210, 370, 210, { 'stroke-width': 7 }), line(210, 210, 210, 20, DASH), arrow(210 - L * Math.sin(a) * 1.25, 210 - L * Math.cos(a) * 1.15, 212, 208, Y5), arrow(210, 210, 210 + L * Math.sin(a) * 1.25, 210 - L * Math.cos(a) * 1.15, { stroke: MINT, 'stroke-width': 5 }), text(184, 110, '40°', big(TY)), text(232, 110, '?', big(TM)), text(262, 24, 'Normal'), text(210, 240, 'Düz ayna'), text(56, 22, 'Gelen ışın', TY));
}
p['6-fen-ayna'] = svg(420, 230, path('M70 30Q30 110 70 190', { stroke: '#cfe6ee', 'stroke-width': 9 }).replace('M70 30Q30 110 70 190', 'M150 30Q190 110 150 190'), [70, 110, 150].map((y) => arrow(20, y, y === 110 ? 164 : 158, y, { ...Y5, 'stroke-width': 4 }) + (y === 110 ? '' : arrow(158, y, 104, 110 + (y - 110) * 0.02, { stroke: MINT, 'stroke-width': 4 }))).join(''), text(90, 214, 'K', big(TY)), path('M290 30Q250 110 290 190', { stroke: '#cfe6ee', 'stroke-width': 9 }), text(330, 214, 'L', big(TY)));
p['6-fen-isik-emme'] = svg(420, 300, dot(210, 40, { r: 28 }), arrow(180, 58, 136, 92, Y5), arrow(240, 58, 284, 92, Y5), box(50, 110, 130, 120, { fill: '#0b0f0e' }), box(240, 110, 130, 120, { fill: '#f7f7f2' }), text(115, 170, 'Siyah kutu'), text(305, 170, 'Beyaz kutu', TI), text(115, 260, '? °C', big(TY)), text(305, 260, '? °C', big(TY)));
p['6-fen-prizma'] = svg(420, 260, poly([[190, 40], [280, 200], [100, 200]], { fill: '#cfe6ee55', 'stroke-width': 4 }), line(10, 170, 146, 120, { stroke: '#ffffff', 'stroke-width': 7 }), [RED, '#e8963a', YELLOW, GREEN, BLUE, '#9a7ad0'].map((c, i) => poly([[146, 119], [233, 115 + i * 4], [410, 90 + i * 24], [410, 114 + i * 24], [233, 119 + i * 4]], { fill: c, stroke: 'none' })).join(''), text(62, 92, 'Beyaz ışık'), text(190, 230, 'Prizma'));
p['6-fen-renk'] = svg(420, 260, dot(300, 150, { r: 62, fill: '#d23b32', stroke: CHALK, 'stroke-width': 3 }), line(300, 90, 312, 62, { stroke: BROWN, 'stroke-width': 7 }), [[RED, 40], ['#63b85a', 90], [BLUE, 140]].map(([c, y]) => arrow(20, +y, 232, +y + 24, { stroke: c, 'stroke-width': 6 })).join(''), arrow(238, 184, 60, 226, { stroke: CHALK, 'stroke-width': 6 }), text(90, 12, 'Beyaz ışık'), text(180, 238, '?', big(TY)));
p['6-fen-genlesme'] = svg(420, 270, [100, 310].map((x, i) => box(x - 8, 100, 16, 140, { fill: GREY }) + line(x - 60, 244, x + 60, 244, { 'stroke-width': 8 }) + oval(x, 96, 46, 14, { stroke: YELLOW, 'stroke-width': 7 }) + (i ? disc(x, 58, 40, RED) + line(x, 18, x, 4) : disc(x, 128, 34, GREY) + line(x, 94, x, 4))).join(''), text(100, 262, 'Isıtmadan önce'), text(310, 262, 'Isıtınca'));
{
  const c = chart(420, 310, { name: 'Zaman (dk)', max: 13, ticks: [0, 4, 8, 12].map((v) => [v, v]) }, { name: 'Sıcaklık (°C)', min: -25, max: 125, ticks: [-20, 0, 50, 100] });
  p['6-fen-kaynama'] = svg(420, 310, c.g, ([[0, -20], [1.5, 0], [4, 0], [8, 100], [12, 100]] as const).map((q, i, l) => i ? line(c.X(l[i - 1][0]), c.Y(l[i - 1][1]), c.X(q[0]), c.Y(q[1]), Y5) : '').join(''), text(c.X(2.75), c.Y(0) - 20, 'K', big(TY)), text(c.X(10), c.Y(100) - 20, 'L', big(TY)));
}
p['6-fen-yogunluk'] = svg(420, 260, box(40, 60, 130, 130, { fill: GREY }), text(105, 112, '240 g', big(TI)), text(105, 146, '80 cm³', big(TI)), text(105, 220, 'K cismi'), cell(220, 70, 190, 110, '', {}), text(315, 100, 'yoğunluk =', TY), text(315, 128, 'kütle'), line(270, 142, 360, 142), text(315, 160, 'hacim'));
p['6-fen-sivilar'] = svg(400, 300, box(132, 60, 136, 70, { fill: YELLOW, stroke: 'none' }), box(132, 130, 136, 70, { fill: WATER, stroke: 'none' }), box(132, 200, 136, 70, { fill: '#8a4f2e', stroke: 'none' }), path('M130 24V272H270V24', W4), text(200, 96, 'K', big(TI)), text(200, 166, 'L', big()), text(200, 236, 'M', big()));
p['6-fen-buz'] = svg(420, 290, box(30, 90, 360, 180, { fill: WATER, stroke: 'none' }), path('M28 40V272H392V40', W4), box(32, 72, 356, 40, { fill: '#cfe6ee' }), text(210, 92, 'Buz', TI), text(210, 146, '0 °C'), text(210, 240, '4 °C'), path('M170 194Q210 166 240 194Q210 222 170 194L146 178V210Z', { fill: '#e8963a', stroke: INK }), dot(220, 190, { r: 4, fill: INK }));
{
  const loop = (x: number, w: number, s: string, mat: string, on: number) => box(x, 60, w, 110, { fill: 'none', 'stroke-width': 4 }) + dot(x + w / 2, 60, { r: 20, fill: on ? YELLOW : SLATE, stroke: YELLOW, 'stroke-width': 4 }) + line(x + w / 2 - 8, 170, x + w / 2 + 8, 170, { stroke: SLATE, 'stroke-width': 12, 'stroke-linecap': 'butt' }) + battery(x + w / 2, 170) + box(x - 9, 92, 18, 48, { fill: mat }) + text(x + w / 2, 218, s) ;
  p['6-fen-iletken'] = svg(420, 240, loop(24, 100, 'K', GREY, 1).replace('>K<', '>Demir çivi<'), loop(162, 100, 'L', BROWN, 0).replace('>L<', '>Tahta<'), loop(300, 100, 'M', '#c9763f', 1).replace('>M<', '>Bakır tel<'));
  const wire = (y: number, s: string, w: number, th: number) => text(20, y, s, big(TY)) + line(50, y, 50 + w, y, { stroke: '#c9763f', 'stroke-width': th, 'stroke-linecap': 'butt' });
  p['6-fen-direnc'] = svg(420, 220, wire(50, 'K', 340, 8), wire(110, 'L', 170, 8), wire(170, 'M', 170, 20), text(210, 204, 'Hepsi bakır tel'));
  p['6-fen-reosta'] = svg(420, 270, box(60, 50, 300, 160, { fill: 'none', 'stroke-width': 4 }), lamp(210, 50, 26), line(202, 210, 218, 210, { stroke: SLATE, 'stroke-width': 12, 'stroke-linecap': 'butt' }), battery(210, 210), line(360, 80, 360, 184, { stroke: SLATE, 'stroke-width': 12, 'stroke-linecap': 'butt' }), through([[360, 80], [346, 88], [374, 100], [346, 112], [374, 124], [346, 136], [374, 148], [346, 160], [374, 172], [360, 184]], { stroke: CORAL, 'stroke-width': 4 }), arrow(320, 176, 392, 88, { ...Y5, 'stroke-width': 4 }), text(286, 130, 'Reosta', TY));
}
void [thermometer, CORAL, MINT];

// ---------- Sosyal Bilgiler
p['6-sos-konum'] = svg(420, 310, box(20, 30, 380, 240, { fill: WATER }), line(20, 150, 400, 150, { stroke: CORAL, 'stroke-width': 5 }), line(210, 30, 210, 270, { stroke: YELLOW, 'stroke-width': 5 }), ([['I', 110, 90], ['II', 310, 90], ['III', 110, 210], ['IV', 310, 210]] as const).map(([s, x, y]) => badge(x, y, s)).join(''), text(80, 292, 'Ekvator', TC), text(300, 14, 'Başlangıç meridyeni', TY));
p['6-sos-harita-cay'] = map(place('I', 40.6, 40.9), place('II', 37, 37), place('III', 27.6, 38.6), place('IV', 32.8, 38.4));
p['6-sos-harita-komur'] = map(place('I', 28.4, 37), place('II', 32, 41.2), place('III', 36.9, 38.7), place('IV', 42, 38.4));
p['6-sos-harita-petrol'] = map(place('I', 41.2, 37.9), place('II', 27.2, 41.2), place('III', 30.7, 37.1), place('IV', 35.4, 41.8));
p['6-sos-harita-malazgirt'] = map(place('I', 28.9, 41), place('II', 32.5, 37.9), place('III', 42.4, 39.1), place('IV', 36, 36.4));
{
  const c = chart(420, 310, { name: 'Ay', max: 4, ticks: ['Ocak', 'Nisan', 'Temmuz', 'Ekim'].map((s, i) => [i + 0.5, s]) }, { name: 'Yağış (mm)', max: 270, ticks: [0, 50, 100, 150, 200, 250] });
  p['6-sos-iklim'] = svg(420, 310, c.g, [220, 90, 5, 80].map((v, i) => box(c.X(i + 0.5) - 26, c.Y(v), 52, c.B - c.Y(v), { fill: BLUE })).join(''));
}
p['6-sos-cizelge-1'] = time([['MÖ 220', 'Asya Hun Devleti'], ['552', '?'], ['744', 'Uygur Devleti']]);
p['6-sos-cizelge-2'] = time([['1071', 'Malazgirt Savaşı'], ['1075', 'Türkiye Selçuklu Devleti'], ['1176', '?'], ['1243', 'Kösedağ Savaşı']]);
p['6-sos-iletisim'] = flow(['Duman ve haberci', 'Mektup', '?', 'Cep telefonu']);
p['6-sos-uretim'] = svg(420, 230, ([['Pamuk', 'Tarım'], ['Kumaş', '?'], ['Mağaza', 'Ticaret']] as const).map(([a, b], i) => cell(10, 14 + i * 70, 170, 52, a) + arrow(186, 40 + i * 70, 232, 40 + i * 70, Y5) + cell(240, 14 + i * 70, 170, 52, b)).join(''));
