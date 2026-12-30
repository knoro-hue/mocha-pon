import { WEAR } from './wear.js';
// 絵。すべてここで線と面から描く（画像ファイルなし）
export const INK = '#5f463b';
export const COLOR = [
  { bg: '#ff8597', hi: '#ffd0d6', lo: '#d95a70', name: 'ピンク' },
  { bg: '#ffce4a', hi: '#ffedb0', lo: '#dc9c17', name: 'きいろ' },
  { bg: '#62b4f3', hi: '#c5e5ff', lo: '#3484c6', name: 'あお' },
  { bg: '#ad87ea', hi: '#e2d2ff', lo: '#7d56be', name: 'むらさき' },
  { bg: '#6fcb80', hi: '#c9f0cc', lo: '#3f9a54', name: 'みどり' },
];
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const oval = (g, x, y, a, b, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, r, 0, 7); g.fill(); };
const line = (g, c, w, pts) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts(g); g.stroke(); };
const PAW = (g, x, y, s) => { g.ellipse(x, y + s * 0.25, s * 0.42, s * 0.34, 0, 0, 7); for (const [a, b] of [[-0.5, -0.1], [-0.18, -0.42], [0.18, -0.42], [0.5, -0.1]]) { g.moveTo(x + a * s, y + b * s); g.ellipse(x + a * s, y + b * s, s * 0.15, s * 0.2, 0, 0, 7); } };
export const drawPaw = (g, x, y, s, c) => { g.fillStyle = c; g.beginPath(); PAW(g, x, y, s); g.fill(); };

// ---- 猫。まんまるの毛玉に、筆の太い線とほっぺの斜線 ----
const BRUSH = '#231815';
const COAT = { // base 地の色 / patch 毛色 / dark 濃いぶち / shade 毛先の影
  mocha: { base: '#fffdf8', patch: '#bf9670', dark: '#6a4c3b', shade: '#eadccb', tail: '#a98467', gold: '#dfae72', long: 1 },
  tora: { base: '#fff9ee', patch: '#f6bd72', dark: '#e2954a', shade: '#f6e0be', tail: '#f0ae62' },
  blue: { base: '#c3d1de', patch: '#a9bccd', dark: '#8299b0', shade: '#dbe5ee', tail: '#9db2c7', solid: 1 },
  kuro: { base: '#756b7e', patch: '#5f566a', dark: '#4b4356', shade: '#867c8f', tail: '#5f566a', solid: 1 },
  shiro: { long: 1, base: '#fffdf9', patch: '#f8ecdc', dark: '#f0dcc4', shade: '#f0e4d6', tail: '#fbf2e6' },
  kiji: { base: '#fff6e6', patch: '#a89172', dark: '#6b5745', shade: '#ead9c0', tail: '#8d765c' },
  siam: { base: '#fff8ea', patch: '#f3e2c8', dark: '#8a6a58', shade: '#eadac4', tail: '#7a5c4d', ear: '#8a6a58' },
  sabi: { base: '#7a6256', patch: '#d2935e', dark: '#453731', shade: '#8f766a', tail: '#5c4840', solid: 1 },
  momo: { long: 1, base: '#fff3f5', patch: '#ffc2cf', dark: '#f59bb0', shade: '#ffdfe6', tail: '#ffb3c3' },
  mint: { long: 1, base: '#f3fcf7', patch: '#b2e2cd', dark: '#83c8ac', shade: '#d9f1e6', tail: '#a0d9c0' },
};
// ワンコ。dog は耳の形（stand=立ち耳 flop=たれ耳）
Object.assign(COAT, {
  mame: { base: '#fff8ea', patch: '#efb068', dark: '#d58e45', shade: '#f3dfbf', tail: '#efb068', dog: 'stand', brow: '#fff3da' },
  koron: { long: 1, base: '#fffcf5', patch: '#e2a066', dark: '#b9743d', shade: '#efe0cb', tail: '#e2a066', dog: 'stand', big: 1 },
  moco: { long: 1, base: '#d9a77c', patch: '#c98f63', dark: '#a87049', shade: '#e6bd98', tail: '#c98f63', dog: 'flop', solid: 1 },
  yuki: { long: 1, base: '#fdfeff', patch: '#93a1b8', dark: '#66748c', shade: '#dde6ef', tail: '#93a1b8', dog: 'stand', brow: '#fff' },
  buchi: { base: '#fffefb', patch: '#fffefb', dark: '#5a525c', shade: '#ebe6e2', tail: '#fffefb', ear: '#5a525c', dog: 'flop' },
});
const rnd = (n) => { let a = n * 48271 + 11; return () => (a = (a * 48271) % 2147483647) / 2147483647; };
// なめらかな輪郭の上の点と、外向きの向き
const curve = (P, n, open) => { const out = [], m = P.length, seg = open ? m - 1 : m; for (let i = 0; i < n; i++) { const t = (i / (open ? n - 1 : n)) * seg, k = Math.min(Math.floor(t), seg - 1), f = t - k, q = (j) => (open ? P[Math.max(0, Math.min(m - 1, j))] : P[(j + m) % m]), [a, b, c, d] = [q(k - 1), q(k), q(k + 1), q(k + 2)]; out.push([0, 1].map((e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * f + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * f * f + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * f * f * f))); } return out; };
// 毛の房。輪郭の点を、とがった毛先つきの線に変える。[根もと, 毛先, 次の根もと]
const tufts = (pts, len, seed, sag = 0.5, closed = true) => { const r = rnd(seed), out = [], n = pts.length; for (let i = 0; i < (closed ? n : n - 1); i++) { const a = pts[i], c = pts[(i + 1) % n], dx = c[0] - a[0], dy = c[1] - a[1], L = Math.hypot(dx, dy) || 1, k = len * (0.65 + r() * 0.7), nx = dy / L, ny = -dx / L, mx = (a[0] + c[0]) / 2 + nx * k, my = (a[1] + c[1]) / 2 + ny * k + sag * k; out.push([a, [mx + (r() - 0.5) * 0.02, my], c, r()]); } return out; };
const furFill = (g, T) => { g.beginPath(); T.forEach(([a, b, c], i) => { if (!i) g.moveTo(...a); g.quadraticCurveTo((a[0] + b[0]) / 2 + (b[0] - c[0]) * 0.12, (a[1] + b[1]) / 2 + (b[1] - c[1]) * 0.12, ...b); g.lineTo(...c); }); g.closePath(); };
// 筆の線。房ごとに太さと長さが変わり、ところどころ切れる
const furLine = (g, T, w, col = BRUSH) => { g.strokeStyle = col; g.lineCap = g.lineJoin = 'round'; for (const [a, b, c, r] of T) { g.lineWidth = w * (0.75 + r * 0.6); g.beginPath(); g.moveTo(...a); g.quadraticCurveTo((a[0] + b[0]) / 2 + (b[0] - c[0]) * 0.12, (a[1] + b[1]) / 2 + (b[1] - c[1]) * 0.12, ...b); if (r > 0.22) g.lineTo(b[0] + (c[0] - b[0]) * (0.45 + r * 0.55), b[1] + (c[1] - b[1]) * (0.45 + r * 0.55)); g.stroke(); } };
// 体の形。長毛は、ほっぺと胸の毛が広がる。短毛は、つるんとした頭と細い首
const both = (R, top) => [...R.map(([x, y]) => [-x, y]), top, ...R.map(([x, y]) => [x * 1.02, y + 0.01]).reverse(), [0, 0.03]];
const SHAPE = {
  long: both([[0.55, 0.02], [0.8, -0.03], [0.86, -0.2], [0.74, -0.33], [1.02, -0.42], [1.2, -0.62], [1.17, -0.95], [1.04, -1.32], [0.8, -1.63], [0.42, -1.82]], [0.02, -1.88]),
  short: both([[0.5, 0.02], [0.74, -0.04], [0.79, -0.24], [0.7, -0.43], [0.88, -0.56], [1.07, -0.84], [1.07, -1.22], [0.87, -1.56], [0.45, -1.76]], [0, -1.8]),
};
const formOf = (coat) => (COAT[coat].long ? 'long' : 'short');
const HULLS = {}, hullOf = (coat) => (HULLS[formOf(coat)] ??= (() => { const H = curve(SHAPE[formOf(coat)], 72); return (g) => { g.beginPath(); H.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0] * 1.03, p[1] > -0.02 ? 0.03 : p[1] * 1.02)); g.closePath(); }; })());
const U = 190, OX = 1.75, OY = 2.35, layer = new Map();
const cached = (key, fn) => { let c = layer.get(key); if (!c) { c = document.createElement('canvas'); c.width = 3.5 * U; c.height = 2.7 * U; const g = c.getContext('2d'); g.scale(U, U); g.translate(OX, OY); fn(g); layer.set(key, c); } return c; };
const paste = (g, c) => g.drawImage(c, -OX, -OY, 3.5, 2.7);
const wash = (g, x, y, a, b, c, al, r = 0) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(a, b); const q = g.createRadialGradient(0, 0, 0.1, 0, 0, 1); q.addColorStop(0, c); q.addColorStop(1, c + '00'); g.globalAlpha = al; g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); };
// 毛先がぎざぎざの色の面。pts は毛先が並ぶ辺、rest は残りの囲み
const area = (g, pts, rest, col, seed, len = 0.085, n = 15) => { const E = tufts(curve(pts, n, true), len, seed, 0.3, false); g.fillStyle = col; g.beginPath(); g.moveTo(...pts[0]); E.forEach(([a, b, c]) => { g.lineTo(...a); g.lineTo(...b); g.lineTo(...c); }); rest.forEach((p) => g.lineTo(...p)); g.closePath(); g.fill(); };
const hairs = (g, col, list, al = 0.65) => { g.save(); g.strokeStyle = col; g.lineCap = 'round'; g.globalAlpha = al; const r = rnd(21); for (const [x, y, n, a] of list) for (let i = 0; i < n; i++) { g.lineWidth = 0.035 + r() * 0.025; const X = x + (r() - 0.5) * 0.26, Y = y + (i - n / 2) * 0.06, l = 0.09 + r() * 0.08; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + Math.cos(a) * l, Y + Math.sin(a) * l); g.stroke(); } g.restore(); };
// もちゃの模様。向かって左は目の下から頬まで茶色、右は眉から下が白。額の白い筋は少し左寄り
const mochaMarks = (g, C) => {
  area(g, [[-0.2, -1.62], [-0.13, -1.42], [-0.12, -1.2], [-0.17, -1.02], [-0.3, -0.84], [-0.52, -0.72], [-0.7, -0.52], [-0.78, -0.3], [-0.72, 0.1]], [[-1.9, 0.3], [-1.9, -2.4], [-0.1, -2.4]], C.patch, 9, -0.07, 19);
  area(g, [[-0.04, -1.6], [0.1, -1.42], [0.24, -1.29], [0.5, -1.27], [0.78, -1.2], [0.98, -0.98], [1.08, -0.7], [1.1, -0.5], [0.86, -0.36], [0.8, 0.1]], [[1.9, 0.3], [1.9, -2.4], [-0.1, -2.4]], C.patch, 13, 0.07, 19);
  g.fillStyle = C.patch; g.fillRect(-0.24, -2.4, 0.4, 0.8); wash(g, 1.12, -1.08, 0.36, 0.5, C.gold, 0.95); wash(g, -1.2, -0.72, 0.36, 0.4, C.gold, 0.6); wash(g, 0.32, -1.5, 0.2, 0.26, C.gold, 0.7);
  wash(g, -0.44, -1.76, 0.4, 0.28, C.dark, 0.85, -0.3); wash(g, 0.5, -1.74, 0.42, 0.28, C.dark, 0.85, 0.3); wash(g, -0.5, -0.96, 0.36, 0.26, C.dark, 0.6, 0.15); wash(g, -1.0, -0.98, 0.3, 0.3, C.dark, 0.4); wash(g, 1.0, -0.2, 0.3, 0.3, C.dark, 0.7); wash(g, -1.0, -0.2, 0.26, 0.3, C.dark, 0.6);
  // 額の黒い縞
  g.save(); g.fillStyle = '#3f2e28'; g.globalAlpha = 0.85; for (const [x, w, a, b, q] of [[0.03, 0.1, -2.1, -1.5, 0.02], [-0.28, 0.06, -2.0, -1.3, 0.05], [0.29, 0.055, -2.0, -1.42, 0.06], [-0.55, 0.05, -1.95, -1.42, -0.04], [0.56, 0.05, -1.95, -1.46, 0.08]]) { g.beginPath(); g.moveTo(x - w, a); g.quadraticCurveTo(x - w * 0.9, (a + b) / 2, x + q, b); g.quadraticCurveTo(x + w * 0.9, (a + b) / 2, x + w, a); g.fill(); } g.restore();
  hairs(g, C.dark, [[-1.02, -1.08, 4, 0.5], [-0.98, -0.72, 4, 0.8], [1.02, -1.2, 3, 2.6], [-0.75, -1.3, 3, 1.0]]);
};
// 毛色だけを、枠いっぱいに塗る。立体の頭にも使う
const marks = (g, coat) => {
  const C = COAT[coat], f = C.long ? 1 : 0.88; if (coat === 'mocha') return mochaMarks(g, C);
  const L = C.solid ? [[0, -1.9], [0.1, -1.2], [0.4, -0.7], [0.7, -0.3], [0.9, 0.1]] : [[0.06, -2.05], [0.13, -1.72], [0.27, -1.47], [0.6, -1.33], [0.9, -1.08], [1.0, -0.72], [1.0, -0.36], [0.92, 0.05]];
  for (const k of [-1, 1]) area(g, L.map(([x, y]) => [x * k * f, y + (k > 0 ? 0.05 : 0)]), [[1.9 * k, 0.3], [1.9 * k, -2.4], [0.05 * k, -2.4]], C.patch, k < 0 ? 9 : 13, k * 0.085 * (C.long ? 1 : 0.5));
  for (const k of [-1, 1]) { wash(g, k * 0.43, -1.8, 0.42, 0.32, C.dark, 0.95, k * 0.3); wash(g, k * 1.2 * f, -0.5, 0.3, 0.55, C.dark, 0.5); }
  hairs(g, C.dark, [[-0.5, -1.66, 5, 1.2], [0.5, -1.63, 5, 1.9], [-1.05 * f, -1.0, 4, 0.5], [1.05 * f, -0.98, 4, 2.6]]);
  if (coat === 'kiji' || coat === 'tora') { g.save(); g.fillStyle = C.dark; for (const [x, w, b] of [[0, 0.075, -1.42], [-0.26, 0.06, -1.45], [0.26, 0.06, -1.45]]) { g.beginPath(); g.moveTo(x - w, -2.1); g.quadraticCurveTo(x - w * 0.8, -1.7, x, b); g.quadraticCurveTo(x + w * 0.8, -1.7, x + w, -2.1); g.fill(); } g.strokeStyle = C.dark; g.lineCap = 'round'; g.lineWidth = 0.065; for (const k of [-1, 1]) for (const y of [-1.02, -0.84]) { g.beginPath(); g.moveTo(k * 1.2, y); g.quadraticCurveTo(k * 1.02, y + 0.03, k * 0.9, y - 0.01); g.stroke(); } g.restore(); }
  if (coat === 'siam') wash(g, 0, -0.86, 0.5, 0.42, C.dark, 0.75);
  if (coat === 'buchi') { oval(g, 0.5, -1.2, 0.34, 0.36, C.dark); oval(g, -0.62, -0.18, 0.2, 0.16, C.dark); }
};
// 細い毛並み。中心から外へ、下へ流れる短い線を重ねる。skip の中（顔）は描かない
const strands = (g, n, seed, [x0, y0, x1, y1], [cx, cy], cols, skip, len = 0.13) => { const r = rnd(seed); g.save(); g.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), k = r(), q = r(), w = r(); if (skip?.(x, y)) continue; const dx = x - cx, dy = (y - cy) * 0.9 + 0.32, l = Math.hypot(dx, dy) || 1, a = Math.atan2(dy / l, dx / l) + (k - 0.5) * 0.5, L = len * (0.6 + q * 0.8); g.strokeStyle = cols[i % cols.length]; g.globalAlpha = 0.28 + w * 0.3; g.lineWidth = 0.011 + w * 0.012; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * L * 0.6, y + Math.sin(a) * L * 0.6, x + Math.cos(a + 0.22 * Math.sign(-dx)) * L, y + Math.sin(a + 0.22) * L); g.stroke(); } g.restore(); };
const bodyArt = (coat) => cached('b' + coat, (g) => {
  const C = COAT[coat], long = C.long, T = tufts(curve(SHAPE[formOf(coat)], long ? 104 : 46), long ? 0.115 : 0.012, 5), low = ([a, , c]) => a[1] > -0.07 && c[1] > -0.07; // 底は毛羽立てず、線も引かない
  T.forEach((q) => { if (low(q)) q[1] = [(q[0][0] + q[2][0]) / 2, 0.03]; else if (long && q[0][1] > -0.42) { const m = [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2]; q[1] = [m[0] + (q[1][0] - m[0]) * 0.45, m[1] + (q[1][1] - m[1]) * 0.45]; } });
  furFill(g, T); g.fillStyle = C.base; g.fill(); g.save(); g.clip(); marks(g, coat); wash(g, 0, 0.05, 1.1, 0.26, C.shade, 0.9);
  // あごの下の影。頭と体を分ける
  wash(g, 0, -0.42, long ? 0.62 : 0.55, 0.1, C.solid ? C.dark : C.shade, 1);
  if (long) { const face = (x, y) => ((x / 0.92) ** 2 + ((y + 0.95) / 0.42) ** 2) < 1, own = (X) => (x, y) => face(x, y) || X(x, y), pale = (x, y) => (coat === 'mocha' ? (x < 0 ? x > -0.68 && y > -0.62 : x < 0.8 && y > -1.2) : Math.abs(x) < 0.86 && y > -1.0);
    strands(g, 1500, 41, [-1.25, -1.9, 1.25, 0], [0, -1.05], [C.dark, C.dark, C.shade, C.base], own(C.solid ? () => false : pale)); if (!C.solid) strands(g, 620, 43, [-0.9, -0.62, 0.9, 0], [0, -1.05], ['#cdb8a4', C.shade, '#e2d2c2'], own((x, y) => !pale(x, y)), 0.17); }
  g.restore();
  if (long) furLine(g, T.filter((q) => !low(q)), 0.033); else { const E = curve(SHAPE.short, 90).filter((p) => p[1] < -0.03); g.strokeStyle = BRUSH; g.lineCap = g.lineJoin = 'round'; g.lineWidth = 0.075; g.beginPath(); E.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.stroke(); }
  // 頭のてっぺんの、はねた毛
  g.strokeStyle = BRUSH; for (const [x, y, X, Y, w] of long ? [[-0.17, -1.9, -0.25, -2.02, 0.03], [-0.1, -1.91, -0.15, -2.07, 0.034], [-0.03, -1.92, -0.03, -2.11, 0.036], [0.05, -1.92, 0.08, -2.09, 0.034], [0.12, -1.9, 0.2, -2.03, 0.03]] : [[-0.05, -1.8, -0.07, -1.91, 0.05], [0.05, -1.8, 0.07, -1.9, 0.05]]) { g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); }
});
// しっぽ。長毛はふさふさ、短毛は細くて長い
const tailArt = (coat) => cached('t' + coat, (g) => {
  const C = COAT[coat]; g.lineCap = g.lineJoin = 'round';
  if (!C.long) { const P = () => { g.beginPath(); g.moveTo(0.62, -0.13); g.bezierCurveTo(1.15, 0.0, 1.38, -0.22, 1.27, -0.6); g.quadraticCurveTo(1.2, -0.92, 1.42, -1.02); }; for (const [w, c] of [[0.31, BRUSH], [0.17, C.tail]]) { P(); g.lineWidth = w; g.strokeStyle = c; g.stroke(); } if (coat === 'kiji' || coat === 'tora') line(g, C.dark, 0.06, () => { for (const y of [-0.42, -0.62, -0.82]) { g.moveTo(1.2, y); g.lineTo(1.33, y - 0.03); } }); return; }
  const T = tufts(curve([[0.6, -0.04], [0.8, -0.24], [1.05, -0.4], [1.17, -0.8], [1.26, -1.2], [1.46, -1.34], [1.62, -1.1], [1.62, -0.66], [1.46, -0.24], [1.1, -0.02]], 64), 0.12, 31); T.forEach((q) => { if (q[0][1] > -0.16 && q[2][1] > -0.16) q[1] = [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2 + 0.02]; }); furFill(g, T); g.fillStyle = C.tail; g.fill(); g.save(); g.clip(); if (C.gold) wash(g, 1.42, -0.5, 0.26, 0.5, C.gold, 0.8); wash(g, 1.44, -1.25, 0.3, 0.26, C.dark, 0.9); strands(g, 460, 47, [0.8, -1.4, 1.7, 0], [1.15, 0.7], [C.dark, C.dark, C.base, C.shade], null, 0.16); g.restore(); furLine(g, T, 0.033);
});
const earArt = (coat) => cached('e' + coat, (g) => { // 原点=付け根。右耳
  const C = COAT[coat], P = () => { g.beginPath(); g.moveTo(-0.36, 0.1); g.quadraticCurveTo(-0.12, -0.32, 0.14, -0.47); g.quadraticCurveTo(0.25, -0.53, 0.29, -0.4); g.quadraticCurveTo(0.37, -0.1, 0.33, 0.3); };
  P(); g.closePath(); g.fillStyle = C.ear || C.patch; g.fill(); g.save(); g.clip(); g.fillStyle = C.dark; g.globalAlpha = 0.45; g.beginPath(); g.ellipse(0.2, -0.46, 0.22, 0.2, 0, 0, 7); g.fill(); g.restore();
  g.fillStyle = '#ffc9cc'; g.beginPath(); g.moveTo(-0.1, 0.02); g.quadraticCurveTo(0.03, -0.22, 0.17, -0.31); g.quadraticCurveTo(0.24, -0.1, 0.2, 0.16); g.closePath(); g.fill();
  g.strokeStyle = BRUSH; g.lineCap = g.lineJoin = 'round'; g.lineWidth = 0.08; P(); g.stroke(); g.lineWidth = 0.045; for (const [x, y, X, Y] of C.long ? [[-0.12, 0.08, 0.01, -0.05], [-0.02, 0.13, 0.1, 0.02], [0.1, 0.18, 0.17, 0.08], [0.15, -0.46, 0.15, -0.63], [0.2, -0.47, 0.23, -0.66], [0.25, -0.46, 0.32, -0.6]] : []) { g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); }
});
const FACE = -0.98;
const flopEar = (g, C, t) => { for (const k of [-1, 1]) { g.save(); g.translate(k * 0.78, -1.62); g.scale(k, 1); g.rotate(-t * 0.6); g.beginPath(); g.moveTo(-0.16, -0.12); g.bezierCurveTo(0.2, -0.3, 0.62, 0.05, 0.6, 0.52); g.bezierCurveTo(0.58, 0.86, 0.26, 0.84, 0.16, 0.52); g.quadraticCurveTo(0.06, 0.24, -0.16, -0.12); g.fillStyle = C.ear || C.dark; g.fill(); g.strokeStyle = BRUSH; g.lineWidth = 0.075; g.lineCap = g.lineJoin = 'round'; g.stroke(); g.restore(); } };
// くるんと巻いたしっぽ
const curl = (g, C, w) => { g.save(); g.translate(C.long ? 1.2 : 0.98, -0.5); g.rotate(w * 0.22); g.lineCap = 'round'; if (C.long) g.scale(1.2, 1.2); for (const [l, c] of [[0.46, BRUSH], [0.32, C.tail]]) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.arc(0.12, 0, 0.24, 2.4, 6.6); g.stroke(); } g.restore(); };
// 顔の線。o: lx,ly 向き / open 目の開き / eye 'dot'|'joy'|'sleep'|'star'|'wink' / mouth 0〜1
const face = (g, coat, o) => {
  const lx = (o.lx || 0) * 0.1, ly = (o.ly || 0) * 0.07 + FACE, eye = o.eye || 'dot', open = o.open ?? 1, K = coat === 'kuro' ? '#17101c' : BRUSH; g.lineCap = g.lineJoin = 'round';
  for (const k of [-1, 1]) { // ほっぺ。斜線は3本
    const x = k * 0.72 + lx * 0.8, y = ly + 0.2; oval(g, x, y, 0.2, 0.135, '#ffb9c2'); oval(g, x, y, 0.14, 0.09, '#ffa3b0'); for (const i of [-1, 0, 1]) line(g, '#e4545f', 0.034, () => { g.moveTo(x + i * 0.075 + 0.018, y - 0.05); g.lineTo(x + i * 0.075 - 0.018, y + 0.05); });
  }
  const D = COAT[coat]; if (D.dog) { oval(g, lx * 1.2, ly + 0.17, 0.3, 0.2, D.solid ? D.shade : '#fffefa'); if (D.brow) for (const k of [-1, 1]) oval(g, k * 0.34 + lx, ly - 0.3, 0.1, 0.075, D.brow); }
  for (const k of [-1, 1]) {
    const x = k * 0.37 + lx * 1.1, y = ly, e = eye === 'wink' ? (k > 0 ? 'wink' : 'dot') : eye;
    line(g, K, 0.045, () => { const X = x + k * 0.05, d = o.sad ? 0.05 : 0.018; g.moveTo(X - k * 0.055, y - 0.29 - d); g.quadraticCurveTo(X, y - 0.33, X + k * 0.055, y - 0.29 + d); });
    if (e === 'wink') line(g, K, 0.072, () => { g.moveTo(x + 0.13, y - 0.12); g.lineTo(x - 0.11, y - 0.005); g.lineTo(x + 0.13, y + 0.07); });
    else if (e === 'joy' || e === 'sleep' || open < 0.15) line(g, K, 0.07, () => { const d = e === 'joy' ? -1 : 1; g.moveTo(x - 0.13, y - d * 0.05); g.quadraticCurveTo(x, y + d * 0.13, x + 0.13, y - d * 0.05); });
    else { g.save(); g.translate(x, y); g.scale(1, open); g.scale(1.14, 1.14); oval(g, 0, 0, 0.125, 0.135, K); oval(g, 0, 0.055, 0.085, 0.055, '#5c4a44'); const m = e === 'star' ? 1.35 : 1; oval(g, -0.035, -0.045, 0.045 * m, 0.045 * m, '#fff'); oval(g, 0.045, 0.045, 0.022 * m, 0.022 * m, '#fff'); oval(g, -0.02, 0.07, 0.014, 0.014, '#fff'); g.restore(); }
  }
  const x = lx * 1.25, y = ly + 0.1, m = o.mouth || 0;
  if (m > 0.06 || eye === 'joy' || eye === 'wink') { const d = 0.1 + Math.max(m, eye === 'dot' ? 0 : 0.25) * 0.17; g.fillStyle = '#f58c94'; g.strokeStyle = K; g.lineWidth = 0.045; g.beginPath(); g.moveTo(x - 0.075, y + 0.075); g.quadraticCurveTo(x - 0.06, y + 0.07 + d, x, y + 0.07 + d); g.quadraticCurveTo(x + 0.06, y + 0.07 + d, x + 0.075, y + 0.075); g.fill(); g.stroke(); }
  line(g, K, 0.055, () => { g.moveTo(x - 0.15, y + 0.03); g.quadraticCurveTo(x - 0.1, y + 0.12, x, y + 0.035); g.quadraticCurveTo(x + 0.1, y + 0.12, x + 0.15, y + 0.03); }); oval(g, x, y + 0.005, D.dog ? 0.085 : 0.045, D.dog ? 0.06 : 0.032, K); if (coat === 'mocha') { oval(g, x, y, 0.075, 0.052, K); oval(g, x, y - 0.004, 0.05, 0.03, '#f59aa2'); }
};
// 立体の頭に貼る絵。前（顔）と後ろを左右に並べる
const HEADBOX = [-1.18, -1.94, 2.36, 1.8];
export const coatOf = (coat) => COAT[coat];
export const skin = (coat, wear = {}, o = {}) => {
  const S = 256, c = document.createElement('canvas'), g = c.getContext('2d'), C = COAT[coat], [x, y, w, h] = HEADBOX; c.width = S * 2; c.height = S; g.fillStyle = C.patch; g.fillRect(0, 0, S * 2, S);
  g.save(); g.beginPath(); g.rect(0, 0, S, S); g.clip(); g.scale(S / w, S / h); g.translate(-x, -y); g.fillStyle = C.base; g.fillRect(x, y, w, h); marks(g, coat); face(g, coat, o); g.lineCap = g.lineJoin = 'round'; WEAR[wear.face]?.draw(g, 0); g.restore();
  g.save(); g.translate(S, 0); g.strokeStyle = C.dark; g.lineCap = 'round'; g.lineWidth = 13; g.globalAlpha = 0.6; if (coat === 'mocha' || coat === 'kiji' || coat === 'tora') for (const X of [98, 128, 158]) { g.beginPath(); g.moveTo(X, 20); g.lineTo(X, 92); g.stroke(); } if (coat === 'buchi') { g.globalAlpha = 1; oval(g, 90, 80, 34, 28, C.dark); } g.restore(); return c;
};
// 立体の胴に貼る絵。真横から写す。右が胸、左がおしり
export const flank = (coat) => {
  const c = document.createElement('canvas'), g = c.getContext('2d'), C = COAT[coat]; c.width = c.height = 128; g.fillStyle = C.patch; g.fillRect(0, 0, 128, 128); g.lineCap = 'round';
  if (C.gold) wash(g, 30, 60, 40, 40, C.gold, 0.8); if (['mocha', 'kiji', 'tora'].includes(coat)) { g.strokeStyle = C.dark; g.globalAlpha = coat === 'mocha' ? 0.6 : 0.95; g.lineWidth = 7; for (const X of [20, 42, 64, 86]) { g.beginPath(); g.moveTo(X, -4); g.quadraticCurveTo(X + 5, 28, X - 2, 56); g.stroke(); } g.globalAlpha = 1; } if (coat === 'sabi') for (const [X, Y, A] of [[30, 30, 16], [70, 48, 18], [96, 20, 12], [50, 80, 14]]) wash(g, X, Y, A * 1.4, A, C.dark, 1); if (coat === 'buchi') { oval(g, 44, 34, 22, 20, C.dark); oval(g, 84, 14, 14, 12, C.dark); } if (coat === 'yuki') wash(g, 60, 0, 90, 40, C.dark, 0.7);
  if (!C.solid) { g.fillStyle = C.base; g.beginPath(); g.moveTo(134, 10); for (let i = 0; i <= 16; i++) { const u = i / 16; g.lineTo(112 - u * 128 + (i % 2 ? 0 : 6), 34 + Math.min(1, u * 3.2) * 46 + (i % 2 ? -7 : 4)); } g.lineTo(-6, 134); g.lineTo(134, 134); g.fill(); } return c;
};
// 前足。up は 0=下 1=上げる
const paw = (g, k, up, C) => {
  const x = k * (0.42 + up * 0.78), y = -0.02 - up * 0.92; g.save(); g.translate(x, y); g.rotate(k * up * 0.35); g.fillStyle = C.solid ? C.shade : '#fffdf8'; g.strokeStyle = BRUSH; g.lineCap = g.lineJoin = 'round'; g.lineWidth = 0.075;
  if (up > 0.3) { g.beginPath(); g.moveTo(-k * 0.17, 0.2); g.bezierCurveTo(-k * 0.05, 0.26, k * 0.22, 0.24, k * 0.24, 0.02); g.bezierCurveTo(k * 0.26, -0.22, -k * 0.02, -0.3, -k * 0.15, -0.16); g.bezierCurveTo(-k * 0.24, -0.06, -k * 0.24, 0.06, -k * 0.17, 0.2); g.fill(); g.stroke(); oval(g, 0.01, 0.0, 0.085, 0.07, '#ff9fab'); for (const i of [-1, 0, 1]) oval(g, i * 0.09 + 0.01, -0.12 + Math.abs(i) * 0.03, 0.032, 0.036, '#ff9fab'); }
  else { g.beginPath(); g.moveTo(-0.2, -0.1); g.quadraticCurveTo(-0.25, 0.07, -0.1, 0.08); g.quadraticCurveTo(0, 0.12, 0.1, 0.08); g.quadraticCurveTo(0.25, 0.07, 0.2, -0.1); g.fill(); g.stroke(); g.lineWidth = 0.05; g.beginPath(); g.moveTo(-0.065, 0.07); g.lineTo(-0.06, -0.02); g.moveTo(0.065, 0.07); g.lineTo(0.06, -0.02); g.stroke(); }
  g.restore();
};
// 全身。底の中央が原点。高さは約2.2、横は約2.9
export const drawCat = (g, coat, o = {}) => {
  const C = COAT[coat], sq = o.squash || 0, t = o.ear || 0; g.save(); g.scale(1 + sq * 0.7, 1 - sq); g.rotate((o.tilt || 0) * 0.8);
  const W = o.wear || {}; WEAR[W.body]?.back?.(g);
  g.save(); g.translate(0.95, 0); g.rotate((o.tail || 0) * 0.1); g.translate(-0.95, 0); if (C.dog) curl(g, C, o.tail || 0); else paste(g, tailArt(coat)); g.restore();
  if (C.dog !== 'flop') for (const k of [-1, 1]) { g.save(); g.scale(k, 1); g.translate((C.long ? 0.75 : 0.7) + (o.lx || 0) * k * 0.03, (C.long ? -1.58 : -1.52) + (o.nod || 0)); g.rotate(0.16 + t * (k > 0 ? 0.8 : 1)); g.scale(C.big ? 1.45 : 1.22, C.big ? 1.45 : 1.22); paste(g, earArt(coat)); g.restore(); }
  paste(g, bodyArt(coat)); if (C.dog === 'flop') flopEar(g, C, t); g.lineCap = g.lineJoin = 'round'; WEAR[W.body]?.draw(g, 0, hullOf(coat)); g.save(); g.translate(0, (o.nod || 0) * 1.5); face(g, coat, o); g.lineCap = g.lineJoin = 'round'; WEAR[W.face]?.draw(g, (o.lx || 0) * 0.1); g.restore(); paw(g, -1, Math.max(0, o.armL || 0), C); paw(g, 1, Math.max(0, o.armR || 0), C); if (W.head) { g.save(); g.lineCap = g.lineJoin = 'round'; g.translate((o.lx || 0) * 0.04, (o.nod || 0) * 1.2); WEAR[W.head]?.draw(g); g.restore(); } g.restore();
};

// ---- ばねで動く、生きた猫 ----
const S0 = { lean: 0, hop: 0, squash: 0, lx: 0, ly: 0, tilt: 0, armL: 0, armR: 0, open: 1, mouth: 0, ear: 0, nod: 0 };
export class Pet {
  constructor(coat, seed = 0) { this.coat = coat; this.t = seed * 1.7; this.v = { ...S0 }; this.s = { ...S0 }; this.mood = 'idle'; this.until = 0; this.want = [0, 0]; this.talk = 0; this.next = 1.5 + seed; this.amp = 0.13; }
  set(mood, sec = 0) { this.mood = mood; this.until = sec ? this.t + sec : 0; this.from = this.t; }
  kick(p = 1) { this.v.squash += 2.6 * p; }
  look(x, y) { this.want = [Math.max(-1, Math.min(1, x)), Math.max(-1, Math.min(1, y))]; this.lookT = this.t; }
  step(dt) {
    this.t += dt; const t = this.t, m = this.mood, s = this.s, sin = Math.sin;
    if (this.until && t > this.until) this.set('idle');
    if (t - (this.lookT ?? -9) > 2.5) this.want = [sin(t * 0.55) * 0.55, sin(t * 0.37) * 0.3];
    const g = { ...S0, lx: this.want[0], ly: this.want[1], tilt: sin(t * 0.9) * 0.035, squash: sin(t * 2.4) * 0.014, armL: 0, armR: 0, mouth: this.talk };
    if (m === 'cheer') Object.assign(g, { armL: 0.92 + sin(t * 15) * 0.1, armR: 0.92 - sin(t * 15) * 0.1, hop: Math.abs(sin((t - this.from) * 7.5)) * 0.32, tilt: sin(t * 7.5) * 0.07, ear: 0.08 });
    else if (m === 'wow') Object.assign(g, { armL: 0.85 + sin(t * 9) * 0.05, nod: -0.04, ear: -0.12, tilt: -0.05 });
    else if (m === 'point') Object.assign(g, { armL: 1 + sin(t * 8) * 0.06, tilt: -0.07 });
    else if (m === 'worry') Object.assign(g, { ear: 0.32, tilt: sin(t * 5) * 0.03, nod: 0.04 });
    else if (m === 'sad') Object.assign(g, { ear: 0.45, nod: 0.12, ly: 0.8, tilt: 0.06 });
    else if (m === 'sleep') Object.assign(g, { nod: 0.1 + sin(t * 1.5) * 0.025, tilt: 0.12, ear: 0.15, squash: sin(t * 1.5) * 0.025, lx: 0, ly: 0.5 });
    this.next -= dt; const blink = this.next < 0.13 && this.next > 0; if (this.next <= 0) this.next = 1.6 + ((t * 7.3) % 1) * 3; g.open = blink ? 0 : 1;
    const h = Math.min(dt, 0.05) / 3; // ばね。3回に分けて解き、コマ落ちしても暴れない
    for (const k in s) { const K = k === 'open' || k === 'mouth' ? 1400 : k === 'squash' ? 320 : k === 'hop' ? 900 : 130, D = 2 * Math.sqrt(K) * (k === 'squash' ? 0.32 : k === 'open' || k === 'mouth' || k === 'hop' ? 1 : 0.62); for (let i = 0; i < 3; i++) { this.v[k] += ((g[k] - s[k]) * K - this.v[k] * D) * h; s[k] += this.v[k] * h; } }
    s.squash = Math.max(-0.2, Math.min(0.24, s.squash));
  }
  draw(g, x, y, size, lean = 0, flip = 1) {
    const s = this.s, m = this.mood; g.save(); g.translate(x, y); g.rotate(lean); g.scale(size * flip, size); g.translate(0, -Math.max(0, s.hop));
    drawCat(g, this.coat, { ...s, wear: this.wear, open: Math.max(0.05, s.open), sad: m === 'sad' || m === 'worry', tail: Math.sin(this.t * (m === 'cheer' ? 7 : 1.9)), eye: m === 'cheer' ? 'joy' : m === 'sleep' ? 'sleep' : m === 'wow' || m === 'point' ? 'wink' : m === 'worry' ? 'star' : 'dot' });
    g.lineCap = 'round'; const n = this.t - (this.from || 0);
    if (m === 'cheer' || m === 'wow' || m === 'point') { const u = 0.85 + 0.15 * Math.sin(n * 12); for (const [a, l] of [[-2.5, 0.3], [-2.2, 0.36], [-1.92, 0.24]]) line(g, '#e9b73c', 0.1, () => { g.moveTo(Math.cos(a) * 1.75, -0.75 + Math.sin(a) * 1.55); g.lineTo(Math.cos(a) * (1.75 + l * u), -0.75 + Math.sin(a) * (1.55 + l * u)); }); }
    if (m === 'sleep') { g.fillStyle = BRUSH; for (let i = 0; i < 2; i++) { const u = (this.t * 0.4 + i * 0.5) % 1; g.globalAlpha = Math.sin(u * Math.PI); g.font = `${0.3 + u * 0.2}px "Mochiy Pop One",sans-serif`; g.fillText('z', -1.0 - u * 0.5, -1.8 - u * 0.5); } }
    if (m === 'worry') oval(g, 1.0, -1.45 + ((this.t * 0.8) % 1) * 0.3, 0.08, 0.13, '#8fd3f5');
    if (m === 'sad') for (const k of [-1, 1]) oval(g, k * 0.42, FACE + 0.13, 0.06, 0.08, '#8fd3f5');
    g.restore();
  }
}

// ---- 盤の絵。1マス=1、中心が原点 ----
// 毛色ではなく、色とシルエットで見分ける
const SHADOW = [
  (g) => { g.moveTo(-0.27, -0.02); g.lineTo(-0.26, -0.25); g.quadraticCurveTo(-0.24, -0.31, -0.18, -0.27); g.lineTo(-0.08, -0.19); g.quadraticCurveTo(0, -0.21, 0.08, -0.19); g.lineTo(0.18, -0.27); g.quadraticCurveTo(0.24, -0.31, 0.26, -0.25); g.lineTo(0.27, -0.02); g.bezierCurveTo(0.33, 0.13, 0.17, 0.23, 0, 0.23); g.bezierCurveTo(-0.17, 0.23, -0.33, 0.13, -0.27, -0.02); },
  (g) => { g.moveTo(-0.2, -0.13); g.lineTo(-0.2, -0.29); g.lineTo(-0.11, -0.24); g.lineTo(-0.02, -0.24); g.lineTo(0.05, -0.29); g.lineTo(0.06, -0.12); g.bezierCurveTo(0.17, -0.02, 0.17, 0.1, 0.17, 0.13); g.quadraticCurveTo(0.24, 0.1, 0.21, 0); g.quadraticCurveTo(0.2, -0.09, 0.27, -0.07); g.bezierCurveTo(0.36, 0.05, 0.31, 0.23, 0.14, 0.23); g.lineTo(-0.17, 0.23); g.bezierCurveTo(-0.24, 0.13, -0.16, 0.05, -0.16, -0.03); g.quadraticCurveTo(-0.2, -0.06, -0.2, -0.13); },
  (g) => { g.moveTo(-0.29, 0.0); g.lineTo(-0.3, -0.2); g.lineTo(-0.2, -0.13); g.lineTo(-0.11, -0.13); g.lineTo(-0.02, -0.2); g.lineTo(-0.01, -0.06); g.bezierCurveTo(0.17, -0.13, 0.32, -0.02, 0.32, 0.11); g.quadraticCurveTo(0.32, 0.2, 0.22, 0.2); g.lineTo(-0.22, 0.2); g.bezierCurveTo(-0.33, 0.19, -0.33, 0.08, -0.29, 0); },
  (g) => PAW(g, 0, -0.01, 0.53),
  (g) => { g.moveTo(-0.32, -0.05); g.lineTo(-0.32, -0.22); g.lineTo(-0.23, -0.16); g.lineTo(-0.16, -0.16); g.lineTo(-0.08, -0.22); g.lineTo(-0.07, -0.05); g.lineTo(0.14, -0.05); g.quadraticCurveTo(0.23, -0.05, 0.22, -0.2); g.quadraticCurveTo(0.24, -0.28, 0.3, -0.21); g.quadraticCurveTo(0.33, -0.05, 0.24, 0.05); g.lineTo(0.24, 0.21); g.lineTo(0.14, 0.21); g.lineTo(0.12, 0.11); g.lineTo(-0.08, 0.11); g.lineTo(-0.1, 0.21); g.lineTo(-0.2, 0.21); g.lineTo(-0.2, 0.08); g.quadraticCurveTo(-0.31, 0.06, -0.32, -0.05); },
];
const FLAT = { // できあがる必殺の予告（1色の形）
  dash: (g) => { g.save(); g.rotate(-0.785); g.beginPath(); g.moveTo(-0.2, -0.12); g.lineTo(0.08, -0.12); g.quadraticCurveTo(0.27, -0.1, 0.33, 0); g.quadraticCurveTo(0.27, 0.1, 0.08, 0.12); g.lineTo(-0.2, 0.12); g.closePath(); g.moveTo(-0.08, -0.12); g.lineTo(-0.27, -0.25); g.lineTo(-0.22, -0.08); g.moveTo(-0.08, 0.12); g.lineTo(-0.27, 0.25); g.lineTo(-0.22, 0.08); g.moveTo(-0.24, -0.06); g.lineTo(-0.36, 0); g.lineTo(-0.24, 0.06); g.fill(); g.restore(); },
  yarn: (g) => { g.beginPath(); g.arc(-0.03, 0.06, 0.21, 0, 7); g.fill(); g.lineWidth = 0.06; g.beginPath(); g.moveTo(0.1, -0.1); g.quadraticCurveTo(0.17, -0.25, 0.27, -0.2); g.stroke(); g.beginPath(); g.arc(0.29, -0.2, 0.055, 0, 7); g.fill(); },
  bell: (g) => star(g, 0, 0, 0.29),
};
const star = (g, x, y, r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.52 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); };
export const drawStar = star;
export const RAINBOW = ['#ff8597', '#ffb35c', '#ffe066', '#7ed58c', '#6cbcf5', '#b08bee'];
// ロケット。右向き。窓にもちゃが乗る。fire は炎の長さ
export const rocket = (g, c, fire = 0, upright = 0) => {
  const C = COLOR[c ?? 0]; g.lineJoin = g.lineCap = 'round';
  if (fire) for (const [k, col] of [[1, '#ffb347'], [0.55, '#fff3b0']]) { g.fillStyle = col; g.beginPath(); g.moveTo(-0.3, -0.13 * k); g.quadraticCurveTo(-0.34 - 0.3 * fire * k, -0.16 * k, -0.36 - 0.52 * fire * k, 0); g.quadraticCurveTo(-0.34 - 0.3 * fire * k, 0.16 * k, -0.3, 0.13 * k); g.fill(); }
  g.strokeStyle = INK; g.lineWidth = 0.045; g.fillStyle = C.bg;
  for (const k of [-1, 1]) { g.beginPath(); g.moveTo(-0.02, 0.18 * k); g.quadraticCurveTo(-0.17, 0.42 * k, -0.41, 0.4 * k); g.quadraticCurveTo(-0.33, 0.28 * k, -0.31, 0.12 * k); g.closePath(); g.fill(); g.stroke(); }
  const body = () => { g.beginPath(); g.moveTo(-0.33, -0.17); g.bezierCurveTo(-0.1, -0.29, 0.22, -0.27, 0.45, 0); g.bezierCurveTo(0.22, 0.27, -0.1, 0.29, -0.33, 0.17); g.quadraticCurveTo(-0.38, 0, -0.33, -0.17); };
  body(); g.fillStyle = '#fffaf1'; g.fill(); g.save(); g.clip(); g.fillStyle = C.bg; g.beginPath(); g.moveTo(0.24, -0.4); g.quadraticCurveTo(0.17, 0, 0.24, 0.4); g.lineTo(0.6, 0.4); g.lineTo(0.6, -0.4); g.fill(); g.fillStyle = C.hi; g.fillRect(-0.4, -0.3, 0.08, 0.6); g.restore(); body(); g.stroke();
  g.beginPath(); g.arc(-0.05, 0, 0.165, 0, 7); g.fillStyle = '#cfeeff'; g.fill(); g.save(); g.clip(); g.translate(-0.05, 0.035); g.rotate(-upright); g.scale(0.125, 0.125); g.translate(0, 0.78); drawCat(g, 'mocha', { eye: fire ? 'joy' : 'dot', mouth: fire ? 0.6 : 0 }); g.restore(); g.strokeStyle = INK; g.lineWidth = 0.045; g.beginPath(); g.arc(-0.05, 0, 0.165, 0, 7); g.stroke();
};
const DRAW = {
  cat(g, p) {
    const c = COLOR[p.c]; g.fillStyle = c.lo; rr(g, -0.465, -0.455, 0.93, 0.93, 0.25); g.fill(); g.fillStyle = c.bg; rr(g, -0.465, -0.465, 0.93, 0.87, 0.25); g.fill();
    g.fillStyle = 'rgba(255,255,255,.32)'; rr(g, -0.33, -0.42, 0.66, 0.075, 0.04); g.fill();
    g.save(); g.translate(0, p.h ? -0.02 : 0); g.fillStyle = g.strokeStyle = p.h ? '#fff' : c.hi; g.lineCap = g.lineJoin = 'round';
    if (p.h) FLAT[p.h](g); else { g.lineWidth = 0.045; g.beginPath(); SHADOW[p.c](g); g.closePath(); g.fill(); g.stroke(); } g.restore();
  },
  dash(g, p) { g.save(); const v = p.d === 'v'; if (v) g.rotate(-Math.PI / 2); g.fillStyle = 'rgba(95,70,59,.16)'; rr(g, -0.47, -0.25, 0.94, 0.5, 0.25); g.fill(); rocket(g, p.c, 0, v ? -Math.PI / 2 : 0); g.restore(); },
  yarn(g, p) {
    const c = COLOR[p.c ?? 0]; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 0.045;
    line(g, INK, 0.1, () => { g.moveTo(0.16, -0.24); g.quadraticCurveTo(0.24, -0.45, 0.36, -0.36); }); line(g, '#f1d3a3', 0.045, () => { g.moveTo(0.16, -0.24); g.quadraticCurveTo(0.24, -0.45, 0.36, -0.36); });
    g.fillStyle = '#ffb03b'; star(g, 0.37, -0.35, 0.15); g.fillStyle = '#fff3b0'; star(g, 0.37, -0.35, 0.08);
    g.fillStyle = '#4b5368'; g.strokeStyle = INK; g.lineWidth = 0.045; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(k * 0.31 - 0.03, -0.1); g.lineTo(k * 0.29 - 0.03, -0.37); g.lineTo(k * 0.08 - 0.03, -0.25); g.fill(); g.stroke(); }
    oval(g, -0.03, 0.08, 0.37, 0.35, '#4b5368'); g.beginPath(); g.ellipse(-0.03, 0.08, 0.37, 0.35, 0, 0, 7); g.stroke(); oval(g, -0.19, -0.08, 0.08, 0.05, 'rgba(255,255,255,.65)', -0.6); drawPaw(g, -0.03, 0.09, 0.32, c.bg);
  },
  bell(g) {
    g.save(); g.beginPath(); g.arc(0, 0, 0.42, 0, 7); g.clip(); RAINBOW.forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 0.6, (i * Math.PI) / 3 - 0.4, ((i + 1) * Math.PI) / 3 - 0.38); g.fill(); }); g.restore();
    oval(g, 0, 0, 0.27, 0.27, 'rgba(255,255,255,.55)'); g.fillStyle = '#fff'; star(g, 0, 0, 0.25); g.strokeStyle = INK; g.lineWidth = 0.045; g.beginPath(); g.arc(0, 0, 0.42, 0, 7); g.stroke(); oval(g, -0.2, -0.24, 0.09, 0.055, 'rgba(255,255,255,.9)', -0.7);
  },
  box(g, p) {
    g.strokeStyle = INK; g.lineWidth = 0.04; g.lineJoin = 'round'; g.fillStyle = '#e8b980'; rr(g, -0.44, -0.4, 0.88, 0.82, 0.09); g.fill(); g.fillStyle = '#f5d3a2'; rr(g, -0.44, -0.4, 0.88, 0.25, 0.09); g.fill(); g.fillStyle = '#fff0cf'; g.fillRect(-0.09, -0.38, 0.18, 0.34);
    rr(g, -0.44, -0.4, 0.88, 0.82, 0.09); g.stroke(); line(g, INK, 0.03, () => { g.moveTo(-0.42, -0.15); g.lineTo(-0.09, -0.15); g.moveTo(0.09, -0.15); g.lineTo(0.42, -0.15); }); drawPaw(g, 0, 0.15, 0.28, '#c78f58');
    if (p.hp > 1) { line(g, '#f0657b', 0.1, () => { g.moveTo(-0.42, 0.01); g.lineTo(0.42, 0.01); g.moveTo(-0.25, -0.38); g.lineTo(-0.25, 0.4); }); oval(g, -0.35, -0.05, 0.1, 0.07, '#ff97a8', 0.5); oval(g, -0.15, -0.05, 0.1, 0.07, '#ff97a8', -0.5); }
  },
  balloon(g) {
    line(g, INK, 0.03, () => { g.moveTo(0, 0.3); g.quadraticCurveTo(0.09, 0.38, 0, 0.47); }); g.strokeStyle = INK; g.lineWidth = 0.04; g.fillStyle = '#ffb27c'; g.beginPath(); g.moveTo(-0.07, 0.37); g.lineTo(0.07, 0.37); g.lineTo(0, 0.27); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.ellipse(0, -0.07, 0.35, 0.37, 0, 0, 7); g.fill(); g.stroke();
    oval(g, -0.15, -0.23, 0.06, 0.1, 'rgba(255,255,255,.8)', 0.6);
  },
  fish(g) {
    g.strokeStyle = INK; g.lineWidth = 0.04; g.lineJoin = 'round'; g.fillStyle = '#fffaf1'; g.beginPath(); g.ellipse(0, 0.2, 0.45, 0.19, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#ff9d7e'; g.beginPath(); g.moveTo(-0.4, 0.0); g.bezierCurveTo(-0.24, -0.33, 0.1, -0.29, 0.22, -0.05); g.quadraticCurveTo(0.32, -0.24, 0.42, -0.22); g.quadraticCurveTo(0.35, 0.0, 0.42, 0.2); g.quadraticCurveTo(0.32, 0.2, 0.22, 0.05); g.bezierCurveTo(0.06, 0.29, -0.26, 0.27, -0.4, 0); g.fill(); g.stroke(); oval(g, -0.22, -0.04, 0.045, 0.055, '#47322a'); oval(g, -0.12, 0.07, 0.055, 0.032, '#ff7a7a');
  },
  mat(g, p) {
    const two = (p.n ?? 1) > 1, top = two ? -0.04 : 0.1; g.fillStyle = two ? '#f58aa0' : '#8fd8cd'; g.strokeStyle = INK; g.lineWidth = 0.035; g.lineJoin = 'round'; rr(g, -0.48, top, 0.96, 0.46 - top, 0.12); g.fill(); g.stroke(); g.fillStyle = '#fffaf1'; rr(g, -0.48, top, 0.96, 0.13, 0.065); g.fill(); g.stroke(); for (const x of [-0.27, 0, 0.27]) oval(g, x, 0.34, 0.045, 0.045, 'rgba(255,255,255,.85)');
  },
  punch(g) { g.fillStyle = '#fffaf1'; g.strokeStyle = INK; g.lineWidth = 0.05; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-0.17, 0.46); g.lineTo(-0.2, 0.1); g.bezierCurveTo(-0.5, -0.05, -0.4, -0.45, 0, -0.44); g.bezierCurveTo(0.4, -0.45, 0.5, -0.05, 0.2, 0.1); g.lineTo(0.17, 0.46); g.closePath(); g.fill(); g.stroke(); drawPaw(g, 0, -0.14, 0.42, '#ff9aa5'); },
  lane(g) { rocket(g, 0); },
  mix(g) { g.lineCap = 'round'; g.lineWidth = 0.12; for (const [k, c] of [[0, '#62b4f3'], [Math.PI, '#ff8597']]) { g.save(); g.rotate(k); g.strokeStyle = g.fillStyle = c; g.beginPath(); g.arc(0, 0, 0.32, 0.35, 2.6); g.stroke(); g.beginPath(); g.moveTo(-0.46, 0); g.lineTo(-0.12, 0.14); g.lineTo(-0.4, 0.34); g.fill(); g.restore(); } drawPaw(g, 0, 0, 0.27, INK); },
  coin(g) { oval(g, 0, 0, 0.42, 0.42, INK); oval(g, 0, 0, 0.37, 0.37, '#ffd65c'); drawPaw(g, 0, 0, 0.38, '#d99a1c'); },
};
export const draw = (g, p, x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); DRAW[p.k](g, p); g.restore(); };
let cache = new Map(), size = 0;
export const resize = (px) => { if (px !== size) { size = px; cache = new Map(); } };
export const sprite = (p) => {
  const k = p.k + (p.k === 'bell' ? '' : p.c ?? '') + (p.d ?? '') + (p.hp ?? p.n ?? '') + (p.h ?? '') + (p.f ?? '');
  let c = cache.get(k);
  if (!c) { c = document.createElement('canvas'); c.width = c.height = Math.ceil(size * 1.24); draw(c.getContext('2d'), p, c.width / 2, c.height / 2, size); cache.set(k, c); }
  return c;
};
export const icon = (p) => { const c = document.createElement('canvas'); c.width = c.height = 132; draw(c.getContext('2d'), p, 66, p.k === 'mat' ? 34 : 68, p.k === 'mat' ? 126 : 126); return c; };
export const portrait = (coat, mood, wear, w = 480, h = 400) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const p = new Pet(coat, 1); p.wear = wear; p.set(mood); for (let i = 0; i < 70; i++) p.step(1 / 60); p.s.open = 1; p.draw(c.getContext('2d'), w * 0.49, h * 0.95, h / 3.15); return c; };
// 背景：やわらかい空と丘
export const sky = () => {
  const cloud = (x, y, k, o) => `<g fill="#fff" opacity="${o}" transform="translate(${x} ${y}) scale(${k})"><ellipse rx="86" ry="27"/><circle cx="-30" cy="-18" r="29"/><circle cx="14" cy="-28" r="38"/><circle cx="52" cy="-11" r="25"/></g>`;
  const house = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})" stroke="#5f463b" stroke-width="4" stroke-linejoin="round"><path d="M-38 0v-46h76V0z" fill="#fffaf1"/><path d="M-50-44L-42-84-18-70H18L42-84 50-44z" fill="${c}"/><path d="M-10 0v-20a10 10 0 0 1 20 0V0z" fill="#f3c28a"/></g>`;
  let s = '<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9e6f7"/><stop offset=".62" stop-color="#e9f7f4"/><stop offset=".8" stop-color="#fff3dc"/></linearGradient></defs><rect width="900" height="900" fill="url(#sk)"/>';
  s += cloud(270, 150, 1, 0.95) + cloud(610, 250, 1.2, 0.85) + cloud(330, 420, 0.85, 0.7) + cloud(720, 90, 0.7, 0.9);
  s += '<path d="M0 640Q170 540 340 630T700 600T900 640V900H0z" fill="#d3efc9"/>' + house(330, 628, 0.9, '#ff9fae') + house(610, 606, 0.75, '#9fd0f5') + '<path d="M0 720Q220 620 460 710T900 690V900H0z" fill="#b5e3ae"/><path d="M0 800Q260 730 480 790T900 775V900H0z" fill="#98d596"/>';
  for (let i = 0; i < 26; i++) { const x = (i * 137) % 900, y = 740 + ((i * 53) % 140); s += `<g transform="translate(${x} ${y})" fill="${['#fff', '#ffd0d9', '#fff0a8'][i % 3]}"><circle cx="-5" r="5"/><circle cx="5" r="5"/><circle cy="-5" r="5"/><circle cy="5" r="5"/><circle r="3.500" fill="#ffc34d"/></g>`; }
  return s;
};
