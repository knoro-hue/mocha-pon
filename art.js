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
// 猫の手。指先のふくらみは浅く、手首へ細くなる。手首の切れ目は毛先
const mitt = (g, o = 0) => { // 輪郭。o だけ太らせる
  g.beginPath(); g.ellipse(0, -0.03, 0.335 + o, 0.265 + o, 0, 0, 7); g.fill(); for (const [x, y, r] of [[-0.225, -0.165, 0.128], [-0.083, -0.262, 0.138], [0.083, -0.262, 0.138], [0.225, -0.165, 0.128]]) { g.beginPath(); g.arc(x, y, r + o, 0, 7); g.fill(); }
  g.beginPath(); g.moveTo(-0.33 - o, -0.03); g.bezierCurveTo(-0.33 - o, 0.17, -0.225 - o, 0.2, -0.215 - o, 0.36); g.lineTo(-0.225 - o, 0.43 + o); for (const [x, y] of [[-0.13, 0.385], [-0.085, 0.475], [0, 0.4], [0.085, 0.475], [0.13, 0.385]]) g.lineTo(x, y + o); g.lineTo(0.225 + o, 0.43 + o); g.lineTo(0.215 + o, 0.36); g.bezierCurveTo(0.225 + o, 0.2, 0.33 + o, 0.17, 0.33 + o, -0.03); g.closePath(); g.fill();
};
export const hand = (g, fur = '#fffaf1', bean = '#ff9aa5', ink = INK, w = 0.042) => {
  g.lineCap = g.lineJoin = 'round'; g.fillStyle = ink; mitt(g, w); g.fillStyle = fur; mitt(g);
  g.strokeStyle = ink; g.lineWidth = w * 0.72; g.beginPath(); for (const [x, y, X, Y] of [[-0.172, -0.262, -0.145, -0.185], [0, -0.365, 0, -0.27], [0.172, -0.262, 0.145, -0.185]]) { g.moveTo(x, y); g.lineTo(X, Y); } g.stroke(); // 指のさかい目
  g.fillStyle = bean; for (const k of [-1, 1]) { g.beginPath(); g.ellipse(k * 0.232, -0.135, 0.048, 0.066, k * 0.5, 0, 7); g.fill(); g.beginPath(); g.ellipse(k * 0.082, -0.232, 0.05, 0.07, k * 0.14, 0, 7); g.fill(); }
  g.beginPath(); g.moveTo(0, -0.105); g.bezierCurveTo(0.075, -0.105, 0.095, -0.035, 0.15, 0.015); g.bezierCurveTo(0.215, 0.085, 0.135, 0.165, 0.062, 0.125); g.quadraticCurveTo(0, 0.1, -0.062, 0.125); g.bezierCurveTo(-0.135, 0.165, -0.215, 0.085, -0.15, 0.015); g.bezierCurveTo(-0.095, -0.035, -0.075, -0.105, 0, -0.105); g.fill();
  g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(-0.05, -0.03, 0.035, 0.022, -0.6, 0, 7); g.fill();
};
export const drawPaw = (g, x, y, s, c) => { g.fillStyle = c; g.beginPath(); PAW(g, x, y, s); g.fill(); };

// ---- 猫。まんまるの毛玉に、筆の太い線とほっぺの斜線 ----
const BRUSH = '#41322d';
const COAT = { // base 地の色 / patch 毛色 / dark 濃いぶち / shade 毛先の影
  mocha: { eye: '#c9b04e', base: '#fffdf8', patch: '#bf9670', dark: '#6a4c3b', shade: '#eadccb', tail: '#a98467', gold: '#dfae72', long: 1 },
  tora: { eye: '#8fbd62', base: '#fff9ee', patch: '#f6bd72', dark: '#e2954a', shade: '#f6e0be', tail: '#f0ae62' },
  blue: { eye: '#e6b13c', base: '#c3d1de', patch: '#a9bccd', dark: '#8299b0', shade: '#dbe5ee', tail: '#9db2c7', solid: 1 },
  kuro: { eye: '#f0cf4a', base: '#756b7e', patch: '#5f566a', dark: '#4b4356', shade: '#867c8f', tail: '#5f566a', solid: 1 },
  shiro: { eye: '#7db9e4', long: 1, base: '#fffdf9', patch: '#f8ecdc', dark: '#f0dcc4', shade: '#f0e4d6', tail: '#fbf2e6' },
  kiji: { eye: '#a3c25e', base: '#fff6e6', patch: '#a89172', dark: '#6b5745', shade: '#ead9c0', tail: '#8d765c' },
  siam: { eye: '#6fb2ea', base: '#fff8ea', patch: '#f3e2c8', dark: '#8a6a58', shade: '#eadac4', tail: '#7a5c4d', ear: '#8a6a58' },
  sabi: { eye: '#e5a23e', base: '#7a6256', patch: '#d2935e', dark: '#453731', shade: '#8f766a', tail: '#5c4840', solid: 1 },
  momo: { eye: '#d98a5a', long: 1, base: '#fff3f5', patch: '#ffc2cf', dark: '#f59bb0', shade: '#ffdfe6', tail: '#ffb3c3' },
  gin: { eye: '#8fbd62', base: '#fbfcfd', patch: '#c2cad3', dark: '#7d8894', shade: '#dfe5ea', tail: '#aab4bf' },
  hachi: { eye: '#e6b13c', base: '#fffefb', patch: '#625c69', dark: '#46414d', shade: '#e8e4e6', tail: '#625c69' },
  yuzu: { eye: '#7dbb78', long: 1, base: '#fffdf2', patch: '#ffe9a6', dark: '#f0cd6c', shade: '#fbf0cc', tail: '#fbe092' },
  anko: { eye: '#e5a23e', long: 1, base: '#a5766a', patch: '#8d6054', dark: '#6f483e', shade: '#b98c80', tail: '#8d6054', solid: 1 },
  mint: { eye: '#55b48e', long: 1, base: '#f3fcf7', patch: '#b2e2cd', dark: '#83c8ac', shade: '#d9f1e6', tail: '#a0d9c0' },
};
// ワンコ。dog は耳の形（stand=立ち耳 flop=たれ耳）
Object.assign(COAT, {
  mame: { eye: '#8a5a3c', base: '#fff8ea', patch: '#efb068', dark: '#d58e45', shade: '#f3dfbf', tail: '#efb068', dog: 'stand', brow: '#fff3da' },
  koron: { eye: '#7a4f35', long: 1, base: '#fffcf5', patch: '#e2a066', dark: '#b9743d', shade: '#efe0cb', tail: '#e2a066', dog: 'stand', big: 1 },
  moco: { eye: '#6d4630', long: 1, base: '#d9a77c', patch: '#c98f63', dark: '#a87049', shade: '#e6bd98', tail: '#c98f63', dog: 'flop', solid: 1 },
  yuki: { eye: '#7db9e4', long: 1, base: '#fdfeff', patch: '#93a1b8', dark: '#66748c', shade: '#dde6ef', tail: '#93a1b8', dog: 'stand', brow: '#fff' },
  goma: { eye: '#6d4630', base: '#fdf8f0', patch: '#b3a598', dark: '#7d7067', shade: '#e8dfd5', tail: '#b3a598', dog: 'stand', brow: '#fff' },
  buchi: { eye: '#7a5540', base: '#fffefb', patch: '#fffefb', dark: '#5a525c', shade: '#ebe6e2', tail: '#fffefb', ear: '#5a525c', dog: 'flop' },
});
// 町のお店の店番と、お客さん。[目, 地の色, 毛色, 濃い色, もよう(stripe/point/spot/solid), 長毛]
const mixc = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const more = (list) => { for (const id in list) { const [eye, base, patch, dark, m, long] = list[id]; COAT[id] = { eye, base, patch, dark, shade: mixc(base, dark, m === 'solid' ? 0.15 : 0.2), tail: m === 'point' ? dark : patch, ...(m === 'solid' ? { solid: 1 } : m && { mark: m }), ...(m === 'point' && { ear: dark }), ...(long && { long: 1 }) }; } };
more({
  maro: ['#8fbd62', '#fffdf8', '#c99a72', '#94674a', 'spot'], yuge: ['#7db9e4', '#f6f7fa', '#d3d9e4', '#aab4c6', '', 1], lila: ['#c98ad0', '#fbf6ff', '#d5c0ee', '#b094d4', '', 1], pico: ['#f0cf4a', '#6f8fd0', '#5a79bd', '#43609f', 'solid'],
  hina: ['#c98f3f', '#fffbe8', '#ffdc7c', '#eab54e', ''], melo: ['#e08a5a', '#fff5ec', '#ffc4a3', '#ee9c78', ''], popo: ['#8a5a3c', '#fffaf0', '#f3dfae', '#d9ad66', 'spot'], kururi: ['#4d9fc0', '#f3fcfd', '#a5dce2', '#74bcc8', 'stripe'],
  taiga: ['#8fbd62', '#fff3e0', '#e8924e', '#8c4c2c', 'stripe'], neji: ['#f0a94a', '#a5abb8', '#8c93a3', '#6a7182', 'solid'], dango: ['#e6b13c', '#fffdf8', '#8a6a55', '#5e463a', 'spot'], kaze: ['#e6b13c', '#f2f9ff', '#a9cbe8', '#7fa9d0', 'stripe'],
  kogane: ['#7dbb78', '#fff6dc', '#e9bd5c', '#bd8a31', 'stripe'], ebi: ['#e6b13c', '#fff4ef', '#f39b83', '#d66e58', 'stripe'], hotaru: ['#f5df5a', '#5d6480', '#4c526d', '#3a3f57', 'solid'], nami: ['#fff0a0', '#8fd0d8', '#76bcc7', '#539daa', 'solid'],
  bell: ['#8fbd62', '#fffaf2', '#b98a96', '#8a5665', 'point'], mou: ['#e5a23e', '#fffefc', '#fffefc', '#4a4550', 'spot'], mimoza: ['#7dbb78', '#fcfdee', '#dfe58c', '#b9c25a', '', 1], ichigo: ['#8fbd62', '#fff4f5', '#ff9fae', '#e36d82', ''],
  ramune: ['#e08a9a', '#f4fbff', '#bfe3f7', '#8fc4e6', 'point'], rin: ['#6fb2ea', '#fdf4e8', '#dfc3a2', '#7f5b49', 'point'], chiffon: ['#a07a4a', '#fff9ee', '#ecd6b8', '#cfae86', '', 1], aoi: ['#f0cf4a', '#7e84b8', '#6b70a6', '#525787', 'solid'],
  ouji: ['#6fb2ea', '#fffef8', '#f7e3a5', '#dfb95c', '', 1], luna: ['#ffe58a', '#6a5b86', '#594b74', '#44395b', 'solid'], ten: ['#5aa7dc', '#ffffff', '#cfe6f8', '#9cc7e8', 'spot'],
  g0: ['#8fbd62', '#fff8ec', '#eab27a', '#c07f4c', 'stripe'], g1: ['#e6b13c', '#fdfdfd', '#9aa0a8', '#6d737c', 'stripe'], g2: ['#7db9e4', '#fffdf8', '#e9d2b4', '#c4a07a', 'spot'], g3: ['#f0cf4a', '#6b6470', '#59525e', '#454049', 'solid'],
  g4: ['#8fbd62', '#fff6ea', '#c9a27c', '#8d6a4e', ''], g5: ['#6fb2ea', '#fbf4ea', '#e6d3bd', '#84695a', 'point'], g6: ['#e5a23e', '#c6b3a0', '#b19c87', '#8f7a66', 'solid'], g7: ['#8fbd62', '#fffefb', '#fffefb', '#c98a55', 'spot'],
  g8: ['#e08a5a', '#fff6f2', '#f2c0ae', '#d4937d', ''],  g10: ['#8fbd62', '#fff3e2', '#f0a860', '#c9783c', 'spot'], g11: ['#7db9e4', '#ffffff', '#f3f0ec', '#d8cfc6', ''], g12: ['#e5a23e', '#e9c9a0', '#dcb588', '#b98d60', 'solid'], g13: ['#8fbd62', '#fffdf8', '#77707e', '#4d4754', 'spot'], g14: ['#6fb2ea', '#fff8f0', '#f1d9c0', '#b07c5c', 'point'], g15: ['#f0cf4a', '#f5ede4', '#b9a08a', '#7d634f', 'stripe'],
  g9: ['#e6b13c', '#aeb8c4', '#98a4b2', '#7a8796', 'solid'],
});
const markOf = (c) => COAT[c].mark || { kiji: 'stripe', tora: 'stripe', mocha: 'stripe', siam: 'point', buchi: 'spot' }[c];
const rnd = (n) => { let a = n * 48271 + 11; return () => (a = (a * 48271) % 2147483647) / 2147483647; };
// なめらかな輪郭の上の点と、外向きの向き
const curve = (P, n, open) => { const out = [], m = P.length, seg = open ? m - 1 : m; for (let i = 0; i < n; i++) { const t = (i / (open ? n - 1 : n)) * seg, k = Math.min(Math.floor(t), seg - 1), f = t - k, q = (j) => (open ? P[Math.max(0, Math.min(m - 1, j))] : P[(j + m) % m]), [a, b, c, d] = [q(k - 1), q(k), q(k + 1), q(k + 2)]; out.push([0, 1].map((e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * f + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * f * f + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * f * f * f))); } return out; };
// 毛の房。輪郭の点を、とがった毛先つきの線に変える。[根もと, 毛先, 次の根もと]
const tufts = (pts, len, seed, sag = 0.5, closed = true) => { const r = rnd(seed), out = [], n = pts.length; for (let i = 0; i < (closed ? n : n - 1); i++) { const a = pts[i], c = pts[(i + 1) % n], dx = c[0] - a[0], dy = c[1] - a[1], L = Math.hypot(dx, dy) || 1, k = len * (0.65 + r() * 0.7), nx = dy / L, ny = -dx / L, mx = (a[0] + c[0]) / 2 + nx * k, my = (a[1] + c[1]) / 2 + ny * k + sag * k; out.push([a, [mx + (r() - 0.5) * 0.02, my], c, r()]); } return out; };
// 筆の線。房ごとに太さと長さが変わり、ところどころ切れる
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
// もちゃの模様。向かって左は目の下から頬まで茶色、右は眉から下が白。額の白い筋は少し左寄り
const mochaMarks = (g, C) => {
  area(g, [[-0.2, -1.62], [-0.13, -1.42], [-0.12, -1.2], [-0.17, -1.02], [-0.3, -0.84], [-0.52, -0.72], [-0.7, -0.52], [-0.78, -0.3], [-0.72, 0.1]], [[-1.9, 0.3], [-1.9, -2.4], [-0.1, -2.4]], C.patch, 9, -0.07, 19);
  area(g, [[-0.04, -1.6], [0.1, -1.42], [0.24, -1.29], [0.5, -1.27], [0.78, -1.2], [0.98, -0.98], [1.08, -0.7], [1.1, -0.5], [0.86, -0.36], [0.8, 0.1]], [[1.9, 0.3], [1.9, -2.4], [-0.1, -2.4]], C.patch, 13, 0.07, 19);
  g.fillStyle = C.patch; g.fillRect(-0.24, -2.4, 0.4, 0.8); wash(g, 1.12, -1.08, 0.36, 0.5, C.gold, 0.95); wash(g, -1.2, -0.72, 0.36, 0.4, C.gold, 0.6); wash(g, 0.32, -1.5, 0.2, 0.26, C.gold, 0.7);
  wash(g, -0.44, -1.76, 0.4, 0.28, C.dark, 0.85, -0.3); wash(g, 0.5, -1.74, 0.42, 0.28, C.dark, 0.85, 0.3); wash(g, -0.42, -0.96, 0.34, 0.3, '#e3bf98', 0.75); wash(g, 1.0, -0.2, 0.3, 0.3, C.dark, 0.7); wash(g, -1.0, -0.2, 0.26, 0.3, C.dark, 0.6);
  // 額の黒い縞
  g.save(); g.fillStyle = '#3f2e28'; g.globalAlpha = 0.85; for (const [x, w, a, b, q] of [[0.03, 0.1, -2.1, -1.5, 0.02], [-0.28, 0.06, -2.0, -1.3, 0.05], [0.29, 0.055, -2.0, -1.42, 0.06], [-0.55, 0.05, -1.95, -1.42, -0.04], [0.56, 0.05, -1.95, -1.46, 0.08]]) { g.beginPath(); g.moveTo(x - w, a); g.quadraticCurveTo(x - w * 0.9, (a + b) / 2, x + q, b); g.quadraticCurveTo(x + w * 0.9, (a + b) / 2, x + w, a); g.fill(); } g.restore();
};
// ---- 毛束。流れ（flow）の向きに毛先がなびく。線は根もとが太く、毛先で細く消える ----
// 1束 = { a, c, tip, m1, m2, up }。up は、上流が a なら 1
const locks = (P, size, flow, seed) => { const r = rnd(seed), out = [], n = P.length; for (let i = 0; i < n; i++) { const a = P[i], c = P[(i + 1) % n], dx = c[0] - a[0], dy = c[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = dy / l, ny = -dx / l, mx = (a[0] + c[0]) / 2, my = (a[1] + c[1]) / 2, f = flow(mx, my), q = Math.hypot(...f) || 1, fx = f[0] / q, fy = f[1] / q, up = dx * fx + dy * fy >= 0, s = up ? a : c, e = up ? c : a, h = size(mx, my) * (0.55 + r() * 0.9), tip = [e[0] + nx * h * 0.75 + fx * h * 0.8, e[1] + ny * h * 0.75 + fy * h * 0.8], b1 = [s[0] + (tip[0] - s[0]) * 0.55 + nx * h * 0.28, s[1] + (tip[1] - s[1]) * 0.55 + ny * h * 0.28], b2 = [(tip[0] + e[0]) / 2 - fx * h * 0.12, (tip[1] + e[1]) / 2 - fy * h * 0.12]; out.push({ a, c, tip, m1: up ? b1 : b2, m2: up ? b2 : b1, s, e, b1, b2, h, r: r() }); } return out; };
const lockFill = (g, L) => { g.beginPath(); L.forEach((q, i) => { if (!i) g.moveTo(...q.a); g.quadraticCurveTo(...q.m1, ...q.tip); g.quadraticCurveTo(...q.m2, ...q.c); }); g.closePath(); };
// 根もとから毛先へ細くなる線
const taper = (g, a, m, b, w) => { const L = [], R = []; for (let i = 0; i <= 8; i++) { const t = i / 8, u = 1 - t, x = u * u * a[0] + 2 * u * t * m[0] + t * t * b[0], y = u * u * a[1] + 2 * u * t * m[1] + t * t * b[1], dx = u * (m[0] - a[0]) + t * (b[0] - m[0]), dy = u * (m[1] - a[1]) + t * (b[1] - m[1]), l = Math.hypot(dx, dy) || 1, k = (w / 2) * (0.25 + 0.75 * Math.min(1, t * 5)) * (1 - t ** 3 * 0.92); L.push([x - (dy / l) * k, y + (dx / l) * k]); R.push([x + (dy / l) * k, y - (dx / l) * k]); } g.beginPath(); [...L, ...R.reverse()].forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.fill(); };
const lockLine = (g, L, w, col = BRUSH) => { g.fillStyle = g.strokeStyle = col; g.lineCap = 'round'; for (const q of L) { if (q.h < 0.03) { g.lineWidth = w * 0.95; g.beginPath(); g.moveTo(...q.a); g.quadraticCurveTo(...q.m1, ...q.tip); g.quadraticCurveTo(...q.m2, ...q.c); g.stroke(); continue; } taper(g, q.s, q.b1, q.tip, w * (0.9 + q.r * 0.35)); if (q.r > 0.35) taper(g, q.e, q.b2, q.tip, w * 0.6); } };
// 面の中の毛束。葉の形の、うすい色の筆あと
const plumes = (g, n, seed, [x0, y0, x1, y1], flow, cols, skip, len, wide, al) => { const r = rnd(seed); g.save(); for (let i = 0; i < n; i++) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), k = r(), q = r(), w = r(); if (skip?.(x, y)) continue; const f = flow(x, y), a = Math.atan2(f[1], f[0]) + (k - 0.5) * 0.35, L = len * (0.6 + q * 0.8), W = wide * (0.6 + w * 0.7), B = 0.16 * (x < 0 ? 1 : -1), c = Math.cos(a), s = Math.sin(a), tx = x + Math.cos(a + B) * L, ty = y + Math.sin(a + B) * L; g.fillStyle = cols[i % cols.length]; g.globalAlpha = al * (0.6 + w * 0.6); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + c * L * 0.4 - s * W, y + s * L * 0.4 + c * W, tx, ty); g.quadraticCurveTo(x + c * L * 0.4 + s * W, y + s * L * 0.4 - c * W, x, y); g.fill(); } g.restore(); };
const down = (x, y) => [x * 0.6, Math.max(0.15, (y + 1.75) * 0.7) + 0.25];
// 輪郭の毛の流れ。頭のてっぺんは、まん中から左右へ、少し立ち上がる
const edge = (x, y) => (y < -1.42 ? [(x < 0 ? -1 : 1) * (0.5 + Math.abs(x)), -0.75 + Math.abs(x) * 0.9] : down(x, y));
// 毛色だけを、枠いっぱいに塗る。立体の頭にも使う
const marks = (g, coat) => {
  const C = COAT[coat], f = C.long ? 1 : 0.88; if (coat === 'mocha') return mochaMarks(g, C);
  const L = C.solid ? [[0, -1.9], [0.1, -1.2], [0.4, -0.7], [0.7, -0.3], [0.9, 0.1]] : [[0.06, -2.05], [0.13, -1.72], [0.27, -1.47], [0.6, -1.33], [0.9, -1.08], [1.0, -0.72], [1.0, -0.36], [0.92, 0.05]];
  for (const k of [-1, 1]) area(g, L.map(([x, y]) => [x * k * f, y + (k > 0 ? 0.05 : 0)]), [[1.9 * k, 0.3], [1.9 * k, -2.4], [0.05 * k, -2.4]], C.patch, k < 0 ? 9 : 13, k * 0.085 * (C.long ? 1 : 0.5));
  for (const k of [-1, 1]) { wash(g, k * 0.43, -1.8, 0.42, 0.32, C.dark, 0.95, k * 0.3); wash(g, k * 1.2 * f, -0.5, 0.3, 0.55, C.dark, 0.5); }
  if (markOf(coat) === 'stripe') { g.save(); g.fillStyle = C.dark; for (const [x, w, b] of [[0, 0.075, -1.42], [-0.26, 0.06, -1.45], [0.26, 0.06, -1.45]]) { g.beginPath(); g.moveTo(x - w, -2.1); g.quadraticCurveTo(x - w * 0.8, -1.7, x, b); g.quadraticCurveTo(x + w * 0.8, -1.7, x + w, -2.1); g.fill(); } g.strokeStyle = C.dark; g.lineCap = 'round'; g.lineWidth = 0.065; for (const k of [-1, 1]) for (const y of [-1.02, -0.84]) { g.beginPath(); g.moveTo(k * 1.2, y); g.quadraticCurveTo(k * 1.02, y + 0.03, k * 0.9, y - 0.01); g.stroke(); } g.restore(); }
  if (markOf(coat) === 'point') wash(g, 0, -0.86, 0.5, 0.42, C.dark, 0.75);
  if (markOf(coat) === 'spot') { oval(g, 0.5, -1.2, 0.34, 0.36, C.dark); oval(g, -0.62, -0.18, 0.2, 0.16, C.dark); }
};
const bodyArt = (coat) => cached('b' + coat, (g) => {
  const C = COAT[coat], long = C.long, P = curve(SHAPE[formOf(coat)], long ? 72 : 64), size = (x, y) => (y > -0.09 ? 0.004 : !long && y < -1.45 ? 0.008 : long ? (y < -1.42 ? 0.062 : y < -1.2 ? 0.07 : y < -0.4 ? 0.105 : 0.07) : 0.004), T = locks(P, size, long ? edge : down, 5);
  lockFill(g, T); g.fillStyle = C.base; g.fill(); g.save(); g.clip(); marks(g, coat); wash(g, 0, 0.05, 1.1, 0.26, C.shade, 0.8);
  const face = (x, y) => (x / 0.86) ** 2 + ((y + 0.95) / 0.44) ** 2 < 1, pale = (x, y) => (coat === 'mocha' ? (x < 0 ? x > -0.68 && y > -0.62 : x < 0.8 && y > -1.2) : !C.solid && Math.abs(x) < 0.86 && y > -1.0);
  if (long) {
    // 毛色の所：濃い束と明るい束を重ねる。白い所：影の束だけ
    plumes(g, 260, 41, [-1.25, -1.75, 1.25, -0.05], down, [C.dark, C.patch, C.gold || C.shade], (x, y) => face(x, y) || pale(x, y), 0.27, 0.045, 0.34);
    plumes(g, 150, 43, [-0.95, -0.6, 0.95, -0.02], down, [C.solid ? C.dark : C.shade, C.base], (x, y) => face(x, y) || !(pale(x, y) || C.solid), 0.3, 0.05, 0.6);
    // 顔のまわりから胸へ落ちる影
    wash(g, 0, -0.4, 0.7, 0.13, C.solid ? C.dark : C.shade, 0.9); g.fillStyle = C.solid ? C.dark : '#cbb8a8'; g.globalAlpha = 0.75; for (const [x, y, d, l] of [[-0.46, -0.46, -0.03, 0.2], [-0.27, -0.4, 0.02, 0.17], [-0.05, -0.37, 0.03, 0.16], [0.2, -0.38, -0.03, 0.17], [0.42, -0.44, -0.02, 0.2]]) taper(g, [x, y], [x + d * 0.2, y + l * 0.55], [x + d, y + l], 0.028); g.globalAlpha = 1;
  } else { plumes(g, 46, 41, [-1.0, -1.65, 1.0, -0.1], down, [C.dark, C.shade], (x, y) => face(x, y) || pale(x, y), 0.14, 0.018, 0.4); wash(g, 0, -0.4, 0.55, 0.1, C.solid ? C.dark : C.shade, 1); }
  g.restore(); lockLine(g, T.filter((q) => !(q.a[1] > -0.06 && q.c[1] > -0.06)), 0.044);
});
// しっぽ。長毛はふさふさ、短毛は細くて長い
const tailArt = (coat) => cached('t' + coat, (g) => {
  const C = COAT[coat]; g.lineCap = g.lineJoin = 'round';
  if (!C.long) { const P = () => { g.beginPath(); g.moveTo(0.62, -0.13); g.bezierCurveTo(1.15, 0.0, 1.38, -0.22, 1.27, -0.6); g.quadraticCurveTo(1.2, -0.92, 1.42, -1.02); }; for (const [w, c] of [[0.27, BRUSH], [0.18, C.tail]]) { P(); g.lineWidth = w; g.strokeStyle = c; g.stroke(); } if (markOf(coat) === 'stripe') line(g, C.dark, 0.06, () => { for (const y of [-0.42, -0.62, -0.82]) { g.moveTo(1.2, y); g.lineTo(1.33, y - 0.03); } }); return; }
  // 根もとから先へ、流れるように広がる
  const sweep = (x, y) => (y < -1.0 ? [0.75, -0.55 + (x - 1.4) * 2.2] : [x < 1.25 ? -0.25 : 0.75, -1]), T = locks(curve([[0.62, -0.03], [0.82, -0.22], [1.02, -0.42], [1.12, -0.76], [1.16, -1.12], [1.3, -1.34], [1.47, -1.3], [1.57, -1.02], [1.57, -0.64], [1.42, -0.24], [1.08, -0.02]], 25), (x, y) => (y > -0.14 ? 0.01 : 0.1), sweep, 31);
  lockFill(g, T); g.fillStyle = C.tail; g.fill(); g.save(); g.clip(); if (C.gold) wash(g, 1.4, -0.5, 0.3, 0.5, C.gold, 0.7); wash(g, 1.4, -1.25, 0.4, 0.3, C.dark, 0.85); plumes(g, 110, 47, [0.8, -1.35, 1.65, -0.02], (x) => [x < 1.25 ? -0.15 : 0.35, -1], [C.dark, C.solid ? C.shade : C.base, C.gold || C.shade], null, 0.32, 0.045, 0.32); g.restore(); lockLine(g, T, 0.044);
});
const earArt = (coat) => cached('e' + coat, (g) => { // 原点=付け根。右耳
  const C = COAT[coat], P = () => { g.beginPath(); g.moveTo(-0.36, 0.1); g.quadraticCurveTo(-0.12, -0.32, 0.14, -0.47); g.quadraticCurveTo(0.25, -0.53, 0.29, -0.4); g.quadraticCurveTo(0.37, -0.1, 0.33, 0.3); };
  P(); g.closePath(); g.fillStyle = C.ear || C.patch; g.fill(); g.save(); g.clip(); g.fillStyle = C.dark; g.globalAlpha = 0.45; g.beginPath(); g.ellipse(0.2, -0.46, 0.22, 0.2, 0, 0, 7); g.fill(); g.restore();
  g.fillStyle = '#ffc9cc'; g.beginPath(); g.moveTo(-0.1, 0.02); g.quadraticCurveTo(0.03, -0.22, 0.17, -0.31); g.quadraticCurveTo(0.24, -0.1, 0.2, 0.16); g.closePath(); g.fill();
  // 耳の中の、やわらかい毛
  g.fillStyle = C.solid ? C.shade : '#fffaf2'; g.globalAlpha = 0.95; for (const [x, y, X, Y, w] of [[-0.16, 0.08, 0.02, -0.14, 0.07], [-0.06, 0.13, 0.09, -0.12, 0.07], [0.05, 0.18, 0.15, -0.05, 0.06]]) taper(g, [x, y], [x + 0.03, Y], [X, Y], C.long ? w : w * 0.6); g.globalAlpha = 1;
  g.strokeStyle = BRUSH; g.lineCap = g.lineJoin = 'round'; g.lineWidth = 0.048; P(); g.stroke();
});
const FACE = -0.98;
const flopEar = (g, C, t) => { for (const k of [-1, 1]) { g.save(); g.translate(k * 0.78, -1.62); g.scale(k, 1); g.rotate(-t * 0.6); g.beginPath(); g.moveTo(-0.16, -0.12); g.bezierCurveTo(0.2, -0.3, 0.62, 0.05, 0.6, 0.52); g.bezierCurveTo(0.58, 0.86, 0.26, 0.84, 0.16, 0.52); g.quadraticCurveTo(0.06, 0.24, -0.16, -0.12); g.fillStyle = C.ear || C.dark; g.fill(); g.strokeStyle = BRUSH; g.lineWidth = 0.048; g.lineCap = g.lineJoin = 'round'; g.stroke(); g.restore(); } };
// くるんと巻いたしっぽ
const curl = (g, C, w) => { g.save(); g.translate(C.long ? 1.2 : 0.98, -0.5); g.rotate(w * 0.22); g.lineCap = 'round'; if (C.long) g.scale(1.2, 1.2); for (const [l, c] of [[0.42, BRUSH], [0.33, C.tail]]) { g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.arc(0.12, 0, 0.24, 2.4, 6.6); g.stroke(); } g.restore(); };
// 顔の線。o: lx,ly 向き / open 目の開き / eye 'dot'|'joy'|'sleep'|'star'|'wink' / mouth 0〜1
const face = (g, coat, o) => {
  const lx = 0, ly = FACE, gx = (o.lx || 0) * 0.022, gy = (o.ly || 0) * 0.016, // 目・鼻・口は体に固定。視線は、ひとみだけを目の中で動かす
     eye = o.eye || 'dot', open = o.open ?? 1, K = coat === 'kuro' ? '#17101c' : BRUSH; g.lineCap = g.lineJoin = 'round';
  for (const k of [-1, 1]) wash(g, k * 0.7 + lx * 0.8, ly + 0.21, 0.24, 0.16, '#ff9fae', 0.75); // ほっぺ
  const D = COAT[coat]; if (D.dog) { oval(g, lx * 1.2, ly + 0.17, 0.3, 0.2, D.solid ? D.shade : '#fffefa'); if (D.brow) for (const k of [-1, 1]) oval(g, k * 0.34 + lx, ly - 0.3, 0.1, 0.075, D.brow); }
  for (const k of [-1, 1]) {
    const x = k * 0.37 + lx * 1.1, y = ly, e = eye === 'wink' ? (k > 0 ? 'wink' : 'dot') : eye;
    line(g, K, 0.032, () => { const X = x + k * 0.03, d = o.sad ? 0.05 : -0.002; g.moveTo(X - k * 0.075, y - 0.268 - d); g.bezierCurveTo(X - k * 0.045, y - 0.32 - d * 0.5, X + k * 0.045, y - 0.32 + d * 0.5, X + k * 0.075, y - 0.268 + d); }); // 眉。ふだんは左右対称の、まるい山なり。困り顔だけハの字
    if (e === 'wink') line(g, K, 0.072, () => { g.moveTo(x + 0.13, y - 0.12); g.lineTo(x - 0.11, y - 0.005); g.lineTo(x + 0.13, y + 0.07); });
    else if (e === 'joy' || e === 'sleep' || open < 0.15) line(g, K, 0.07, () => { const d = e === 'joy' ? -1 : 1; g.moveTo(x - 0.13, y - d * 0.05); g.quadraticCurveTo(x, y + d * 0.13, x + 0.13, y - d * 0.05); });
    else { g.save(); g.translate(x, y); g.scale(1, open); oval(g, 0, 0, 0.158, 0.168, K); oval(g, 0, 0.008, 0.134, 0.143, D.eye || '#d9b24c'); g.save(); g.beginPath(); g.ellipse(0, 0.008, 0.134, 0.143, 0, 0, 7); g.clip(); oval(g, 0, -0.12, 0.17, 0.1, 'rgba(60,40,25,.38)'); oval(g, 0, 0.12, 0.1, 0.05, 'rgba(255,255,220,.45)'); g.restore(); g.translate(gx, gy); oval(g, 0, 0.0, 0.1, 0.116, '#1d1512'); const m = e === 'star' ? 1.35 : 1; oval(g, -0.045, -0.055, 0.042 * m, 0.045 * m, '#fff'); oval(g, 0.05, 0.055, 0.02 * m, 0.02 * m, '#fff'); g.restore(); }
  }
  for (const k of [-1, 1]) line(g, 'rgba(110,92,82,.5)', 0.012, () => { for (const [a, b, c] of [[0.13, 0.06, -0.05], [0.17, 0.12, 0.04]]) { const X = lx + k * 0.5, Y = ly + a; g.moveTo(X, Y); g.quadraticCurveTo(X + k * 0.25, Y + c * 0.6, X + k * 0.5, Y + b); } });
  const x = lx * 1.25, y = ly + 0.1, m = o.mouth || 0;
  if (m > 0.06 || eye === 'joy' || eye === 'wink') { const d = 0.1 + Math.max(m, eye === 'dot' ? 0 : 0.25) * 0.17; g.fillStyle = '#f58c94'; g.strokeStyle = K; g.lineWidth = 0.045; g.beginPath(); g.moveTo(x - 0.075, y + 0.075); g.quadraticCurveTo(x - 0.06, y + 0.07 + d, x, y + 0.07 + d); g.quadraticCurveTo(x + 0.06, y + 0.07 + d, x + 0.075, y + 0.075); g.fill(); g.stroke(); }
  line(g, K, 0.034, () => { g.moveTo(x, y + 0.03); g.lineTo(x, y + 0.065); g.moveTo(x - 0.14, y + 0.075); g.quadraticCurveTo(x - 0.08, y + 0.14, x, y + 0.065); g.quadraticCurveTo(x + 0.08, y + 0.14, x + 0.14, y + 0.075); }); if (D.dog) oval(g, x, y + 0.005, 0.085, 0.06, K); else { g.fillStyle = coat === 'kuro' ? '#c98a94' : '#ee8f90'; g.strokeStyle = K; g.lineWidth = 0.018; g.beginPath(); g.moveTo(x - 0.062, y - 0.03); g.quadraticCurveTo(x, y - 0.05, x + 0.062, y - 0.03); g.quadraticCurveTo(x + 0.045, y + 0.02, x, y + 0.036); g.quadraticCurveTo(x - 0.045, y + 0.02, x - 0.062, y - 0.03); g.fill(); g.stroke(); }
};
// 立体の頭に貼る絵。前（顔）と後ろを左右に並べる
const HEADBOX = [-1.18, -1.94, 2.36, 1.8];
export const coatOf = (coat) => COAT[coat], striped = (coat) => markOf(coat) === 'stripe';
// 毛色だけを変えた猫。f の中で drawCat(g, 'dye') と描くと、その色になる
export const dyed = (coat, f) => { COAT.dye = coat; f(); for (const k of ['b', 't', 'e']) layer.delete(k + 'dye'); delete COAT.dye; };
export const skin = (coat, wear = {}, o = {}) => {
  const S = 256, c = document.createElement('canvas'), g = c.getContext('2d'), C = COAT[coat], [x, y, w, h] = HEADBOX; c.width = S * 2; c.height = S; g.fillStyle = C.patch; g.fillRect(0, 0, S * 2, S);
  g.save(); g.beginPath(); g.rect(0, 0, S, S); g.clip(); g.scale(S / w, S / h); g.translate(-x, -y); g.fillStyle = C.base; g.fillRect(x, y, w, h); marks(g, coat); face(g, coat, o); g.lineCap = g.lineJoin = 'round'; WEAR[wear.face]?.draw(g, 0); g.restore();
  g.save(); g.translate(S, 0); g.strokeStyle = C.dark; g.lineCap = 'round'; g.lineWidth = 13; g.globalAlpha = 0.6; if (markOf(coat) === 'stripe') for (const X of [98, 128, 158]) { g.beginPath(); g.moveTo(X, 20); g.lineTo(X, 92); g.stroke(); } if (markOf(coat) === 'spot') { g.globalAlpha = 1; oval(g, 90, 80, 34, 28, C.dark); } g.restore(); return c;
};
// 立体の胴に貼る絵。真横から写す。右が胸、左がおしり
export const flank = (coat) => {
  const c = document.createElement('canvas'), g = c.getContext('2d'), C = COAT[coat]; c.width = c.height = 128; g.fillStyle = C.patch; g.fillRect(0, 0, 128, 128); g.lineCap = 'round';
  if (C.gold) wash(g, 30, 60, 40, 40, C.gold, 0.8); if (striped(coat)) { g.strokeStyle = C.dark; g.globalAlpha = coat === 'mocha' ? 0.6 : 0.95; g.lineWidth = 7; for (const X of [20, 42, 64, 86]) { g.beginPath(); g.moveTo(X, -4); g.quadraticCurveTo(X + 5, 28, X - 2, 56); g.stroke(); } g.globalAlpha = 1; } if (coat === 'sabi') for (const [X, Y, A] of [[30, 30, 16], [70, 48, 18], [96, 20, 12], [50, 80, 14]]) wash(g, X, Y, A * 1.4, A, C.dark, 1); if (markOf(coat) === 'spot') { oval(g, 44, 34, 22, 20, C.dark); oval(g, 84, 14, 14, 12, C.dark); } if (coat === 'yuki') wash(g, 60, 0, 90, 40, C.dark, 0.7);
  if (!C.solid) { g.fillStyle = C.base; g.beginPath(); g.moveTo(134, 10); for (let i = 0; i <= 16; i++) { const u = i / 16; g.lineTo(112 - u * 128 + (i % 2 ? 0 : 6), 34 + Math.min(1, u * 3.2) * 46 + (i % 2 ? -7 : 4)); } g.lineTo(-6, 134); g.lineTo(134, 134); g.fill(); } return c;
};
// 前足。up は 0=下 1=上げる
const paw = (g, k, up, C) => {
  const x = k * (0.42 + up * 0.78), y = -0.02 - up * 0.92; g.save(); g.translate(x, y); g.rotate(k * up * 0.35); g.fillStyle = C.solid ? C.shade : '#fffdf8'; g.strokeStyle = BRUSH; g.lineCap = g.lineJoin = 'round'; g.lineWidth = 0.048;
  if (up > 0.3) { g.rotate(k * 0.12); g.scale(0.78, 0.78); hand(g, C.solid ? C.shade : '#fffdf8', '#ff9fab', BRUSH, 0.06); }
  else { g.beginPath(); g.moveTo(-0.2, -0.1); g.quadraticCurveTo(-0.25, 0.07, -0.1, 0.08); g.quadraticCurveTo(0, 0.12, 0.1, 0.08); g.quadraticCurveTo(0.25, 0.07, 0.2, -0.1); g.fill(); g.stroke(); g.lineWidth = 0.034; g.beginPath(); g.moveTo(-0.065, 0.07); g.lineTo(-0.06, -0.02); g.moveTo(0.065, 0.07); g.lineTo(0.06, -0.02); g.stroke(); }
  g.restore();
};
// 全身。底の中央が原点。高さは約2.2、横は約2.9
export const drawCat = (g, coat, o = {}) => {
  const C = COAT[coat], sq = (o.squash || 0) + (o.nod || 0) * 0.45, t = o.ear || 0; g.save(); g.scale(1 + sq * 0.7, 1 - sq); g.rotate((o.tilt || 0) * 0.8);
  const W = o.wear || {}; WEAR[W.body]?.back?.(g);
  g.save(); g.translate(0.95, 0); g.rotate((o.tail || 0) * 0.1); g.translate(-0.95, 0); if (C.dog) curl(g, C, o.tail || 0); else paste(g, tailArt(coat)); g.restore();
  if (C.dog !== 'flop') for (const k of [-1, 1]) { g.save(); g.scale(k, 1); g.translate((C.long ? 0.75 : 0.7), C.long ? -1.58 : -1.52); g.rotate(0.16 + t * (k > 0 ? 0.8 : 1)); g.scale(C.big ? 1.45 : 1.22, C.big ? 1.45 : 1.22); paste(g, earArt(coat)); g.restore(); }
  paste(g, bodyArt(coat)); if (C.dog === 'flop') flopEar(g, C, t); g.lineCap = g.lineJoin = 'round'; WEAR[W.body]?.draw(g, 0, hullOf(coat)); g.save(); face(g, coat, o); g.lineCap = g.lineJoin = 'round'; WEAR[W.face]?.draw(g, 0); g.restore(); paw(g, -1, Math.max(0, o.armL || 0), C); paw(g, 1, Math.max(0, o.armR || 0), C); if (W.head) { g.save(); g.lineCap = g.lineJoin = 'round'; WEAR[W.head]?.draw(g); g.restore(); } g.restore();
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
    if (m === 'cheer') Object.assign(g, { armL: 0.92 + sin(t * 4) * 0.05, armR: 0.92 - sin(t * 4) * 0.05, hop: Math.max(0, sin((t - this.from) * 4.2)) * 0.16, tilt: sin((t - this.from) * 2.1) * 0.04, ear: 0.06 });
    else if (m === 'wow') Object.assign(g, { armL: 0.85 + sin(t * 3) * 0.03, nod: -0.04, ear: -0.12, tilt: -0.05 });
    else if (m === 'point') Object.assign(g, { armL: 1 + sin(t * 3) * 0.04, tilt: -0.07 });
    else if (m === 'worry') Object.assign(g, { ear: 0.32, tilt: sin(t * 1.6) * 0.02, nod: 0.04 });
    else if (m === 'sad') Object.assign(g, { ear: 0.45, nod: 0.12, ly: 0.8, tilt: 0.06 });
    else if (m === 'sleep') Object.assign(g, { nod: 0.1 + sin(t * 1.5) * 0.025, tilt: 0.12, ear: 0.15, squash: sin(t * 1.5) * 0.025, lx: 0, ly: 0.5 });
    if (this.side) { [g.armL, g.armR] = [g.armR, g.armL]; g.tilt *= m === 'wow' || m === 'point' ? -1 : 1; } // 画面の左にいる時は、右の手を上げる
    this.next -= dt; const blink = this.next < 0.13 && this.next > 0; if (this.next <= 0) this.next = 1.6 + ((t * 7.3) % 1) * 3; g.open = blink ? 0 : 1;
    const h = Math.min(dt, 0.05) / 3; // ばね。3回に分けて解き、コマ落ちしても暴れない
    for (const k in s) { const K = k === 'open' || k === 'mouth' ? 1400 : k === 'squash' ? 320 : k === 'hop' ? 900 : 130, D = 2 * Math.sqrt(K) * (k === 'squash' ? 0.32 : k === 'open' || k === 'mouth' || k === 'hop' ? 1 : 0.62); for (let i = 0; i < 3; i++) { this.v[k] += ((g[k] - s[k]) * K - this.v[k] * D) * h; s[k] += this.v[k] * h; } }
    s.squash = Math.max(-0.2, Math.min(0.24, s.squash));
  }
  draw(g, x, y, size, lean = 0, flip = 1) {
    const s = this.s, m = this.mood; g.save(); g.translate(x, y); g.rotate(lean); g.scale(size * flip, size); g.translate(0, -Math.max(0, s.hop));
    drawCat(g, this.coat, { ...s, wear: this.wear, open: Math.max(0.05, s.open), sad: m === 'sad' || m === 'worry', tail: Math.sin(this.t * (m === 'cheer' ? 3 : 1.9)), eye: m === 'cheer' ? 'joy' : m === 'sleep' ? 'sleep' : m === 'wow' || m === 'point' ? 'wink' : m === 'worry' ? 'star' : 'dot' });
    g.lineCap = 'round'; const n = this.t - (this.from || 0);
    if (m === 'cheer' || m === 'wow' || m === 'point') { const u = 0.92 + 0.08 * Math.sin(n * 5), q = this.side ? -1 : 1; for (const [a, l] of [[-2.5, 0.3], [-2.2, 0.36], [-1.92, 0.24]]) line(g, '#e9b73c', 0.1, () => { g.moveTo(Math.cos(a) * 1.75 * q, -0.75 + Math.sin(a) * 1.55); g.lineTo(Math.cos(a) * (1.75 + l * u) * q, -0.75 + Math.sin(a) * (1.55 + l * u)); }); }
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
    g.save(); g.beginPath(); g.arc(0, 0, 0.45, 0, 7); g.clip(); RAINBOW.forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 0.6, (i * Math.PI) / 3 - 0.4, ((i + 1) * Math.PI) / 3 - 0.38); g.fill(); }); g.restore();
    oval(g, 0, 0, 0.24, 0.24, 'rgba(255,255,255,.55)'); g.fillStyle = '#fff'; star(g, 0, 0, 0.22);
    g.strokeStyle = INK; g.lineWidth = 0.045; g.beginPath(); g.arc(0, 0, 0.455, 0, 7); g.stroke(); oval(g, -0.19, -0.22, 0.08, 0.05, 'rgba(255,255,255,.9)', -0.7);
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
  mouse(g) { // ネズミ。右向きでチーズをかかえる
    g.lineJoin = g.lineCap = 'round'; const pen = () => { g.strokeStyle = INK; g.lineWidth = 0.04; };
    oval(g, 0, 0.36, 0.36, 0.07, 'rgba(95,70,59,.18)');
    line(g, INK, 0.1, () => { g.moveTo(-0.26, 0.24); g.bezierCurveTo(-0.56, 0.26, -0.48, -0.1, -0.34, -0.12); }); line(g, '#ffb3bd', 0.045, () => { g.moveTo(-0.26, 0.24); g.bezierCurveTo(-0.56, 0.26, -0.48, -0.1, -0.34, -0.12); });
    for (const k of [-0.21, 0.25]) { oval(g, k, -0.24, 0.17, 0.17, '#aebbd0'); pen(); g.beginPath(); g.arc(k, -0.24, 0.17, 0, 7); g.stroke(); oval(g, k, -0.23, 0.095, 0.095, '#ffc2cb'); }
    g.fillStyle = '#c6d0e0'; g.beginPath(); g.ellipse(0.02, 0.08, 0.36, 0.3, 0, 0, 7); g.fill(); pen(); g.stroke(); oval(g, 0.02, 0.22, 0.2, 0.13, '#f4f6fb');
    for (const k of [-0.12, 0.16]) { oval(g, k, 0.0, 0.045, 0.06, '#47322a'); oval(g, k + 0.015, -0.02, 0.016, 0.02, '#fff'); } for (const k of [-0.22, 0.26]) oval(g, k, 0.09, 0.05, 0.03, '#ffb3bd');
    oval(g, 0.02, 0.07, 0.04, 0.03, '#ff8597'); g.fillStyle = '#ffd65c'; g.beginPath(); g.moveTo(-0.13, 0.36); g.lineTo(0.17, 0.36); g.lineTo(0.17, 0.24); g.lineTo(-0.13, 0.3); g.closePath(); g.fill(); g.lineWidth = 0.03; g.stroke();
  },
  web(g) { // からまり毛糸
    g.lineJoin = g.lineCap = 'round'; g.fillStyle = '#f6a5bd'; rr(g, -0.45, -0.45, 0.9, 0.9, 0.3); g.fill(); g.save(); rr(g, -0.45, -0.45, 0.9, 0.9, 0.3); g.clip();
    for (const [w, c] of [[0.1, '#d9708f'], [0.055, '#ffd3de']]) { g.strokeStyle = c; g.lineWidth = w; for (let i = -3; i < 4; i++) { g.beginPath(); g.moveTo(-0.55, i * 0.24 - 0.1); g.bezierCurveTo(-0.2, i * 0.24 - 0.34, 0.2, i * 0.24 + 0.34, 0.55, i * 0.24 + 0.1); g.stroke(); } for (const x of [-0.24, 0.05, 0.3]) { g.beginPath(); g.moveTo(x - 0.1, -0.55); g.bezierCurveTo(x + 0.22, -0.2, x - 0.22, 0.2, x + 0.1, 0.55); g.stroke(); } }
    g.restore(); g.strokeStyle = INK; g.lineWidth = 0.045; rr(g, -0.45, -0.45, 0.9, 0.9, 0.3); g.stroke();
    for (const [x, y, a] of [[0.43, -0.3, -0.6], [-0.43, 0.32, 2.5]]) { g.save(); g.translate(x, y); g.rotate(a); line(g, INK, 0.1, () => { g.moveTo(-0.08, 0); g.quadraticCurveTo(0.03, -0.1, 0.07, 0.04); }); line(g, '#ffd3de', 0.05, () => { g.moveTo(-0.08, 0); g.quadraticCurveTo(0.03, -0.1, 0.07, 0.04); }); g.restore(); }
  },
  ice(g, p) { // 氷づけ。1回で、ひびが入る
    DRAW.cat(g, { c: p.c }); g.save(); g.lineJoin = g.lineCap = 'round'; g.fillStyle = 'rgba(214,243,255,.66)'; rr(g, -0.48, -0.48, 0.96, 0.96, 0.16); g.fill(); g.strokeStyle = '#6fb7d6'; g.lineWidth = 0.05; g.stroke();
    line(g, '#fff', 0.07, () => { g.moveTo(-0.34, -0.08); g.lineTo(-0.08, -0.34); g.moveTo(-0.34, 0.12); g.lineTo(-0.24, 0.02); });
    if (p.hp < 2) { line(g, '#5a9dbd', 0.05, () => { g.moveTo(0.1, -0.47); g.lineTo(0.0, -0.2); g.lineTo(0.2, -0.02); g.lineTo(0.02, 0.2); g.lineTo(0.14, 0.47); g.moveTo(0.2, -0.02); g.lineTo(0.47, 0.08); g.moveTo(0.02, 0.2); g.lineTo(-0.3, 0.32); }); } g.restore();
  },
  cbox(g, p) { // 同じ色のとなりだけで、こわれる箱
    const c = COLOR[p.c] ?? { bg: '#fffaf1', lo: '#d9c8b4', hi: '#fff' }; g.lineJoin = 'round'; g.fillStyle = c.lo; rr(g, -0.45, -0.42, 0.9, 0.86, 0.1); g.fill(); g.fillStyle = c.bg; rr(g, -0.45, -0.42, 0.9, 0.3, 0.1); g.fill(); g.strokeStyle = INK; g.lineWidth = 0.045; rr(g, -0.45, -0.42, 0.9, 0.86, 0.1); g.stroke(); line(g, INK, 0.035, () => { g.moveTo(-0.44, -0.12); g.lineTo(0.44, -0.12); });
    oval(g, 0, 0.14, 0.21, 0.21, '#fffaf1'); g.beginPath(); g.arc(0, 0.14, 0.21, 0, 7); g.lineWidth = 0.035; g.stroke(); if (COLOR[p.c]) drawPaw(g, 0, 0.14, 0.27, c.bg); else [0, 1, 2, 3].forEach((i) => oval(g, i % 2 ? 0.075 : -0.075, 0.065 + (i >> 1) * 0.15, 0.06, 0.06, COLOR[i].bg)); g.fillStyle = 'rgba(255,255,255,.4)'; rr(g, -0.36, -0.36, 0.72, 0.07, 0.035); g.fill();
  },
  key(g) {
    g.lineJoin = g.lineCap = 'round'; const shape = () => { g.moveTo(-0.02, 0); g.lineTo(0.38, 0); g.moveTo(0.24, 0); g.lineTo(0.24, 0.17); g.moveTo(0.37, 0); g.lineTo(0.37, 0.21); };
    g.save(); g.rotate(0.7); line(g, INK, 0.21, shape); g.strokeStyle = INK; g.lineWidth = 0.22; g.beginPath(); g.arc(-0.2, 0, 0.17, 0, 7); g.stroke(); line(g, '#ffd65c', 0.12, shape); g.strokeStyle = '#ffd65c'; g.lineWidth = 0.13; g.beginPath(); g.arc(-0.2, 0, 0.17, 0, 7); g.stroke(); g.strokeStyle = '#fff3b0'; g.lineWidth = 0.04; g.beginPath(); g.arc(-0.2, 0, 0.19, 3.3, 4.9); g.stroke(); g.restore();
  },
  chest(g) {
    g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 0.045; g.fillStyle = '#b9794a'; rr(g, -0.44, -0.06, 0.88, 0.47, 0.07); g.fill(); g.stroke(); g.fillStyle = '#d3945c'; g.beginPath(); g.moveTo(-0.44, -0.04); g.quadraticCurveTo(-0.44, -0.4, -0.2, -0.4); g.lineTo(0.2, -0.4); g.quadraticCurveTo(0.44, -0.4, 0.44, -0.04); g.closePath(); g.fill(); g.stroke();
    for (const x of [-0.29, 0.21]) { g.fillStyle = '#ffd65c'; g.fillRect(x, -0.37, 0.08, 0.76); } g.fillStyle = '#ffd65c'; g.fillRect(-0.43, -0.09, 0.86, 0.08); g.fillStyle = '#ffe99a'; rr(g, -0.12, -0.14, 0.24, 0.28, 0.06); g.fill(); g.stroke(); oval(g, 0, -0.03, 0.04, 0.045, INK); g.fillStyle = INK; g.fillRect(-0.018, -0.02, 0.036, 0.1);
  },
  big(g, p) { // 2×2。中の数だけ、となりで消すとこわれる
    g.save(); g.scale(0.5, 0.5); g.scale(p.mini ? 1 : 2, p.mini ? 1 : 2); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 0.05; const W = p.mini ? 0.9 : 0.955; g.fillStyle = '#e2ab6b'; rr(g, -W, -W, W * 2, W * 2, 0.14); g.fill(); g.fillStyle = '#f5d3a2'; rr(g, -W, -W, W * 2, 0.5, 0.14); g.fill(); g.fillStyle = '#fff0cf'; g.fillRect(-0.16, -W, 0.32, 0.72); g.strokeStyle = INK; rr(g, -W, -W, W * 2, W * 2, 0.14); g.stroke(); line(g, INK, 0.035, () => { g.moveTo(-W, -0.46); g.lineTo(-0.16, -0.46); g.moveTo(0.16, -0.46); g.lineTo(W, -0.46); });
    if (p.hp < 9 && p.hp) line(g, '#a06c3a', 0.05, () => { g.moveTo(-0.9, 0.1); g.lineTo(-0.62, 0.2); g.lineTo(-0.7, 0.42); if (p.hp < 5) { g.moveTo(0.9, -0.1); g.lineTo(0.62, 0.1); g.lineTo(0.76, 0.34); g.lineTo(0.55, 0.6); } });
    drawPaw(g, 0, 0.25, 1.05, '#c78f58'); if (p.hp) { g.scale(0.01, 0.01); g.font = '62px "Mochiy Pop One",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 16; g.strokeStyle = INK; g.strokeText(p.hp, 0, 30); g.fillStyle = '#fff'; g.fillText(p.hp, 0, 30); } g.restore();
  },
  mat(g, p) {
    const two = (p.n ?? 1) > 1, top = two ? -0.04 : 0.1; g.fillStyle = two ? '#f58aa0' : '#8fd8cd'; g.strokeStyle = INK; g.lineWidth = 0.035; g.lineJoin = 'round'; rr(g, -0.48, top, 0.96, 0.46 - top, 0.12); g.fill(); g.stroke(); g.fillStyle = '#fffaf1'; rr(g, -0.48, top, 0.96, 0.13, 0.065); g.fill(); g.stroke(); for (const x of [-0.27, 0, 0.27]) oval(g, x, 0.34, 0.045, 0.045, 'rgba(255,255,255,.85)');
  },
  punch(g) { g.save(); g.translate(0, -0.02); g.scale(0.98, 0.98); hand(g); g.restore(); },
  lane(g) { rocket(g, 0); },
  mix(g) { for (const [x, y, r, f] of [[-0.2, 0.15, -0.28, '#fffaf1'], [0.2, -0.13, 0.22, '#d9b48e']]) { g.save(); g.translate(x, y); g.rotate(r); g.scale(0.68, 0.68); hand(g, f); g.restore(); } },
  coin(g) { oval(g, 0, 0, 0.42, 0.42, INK); oval(g, 0, 0, 0.37, 0.37, '#ffd65c'); drawPaw(g, 0, 0, 0.38, '#d99a1c'); },
};
export const draw = (g, p, x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); DRAW[p.k](g, p); g.restore(); };
let cache = new Map(), size = 0;
export const resize = (px) => { if (px !== size) { size = px; cache = new Map(); } };
export const sprite = (p) => {
  const k = p.k + (p.c ?? '') + (p.d ?? '') + (p.hp ?? p.n ?? '') + (p.h ?? '') + (p.f ?? '') + (p.mini ?? '');
  let c = cache.get(k);
  if (!c) { c = document.createElement('canvas'); c.width = c.height = Math.ceil(size * (p.k === 'big' && !p.mini ? 2.12 : 1.24)); draw(c.getContext('2d'), p, c.width / 2, c.height / 2, size); cache.set(k, c); }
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
