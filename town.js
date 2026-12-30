// まち：2DHD風の箱庭。箱の建物＋ドット絵の住民を、奥ゆきのぼけと光で見せる
import * as T from './lib/three.js';
import { Pet, INK } from './art.js';
export const N = 18; // まちの1辺のマス
// size [横,奥] / pt にぎわい / lv 建てられるまちレベル / sale 1日の売上
export const BUILD = {
  hall: { tab: 0, name: '役場', price: 0, size: [3, 2], pt: 10, lv: 1, one: 1, h: 1.7, wall: '#fff1d6', roof: '#6fa8dc', top: 'gable', sign: 'paw', flag: 1 },
  house: { tab: 1, name: 'おうち', price: 250, size: [2, 2], pt: 12, lv: 1, h: 1.15, wall: '#ffe9cf', roof: '#f28b82', top: 'gable', chimney: 1, note: '友達を2匹よべる' },
  cafe: { tab: 0, name: 'カフェ', price: 400, size: [2, 2], pt: 20, lv: 1, sale: 25, h: 1.3, wall: '#f7dcc0', roof: '#8d6e63', top: 'flat', awn: ['#c0796a', '#fff6e6'], sign: 'cup', table: 1 },
  flower: { tab: 0, name: '花屋', price: 350, size: [2, 2], pt: 18, lv: 1, sale: 20, h: 1.15, wall: '#e4f5e1', roof: '#81c784', top: 'gable', awn: ['#f8a5b8', '#fff6f8'], sign: 'flower', pots: 1 },
  bakery: { tab: 0, name: 'パン屋', price: 550, size: [2, 2], pt: 24, lv: 2, sale: 32, h: 1.25, wall: '#fff0cf', roof: '#e0a45c', top: 'gable', awn: ['#e8a04c', '#fff8ea'], sign: 'bread', chimney: 1 },
  fish: { tab: 0, name: 'さかな屋', price: 600, size: [2, 2], pt: 26, lv: 2, sale: 35, h: 1.15, wall: '#dcecf7', roof: '#4f8fc0', top: 'gable', awn: ['#5b9bd5', '#ffffff'], sign: 'fish', crates: 1 },
  run: { tab: 1, name: 'ドッグラン', price: 500, size: [3, 3], pt: 26, lv: 2, park: 1 },
  post: { tab: 0, name: '郵便局', price: 700, size: [2, 2], pt: 28, lv: 3, sale: 38, h: 1.25, wall: '#fdeceb', roof: '#d9534f', top: 'gable', sign: 'mail' },
  book: { tab: 0, name: '本屋', price: 750, size: [2, 2], pt: 30, lv: 3, sale: 42, h: 1.7, wall: '#e9dff5', roof: '#8e6bb8', top: 'gable', awn: ['#9b7cc8', '#f7f2fc'], sign: 'book' },
  bath: { tab: 0, name: '銭湯', price: 1000, size: [3, 2], pt: 40, lv: 4, sale: 55, h: 1.25, wall: '#efe6d8', roof: '#54788c', top: 'gable', sign: 'bath', stack: 1 },
  clock: { tab: 0, name: '時計台', price: 1300, size: [2, 2], pt: 50, lv: 5, h: 3.0, wall: '#f5e3cc', roof: '#c96f5a', top: 'spire', clock: 1 },
  wheel: { tab: 0, name: 'かんらん車', price: 2500, size: [3, 2], pt: 90, lv: 6, sale: 90, wheel: 1 },
  tree: { tab: 2, name: '木', price: 30, size: [1, 1], pt: 2, lv: 1, tree: ['#6fb86a', '#8bd07f'] },
  sakura: { tab: 2, name: 'さくら', price: 60, size: [1, 1], pt: 4, lv: 1, tree: ['#f7a8c0', '#ffd0dd'] },
  bed: { tab: 2, name: '花だん', price: 25, size: [1, 1], pt: 2, lv: 1, bed: 1 },
  lamp: { tab: 2, name: '街灯', price: 50, size: [1, 1], pt: 3, lv: 1, lamp: 1 },
  bench: { tab: 2, name: 'ベンチ', price: 45, size: [1, 1], pt: 3, lv: 1, bench: 1 },
  stall: { tab: 2, name: 'やたい', price: 180, size: [1, 1], pt: 8, lv: 2, sale: 10, stall: 1 },
  fountain: { tab: 2, name: 'ふんすい', price: 450, size: [2, 2], pt: 22, lv: 3, fountain: 1 },
  statue: { tab: 2, name: 'もちゃ像', price: 900, size: [1, 1], pt: 35, lv: 4, statue: 1 },
};
export const PAINT = { path: { name: '石の道', price: 4, pt: 0.4 }, brick: { name: 'れんが道', price: 6, pt: 0.6 }, sand: { name: '土の道', price: 2, pt: 0.2 }, pond: { name: '池', price: 12, pt: 0.8 }, fence: { name: 'さく', price: 6, pt: 0.4 } };
export const TABS = ['おみせ', 'くらし', 'かざり', 'みち'];
const STEPS = [0, 45, 110, 200, 320, 480, 700, 1000, 1400];
export const fresh = () => ({ map: { ...Object.fromEntries(Array.from({ length: 7 }, (_, i) => [`8,${9 + i}`, 'path'])), ...Object.fromEntries(Array.from({ length: 7 }, (_, i) => [`${5 + i},12`, 'path'])) }, b: [{ k: 'hall', x: 7, y: 7, d: '' }, { k: 'house', x: 11, y: 9, d: '' }, { k: 'tree', x: 4, y: 7, d: '' }, { k: 'tree', x: 13, y: 7, d: '' }, { k: 'sakura', x: 5, y: 10, d: '' }, { k: 'bed', x: 6, y: 9, d: '' }, { k: 'lamp', x: 10, y: 11, d: '' }] });
export const score = (t) => Math.floor(t.b.reduce((a, b) => a + BUILD[b.k].pt, 0) + Object.values(t.map).reduce((a, k) => a + PAINT[k].pt, 0));
export const rank = (t) => { const s = score(t); let l = 1; while (l < STEPS.length && s >= STEPS[l]) l++; return { lv: l, s, from: STEPS[l - 1], to: STEPS[l] ?? null }; };
export const room4 = (t) => 2 + 2 * t.b.filter((b) => b.k === 'house').length; // 友達のよべる数

// ---- ドットの貼り絵 ----
const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); fn(g, w, h); return c; };
const tex = (c, rep) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.magFilter = T.NearestFilter; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
let sd = 5; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
const speck = (g, w, h, n, a) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${rnd() < 0.5 ? '90,60,40' : '255,255,255'},${a * rnd()})`; g.fillRect(Math.floor(rnd() * w), Math.floor(rnd() * h), 1 + Math.floor(rnd() * 2), 1); } };
const SKIN = {
  plain: (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); speck(g, w, h, 90, 0.22); },
  wood: (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8) { g.fillStyle = 'rgba(80,45,25,.3)'; g.fillRect(0, y, w, 1); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(0, y + 1, w, 1); g.fillStyle = 'rgba(80,45,25,.22)'; g.fillRect((y * 5 + 9) % w, y, 1, 8); } speck(g, w, h, 70, 0.2); },
  brick: (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 6) for (let x = 0; x < w; x += 12) { g.fillStyle = `rgba(90,50,30,${0.05 + rnd() * 0.16})`; g.fillRect((x + (y % 12 ? 6 : 0)) % w, y, 11, 5); g.fillStyle = 'rgba(80,45,30,.32)'; g.fillRect(0, y + 5, w, 1); g.fillRect((x + (y % 12 ? 5 : 11)) % w, y, 1, 5); } },
  tile: (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 8) { const X = (x + (y % 16 ? 4 : 0)) % w; g.fillStyle = `rgba(60,30,30,${rnd() * 0.14})`; g.fillRect(X, y, 8, 8); g.fillStyle = 'rgba(50,25,35,.36)'; g.fillRect(X, y + 7, 8, 1); g.fillRect(X, y + 5, 1, 2); g.fillRect((X + 7) % w, y + 5, 1, 2); g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(X + 1, y, 5, 1); } },
  leaf: (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.fillStyle = rnd() < 0.55 ? `rgba(40,70,50,${rnd() * 0.3})` : `rgba(255,255,235,${rnd() * 0.8})`; g.fillRect(Math.floor(rnd() * w), Math.floor(rnd() * h), 2 + Math.floor(rnd() * 2), 1 + Math.floor(rnd() * 2)); } },
};
const MATS = {}; let glowMat, glassMat;
const setup = () => { for (const k in SKIN) MATS[k] = new T.MeshLambertMaterial({ map: tex(cv(32, 32, SKIN[k]), 1), vertexColors: true, flatShading: k === 'leaf' }); glowMat = new T.MeshLambertMaterial({ vertexColors: true, emissive: 0xffd58a, emissiveIntensity: 0 }); glassMat = new T.MeshLambertMaterial({ color: 0x9fd6ea, emissive: 0xffbf5e, emissiveIntensity: 0 }); };
// 面を集めて、材質ごとに1つの形にする
class Kit {
  constructor() { this.p = {}; }
  bag(m) { return (this.p[m] ??= { v: [], n: [], u: [], c: [] }); }
  quad(m, a, b, c, d, col, uw, uh) { const o = this.bag(m), C = new T.Color(col), e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], l = Math.hypot(...n) || 1; for (const [q, u, v] of [[a, 0, 0], [b, uw, 0], [c, uw, uh], [a, 0, 0], [c, uw, uh], [d, 0, uh]]) { o.v.push(...q); o.n.push(n[0] / l, n[1] / l, n[2] / l); o.u.push(u, v); o.c.push(C.r, C.g, C.b); } return this; }
  // 中心 x,z と底 y。w,h,d は大きさ
  box(m, x, y, z, w, h, d, col, r = 0) {
    const s = Math.sin(r), k = Math.cos(r), P = (i, j, l) => { const a = (i * w) / 2, b = (l * d) / 2; return [x + a * k + b * s, y + j * h, z - a * s + b * k]; };
    this.quad(m, P(-1, 0, 1), P(1, 0, 1), P(1, 1, 1), P(-1, 1, 1), col, w, h).quad(m, P(1, 0, 1), P(1, 0, -1), P(1, 1, -1), P(1, 1, 1), col, d, h).quad(m, P(1, 0, -1), P(-1, 0, -1), P(-1, 1, -1), P(1, 1, -1), col, w, h).quad(m, P(-1, 0, -1), P(-1, 0, 1), P(-1, 1, 1), P(-1, 1, -1), col, d, h).quad(m, P(-1, 1, 1), P(1, 1, 1), P(1, 1, -1), P(-1, 1, -1), col, w, d); return this;
  }
  tri(m, a, b, c, col) { return this.quad(m, a, b, c, c, col, 1, 1); }
  // 切妻屋根。手前に大きな斜面が見える向き
  gable(x, y, z, w, h, d, col, wall) { const o = 0.16, W = w / 2 + o, D = d / 2 + o, t = 0.1; this.quad('tile', [x - W, y - t, z + D], [x + W, y - t, z + D], [x + W, y + h, z], [x - W, y + h, z], col, w * 1.2, h * 1.6).quad('tile', [x + W, y - t, z - D], [x - W, y - t, z - D], [x - W, y + h, z], [x + W, y + h, z], col, w * 1.2, h * 1.6); for (const k of [-1, 1]) this.quad('plain', ...(k > 0 ? [[x + w / 2, y, z + d / 2], [x + w / 2, y, z - d / 2], [x + w / 2, y + h * 0.9, z], [x + w / 2, y + h * 0.9, z]] : [[x - w / 2, y, z - d / 2], [x - w / 2, y, z + d / 2], [x - w / 2, y + h * 0.9, z], [x - w / 2, y + h * 0.9, z]]), wall, 1, 1); this.box('plain', x, y + h - 0.05, z, w + o * 2 + 0.04, 0.1, 0.14, '#fff6e6'); return this; }
  // 屋根の上の猫耳
  ears(x, y, z, gap, s, col) { for (const k of [-1, 1]) { const X = x + k * gap, a = [X - s, y, z + s * 0.35], b = [X + s, y, z + s * 0.35], c = [X + k * s * 0.35, y + s * 1.7, z]; this.tri('plain', a, b, c, col).tri('plain', b, [X, y, z - s], c, col).tri('plain', [X, y, z - s], a, c, col); this.tri('plain', [X - s * 0.5, y + s * 0.16, z + s * 0.35], [X + s * 0.5, y + s * 0.16, z + s * 0.35], [X + k * s * 0.25, y + s * 1.05, z + s * 0.2], '#ffc4cc'); } return this; }
  ball(m, x, y, z, r, col, sq = 1) { const g = new T.IcosahedronGeometry(r, 1), p = g.attributes.position, o = this.bag(m), C = new T.Color(col), n = g.attributes.normal; for (let i = 0; i < p.count; i++) { o.v.push(x + p.getX(i), y + p.getY(i) * sq, z + p.getZ(i)); o.n.push(n.getX(i), n.getY(i), n.getZ(i)); o.u.push(p.getX(i) + p.getZ(i), p.getY(i)); o.c.push(C.r, C.g, C.b); } return this; }
  build() { const G = new T.Group(); for (const m in this.p) { const o = this.p[m], g = new T.BufferGeometry(); for (const [k, a, n] of [['position', o.v, 3], ['normal', o.n, 3], ['uv', o.u, 2], ['color', o.c, 3]]) g.setAttribute(k, new T.Float32BufferAttribute(a, n)); const q = new T.Mesh(g, m === 'glow' ? glowMat : m === 'glass' ? glassMat : MATS[m]); q.castShadow = q.receiveShadow = true; G.add(q); } return G; }
}
const ICON = {
  paw: (g) => { g.fillStyle = '#6fa8dc'; for (const [x, y, w, h] of [[12, 15, 9, 7], [8, 10, 4, 5], [13, 7, 4, 5], [18, 8, 4, 5], [22, 13, 3, 4]]) g.fillRect(x, y, w, h); },
  cup: (g) => { g.fillStyle = '#8d5a44'; g.fillRect(9, 12, 13, 10); g.fillRect(22, 14, 4, 2); g.fillRect(24, 14, 2, 6); g.fillRect(22, 19, 4, 2); g.fillStyle = '#fff'; g.fillRect(11, 14, 9, 2); g.fillStyle = '#c0a090'; g.fillRect(12, 6, 2, 4); g.fillRect(17, 6, 2, 4); },
  flower: (g) => { g.fillStyle = '#5fae66'; g.fillRect(15, 16, 2, 9); g.fillRect(17, 20, 4, 2); g.fillStyle = '#f27d98'; for (const [x, y] of [[10, 8], [18, 8], [14, 4], [14, 12]]) g.fillRect(x, y, 5, 5); g.fillStyle = '#ffd65c'; g.fillRect(14, 8, 5, 5); },
  bread: (g) => { g.fillStyle = '#c97f3a'; g.fillRect(6, 11, 20, 11); g.fillRect(8, 9, 16, 2); g.fillStyle = '#f0b468'; g.fillRect(8, 11, 16, 6); g.fillStyle = '#fff0cf'; for (const x of [10, 15, 20]) g.fillRect(x, 11, 2, 5); },
  fish: (g) => { g.fillStyle = '#4f8fc0'; g.fillRect(8, 11, 13, 9); g.fillRect(6, 13, 2, 5); g.fillRect(21, 13, 3, 5); g.fillRect(24, 10, 3, 11); g.fillStyle = '#fff'; g.fillRect(9, 13, 2, 2); g.fillStyle = '#9cc9ea'; g.fillRect(12, 17, 8, 2); },
  mail: (g) => { g.fillStyle = '#d9534f'; g.fillRect(6, 9, 20, 14); g.fillStyle = '#fff'; g.fillRect(8, 11, 16, 10); g.fillStyle = '#d9534f'; for (let i = 0; i < 8; i++) { g.fillRect(8 + i, 11 + i * 0.8, 2, 2); g.fillRect(22 - i, 11 + i * 0.8, 2, 2); } },
  book: (g) => { g.fillStyle = '#8e6bb8'; g.fillRect(6, 9, 20, 14); g.fillStyle = '#fff'; g.fillRect(8, 8, 7, 13); g.fillRect(17, 8, 7, 13); g.fillStyle = '#cbb8e0'; for (const y of [11, 14, 17]) { g.fillRect(9, y, 5, 1); g.fillRect(18, y, 5, 1); } },
  bath: (g) => { g.fillStyle = '#e06a5a'; for (const x of [9, 15, 21]) { g.fillRect(x, 5, 2, 4); g.fillRect(x + 1, 8, 2, 4); g.fillRect(x, 11, 2, 4); } g.fillRect(6, 16, 20, 3); g.fillRect(8, 19, 16, 4); },
};
const plane = (w, h, c, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshLambertMaterial({ map: tex(c), transparent: true, alphaTest: 0.5 })); m.position.set(x, y, z); return m; };
const shape = {};
const make = (k) => { // 見本を1つ作って使い回す。原点は敷地の中央
  if (shape[k]) return shape[k].clone();
  const d = BUILD[k], [w, l] = d.size, q = new Kit(), W = w - 0.36, D = l - 0.62, z = -0.12, F = z + D / 2; let sign = [];
  const win = (x, y, s = 0.42) => { q.box('plain', x, y - 0.05, F + 0.02, s + 0.14, s + 0.16, 0.06, '#fffaf0'); q.box('glass', x, y + 0.02, F + 0.045, s, s, 0.05, '#fff'); q.box('plain', x, y + 0.02, F + 0.06, 0.05, s, 0.05, '#fffaf0'); q.box('plain', x, y + s / 2, F + 0.06, s, 0.05, 0.05, '#fffaf0'); q.box('wood', x, y - 0.15, F + 0.08, s + 0.16, 0.12, 0.16, '#b9825a'); for (let i = -1; i < 2; i++) q.box('plain', x + i * s * 0.34, y - 0.04, F + 0.1, 0.1, 0.1, 0.1, ['#ff9fb0', '#ffe066', '#ffffff'][i + 1]); };
  if (d.h) {
    q.box('brick', 0, 0, z, W + 0.1, 0.14, D + 0.1, '#c9b7a6'); q.box(k === 'house' || k === 'bath' ? 'wood' : k === 'clock' || k === 'book' ? 'brick' : 'plain', 0, 0.1, z, k === 'clock' ? 1.15 : W, d.h, k === 'clock' ? 1.15 : D, d.wall);
    for (const x of [-1, 1]) if (k !== 'clock') q.box('wood', (x * W) / 2, 0.1, F, 0.11, d.h, 0.11, '#b98a63');
    const dx = k === 'clock' ? 0 : w > 2 ? 0 : -W * 0.22, fz = k === 'clock' ? z + 0.575 : F;
    q.box('plain', dx, 0.1, fz + 0.02, 0.56, 0.84, 0.06, '#fff6e6'); q.box('wood', dx, 0.1, fz + 0.045, 0.44, 0.74, 0.06, d.roof); q.box('glass', dx, 0.5, fz + 0.06, 0.26, 0.22, 0.05, '#fff'); q.box('glow', dx + 0.14, 0.42, fz + 0.09, 0.05, 0.05, 0.04, '#ffd65c'); q.box('brick', dx, 0, fz + 0.2, 0.7, 0.08, 0.3, '#d9cbbb');
    if (k !== 'clock') { if (w > 2) { win(-W * 0.33, 0.5); win(W * 0.33, 0.5); } else win(W * 0.22, 0.5, 0.5); if (d.h > 1.5) for (const x of w > 2 ? [-0.33, 0, 0.33] : [-0.22, 0.22]) win(W * x, 1.24, 0.34); }
    if (d.awn) for (let i = 0, n = Math.round(W * 5); i < n; i++) { const x = -W / 2 + ((i + 0.5) * W) / n, s = W / n; q.quad('plain', [x - s / 2, 0.98, F + 0.5], [x + s / 2, 0.98, F + 0.5], [x + s / 2, 1.24, F + 0.02], [x - s / 2, 1.24, F + 0.02], d.awn[i % 2], 0.3, 0.6).box('plain', x, 0.89, F + 0.5, s * 0.98, 0.1, 0.03, d.awn[i % 2]); }
    const top = d.h + 0.1;
    if (d.top === 'gable') { const h = D * 0.62; q.gable(0, top, z, W, h, D, d.roof, d.wall); q.ears(0, top + h, z, W * 0.32, 0.2, d.roof); }
    if (d.top === 'flat') { q.box('wood', 0, top, z, W + 0.24, 0.16, D + 0.24, d.roof); q.box('plain', 0, top + 0.16, z, W + 0.1, 0.05, D + 0.1, '#e9d8c4'); q.ears(0, top + 0.16, F, W * 0.34, 0.24, d.roof); for (const x of [-0.5, 0.5]) q.ball('leaf', x, top + 0.34, z - 0.2, 0.2, '#7cc47a'); }
    if (d.top === 'spire') { q.box('plain', 0, top, z, 1.4, 0.14, 1.4, '#fff6e6'); const y = top + 0.14, s = 0.72; for (const [a, b] of [[[-s, s], [s, s]], [[s, s], [s, -s]], [[s, -s], [-s, -s]], [[-s, -s], [-s, s]]]) q.quad('tile', [a[0], y, a[1] + z], [b[0], y, b[1] + z], [0, y + 1.1, z], [0, y + 1.1, z], d.roof, 1.4, 1.2); q.ears(0, y - 0.05, z + 0.66, 0.42, 0.2, d.roof); sign.push(plane(0.86, 0.86, cv(32, 32, (g) => { g.fillStyle = '#5f463b'; g.beginPath(); g.arc(16, 16, 16, 0, 7); g.fill(); g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(16, 16, 13, 0, 7); g.fill(); g.fillStyle = '#5f463b'; g.fillRect(15, 6, 2, 11); g.fillRect(15, 15, 8, 2); for (const [x, y] of [[15, 4], [15, 26], [4, 15], [26, 15]]) g.fillRect(x, y, 2, 2); }), 0, 2.45, z + 0.6)); }
    if (d.chimney) { q.box('brick', W * 0.3, top, z - D * 0.18, 0.26, 0.85, 0.26, '#cf8a72'); q.box('plain', W * 0.3, top + 0.85, z - D * 0.18, 0.34, 0.08, 0.34, '#fff0dc'); }
    if (d.stack) { q.box('brick', W * 0.4, 0, z - D * 0.2, 0.34, 3.0, 0.34, '#d9a28a'); q.box('plain', W * 0.4, 3.0, z - D * 0.2, 0.42, 0.1, 0.42, '#8d6e63'); q.box('plain', dx, 0.66, F + 0.12, 0.8, 0.26, 0.02, '#4a78b0'); }
    if (d.flag) { q.box('wood', 0, top + 0.6, z, 0.06, 1.15, 0.06, '#8d6e63'); q.box('plain', 0.3, top + 1.35, z, 0.56, 0.36, 0.03, '#ff9fb0'); }
    if (d.sign) { const y = d.awn ? 1.46 : d.h > 1.5 ? 0.98 : 1.22, s = 0.52; sign.push(plane(s, s, cv(32, 32, (g) => { g.fillStyle = '#8a5a3c'; g.fillRect(1, 1, 30, 30); g.fillStyle = '#fffaf0'; g.fillRect(3, 3, 26, 26); ICON[d.sign](g); }), d.awn || w > 2 ? 0 : -W * 0.22 + 0.62, y, F + (d.awn ? 0.12 : 0.09))); q.box('wood', d.awn || w > 2 ? 0 : -W * 0.22 + 0.62, y - s / 2 - 0.03, F + 0.04, s + 0.08, s + 0.06, 0.06, '#8a5a3c'); }
    if (d.table) for (const x of [0.62]) { q.box('wood', x, 0.3, l / 2 - 0.2, 0.42, 0.06, 0.34, '#d9a06c').box('wood', x, 0, l / 2 - 0.2, 0.08, 0.3, 0.08, '#8d6e63').box('plain', x, 0.36, l / 2 - 0.2, 0.1, 0.09, 0.1, '#fff'); }
    if (d.pots) for (const [x, c] of [[0.2, '#ff8fa3'], [0.48, '#ffe066'], [0.76, '#c9a0f0']]) q.box('brick', x, 0, l / 2 - 0.24, 0.2, 0.18, 0.2, '#d98f6a').ball('leaf', x, 0.3, l / 2 - 0.24, 0.14, c);
    if (d.crates) for (const x of [0.3, 0.68]) q.box('wood', x, 0, l / 2 - 0.24, 0.34, 0.2, 0.28, '#c99a6a').box('plain', x, 0.2, l / 2 - 0.24, 0.26, 0.05, 0.12, '#8fc3e6');
  }
  if (d.tree) { q.box('wood', 0, 0, 0, 0.2, 0.6, 0.2, '#9a6d4c'); q.ball('leaf', 0, 0.95, 0, 0.5, d.tree[0], 0.9).ball('leaf', 0.1, 1.35, 0.02, 0.36, d.tree[1], 0.9).ball('leaf', -0.26, 1.1, 0.16, 0.26, d.tree[1], 0.9); }
  if (d.bed) { q.box('brick', 0, 0, 0, 0.88, 0.14, 0.88, '#e0b89a').box('plain', 0, 0.1, 0, 0.74, 0.07, 0.74, '#8a6248'); ['#ff8fa3', '#ffe066', '#fff', '#c9a0f0', '#ff8fa3', '#ffe066', '#ffb36b', '#fff', '#c9a0f0'].forEach((c, i) => { const x = ((i % 3) - 1) * 0.24, Z = (Math.floor(i / 3) - 1) * 0.24; q.box('plain', x, 0.16, Z, 0.04, 0.16, 0.04, '#5fa85f').ball('plain', x, 0.36, Z, 0.09, c); }); }
  if (d.lamp) { q.box('plain', 0, 0, 0, 0.2, 0.1, 0.2, '#6a5a6a').box('plain', 0, 0.1, 0, 0.07, 1.2, 0.07, '#7a6a7a').box('glow', 0, 1.3, 0, 0.22, 0.26, 0.22, '#fff0c0').box('plain', 0, 1.56, 0, 0.3, 0.06, 0.3, '#6a5a6a'); q.ears(0, 1.62, 0, 0.09, 0.07, '#6a5a6a'); }
  if (d.bench) { q.box('wood', 0, 0.24, 0, 0.84, 0.06, 0.32, '#d9a06c').box('wood', 0, 0.34, -0.15, 0.84, 0.26, 0.05, '#d9a06c'); for (const x of [-0.34, 0.34]) q.box('plain', x, 0, 0, 0.07, 0.25, 0.3, '#6a5a6a'); }
  if (d.stall) { q.box('wood', 0, 0, 0, 0.84, 0.44, 0.5, '#e0ab74').box('plain', 0, 0.44, 0.02, 0.92, 0.05, 0.6, '#fff3df'); for (const x of [-0.4, 0.4]) q.box('wood', x, 0.4, 0.2, 0.05, 0.75, 0.05, '#8d6e63').box('wood', x, 0.4, -0.2, 0.05, 0.75, 0.05, '#8d6e63'); for (let i = 0; i < 5; i++) q.quad('plain', [-0.5 + i * 0.2, 1.08, 0.44], [-0.3 + i * 0.2, 1.08, 0.44], [-0.3 + i * 0.2, 1.34, -0.3], [-0.5 + i * 0.2, 1.34, -0.3], i % 2 ? '#fff' : '#ff8fa3', 0.2, 0.8); for (const [x, c] of [[-0.24, '#ff9d7e'], [0, '#ffe066'], [0.24, '#a5d98f']]) q.ball('plain', x, 0.56, 0.08, 0.1, c); }
  if (d.fountain) { for (const [r, y, h, c] of [[1.6, 0, 0.26, '#d8d0c8'], [0.36, 0.2, 0.62, '#e6dfd8'], [0.86, 0.74, 0.12, '#d8d0c8']]) { q.box('brick', 0, y, 0, r, h, r, c); q.box('brick', 0, y, 0, r, h, r, c, 0.785); } q.box('plain', 0, 0.2, 0, 1.36, 0.08, 1.36, '#8fd6ee').box('plain', 0, 0.2, 0, 1.36, 0.081, 1.36, '#8fd6ee', 0.785).box('plain', 0, 0.86, 0, 0.7, 0.03, 0.7, '#a8e2f4'); }
  if (d.statue) { q.box('brick', 0, 0, 0, 0.8, 0.34, 0.8, '#d8d0c8').box('brick', 0, 0.34, 0, 0.6, 0.12, 0.6, '#c8beb4'); q.ball('plain', 0, 0.84, 0, 0.42, '#e6c36a', 0.9); q.ears(0, 1.1, 0.02, 0.22, 0.13, '#e6c36a'); for (const x of [-0.13, 0.13]) q.box('plain', x, 0.86, 0.37, 0.06, 0.08, 0.06, '#7a5a2a'); }
  if (d.park) { q.box('plain', 0, 0, 0, 2.9, 0.03, 2.9, '#a6db8c'); for (let i = 0; i < 10; i++) for (const s of [-1, 1]) { const p = -1.35 + i * 0.3; q.box('wood', p, 0, s * 1.4, 0.1, s > 0 && Math.abs(i - 4.5) < 1 ? 0.02 : 0.36, 0.05, '#fff6e6').box('wood', s * 1.4, 0, p, 0.05, 0.36, 0.1, '#fff6e6'); } q.box('wood', 0, 0.24, -1.4, 2.8, 0.05, 0.04, '#fff6e6'); q.box('plain', -0.7, 0, -0.4, 0.08, 0.5, 0.08, '#ff8fa3').box('plain', 0.1, 0, -0.4, 0.08, 0.5, 0.08, '#ff8fa3').box('plain', -0.3, 0.34, -0.4, 0.8, 0.07, 0.06, '#ffe066'); q.box('wood', 0.9, 0, 0.5, 0.5, 0.36, 0.5, '#d98f6a').gable(0.9, 0.36, 0.5, 0.5, 0.3, 0.5, '#6fa8dc', '#d98f6a'); q.ball('plain', -0.5, 0.15, 0.7, 0.12, '#ff8fa3'); }
  if (d.wheel) { for (const s of [-1, 1]) for (const e of [-1, 1]) q.quad('plain', [s * 0.95 - 0.06, 0, e * 0.32], [s * 0.95 + 0.06, 0, e * 0.32], [0.05, 2.1, e * 0.28], [-0.05, 2.1, e * 0.28], '#ffffff', 0.2, 2).quad('plain', [s * 0.95 + 0.06, 0, e * 0.32], [s * 0.95 - 0.06, 0, e * 0.32], [-0.05, 2.1, e * 0.28], [0.05, 2.1, e * 0.28], '#ffffff', 0.2, 2); q.box('wood', 0, 0, 0, 2.7, 0.12, 1.2, '#e0ab74').box('plain', 1.05, 0.12, 0.3, 0.42, 0.6, 0.42, '#ff9fb0'); }
  const G = q.build(); sign.forEach((s) => G.add(s));
  if (d.wheel) { const r = new Kit(), R = 1.7; for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283, b = ((i + 1) / 16) * 6.283; for (const e of [-0.2, 0.2]) for (const f of [1, -1]) { const A = [Math.cos(a) * R, Math.sin(a) * R, e], B = [Math.cos(b) * R, Math.sin(b) * R, e], C = [Math.cos(b) * (R - 0.1), Math.sin(b) * (R - 0.1), e], E = [Math.cos(a) * (R - 0.1), Math.sin(a) * (R - 0.1), e]; if (f > 0) r.quad('plain', B, A, E, C, '#fff', 0.3, 0.1); else r.quad('plain', A, B, C, E, '#fff', 0.3, 0.1); } if (i % 2) continue; const c = Math.cos(a), s = Math.sin(a), n = 0.03; for (const f of [1, -1]) r.quad('plain', [s * n * f, -c * n * f, 0.2], [c * R + s * n * f, s * R - c * n * f, 0.2], [c * R - s * n * f, s * R + c * n * f, 0.2], [-s * n * f, c * n * f, 0.2], '#ffe6ee', 1, 0.1); r.box('glow', c * R, s * R - 0.04, 0.24, 0.08, 0.08, 0.05, '#ffe58a'); } const w1 = r.build(); w1.position.set(0, 2.1, 0); w1.name = 'spin'; G.add(w1); for (let i = 0; i < 8; i++) { const c = new Kit().box('plain', 0, -0.44, 0, 0.36, 0.32, 0.34, ['#ff8fa3', '#ffd65c', '#7cc4f5', '#8fd49a'][i % 4]).box('plain', 0, -0.12, 0, 0.42, 0.06, 0.4, '#fff').build(); c.name = 'car' + i; G.add(c); } }
  if (d.fountain) { G.name = 'fountain'; }
  shape[k] = G; return G.clone();
};
export const picture = (k, S = 132) => pics[k] || (pics[k] = shot(k, S)); // 一覧用の写真
const pics = {}; let snap = null;
const shot = (k, S) => {
  snap ??= (() => { const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(S, S); const s = new T.Scene(), l = new T.DirectionalLight(0xfff2dd, 2.6); l.position.set(3, 6, 5); s.add(l, new T.HemisphereLight(0xffffff, 0xd8c8c0, 2.1)); return { r, s }; })();
  const c = document.createElement('canvas'); c.width = c.height = S; const G = PAINT[k] ? new T.Group() : make(k), [w, l] = BUILD[k]?.size || [1, 1];
  if (PAINT[k]) { const g = c.getContext('2d'); g.imageSmoothingEnabled = false; const p = cv(TP * 2, TP * 2, (q) => { for (let i = 0; i < 4; i++) { grass(q, (i % 2) * TP, (i >> 1) * TP); tile(q, k === 'fence' || k === 'pond' ? null : k, (i % 2) * TP, (i >> 1) * TP, () => true); } if (k === 'pond') { q.fillStyle = '#7ccbe6'; q.fillRect(6, 6, 36, 36); q.fillStyle = '#c9f0fa'; q.fillRect(12, 14, 10, 2); q.fillRect(26, 28, 9, 2); } if (k === 'fence') { q.fillStyle = '#fff6e6'; for (const x of [5, 16, 27, 38]) q.fillRect(x, 14, 5, 24); q.fillRect(0, 20, 48, 4); q.fillRect(0, 30, 48, 4); } }); g.beginPath(); g.roundRect(14, 14, S - 28, S - 28, 18); g.clip(); g.drawImage(p, 14, 14, S - 28, S - 28); return c; }
  const cam = new T.PerspectiveCamera(20, 1, 0.1, 60), h = BUILD[k].h ? BUILD[k].h + 1.0 : BUILD[k].wheel ? 4 : BUILD[k].tree || BUILD[k].lamp ? 1.8 : 0.9, R = Math.max(w * 0.95, h * 0.95, l * 0.8, 1.15); cam.position.set(R * 1.5, h / 2 + R * 2.4, R * 4.4); cam.lookAt(0, h * 0.44, 0); spin(G, 0.3); snap.s.add(G); snap.r.render(snap.s, cam); snap.s.remove(G); c.getContext('2d').drawImage(snap.r.domElement, 0, 0, S, S); return c;
};
const spin = (G, a) => { const w = G.getObjectByName('spin'); if (!w) return; w.rotation.z = a; for (let i = 0; i < 8; i++) G.getObjectByName('car' + i).position.set(Math.cos(a + i * 0.7854) * 1.7, 2.1 + Math.sin(a + i * 0.7854) * 1.7, 0); };

// ---- 地面 ----
const TP = 24;
const grass = (g, X, Y) => { g.fillStyle = (X / TP + Y / TP) % 2 ? '#a4d08a' : '#9fcb85'; g.fillRect(X, Y, TP, TP); for (let i = 0; i < 9; i++) { const x = X + Math.floor(rnd() * (TP - 2)), y = Y + Math.floor(rnd() * (TP - 3)); g.fillStyle = rnd() < 0.5 ? '#86c06c' : '#bce39c'; g.fillRect(x, y, 1, 2); g.fillRect(x + 1, y + 1, 1, 1); } if (rnd() < 0.16) { const x = X + 4 + Math.floor(rnd() * 14), y = Y + 4 + Math.floor(rnd() * 14); g.fillStyle = ['#fff', '#ffd0dc', '#fff0a0'][Math.floor(rnd() * 3)]; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); g.fillStyle = '#ffc34d'; g.fillRect(x, y, 1, 1); } };
const tile = (g, k, X, Y, same) => {
  if (!k) return; const e = 2, l = same(-1, 0) ? 0 : e, r = same(1, 0) ? 0 : e, t = same(0, -1) ? 0 : e, b = same(0, 1) ? 0 : e, x = X + l, y = Y + t, w = TP - l - r, h = TP - t - b;
  g.fillStyle = { path: '#b9a78f', brick: '#a8654e', sand: '#cfa874' }[k]; g.fillRect(x, y, w, h); g.save(); g.beginPath(); g.rect(x + (l ? 1 : 0), y + (t ? 1 : 0), w - (l ? 1 : 0) - (r ? 1 : 0), h - (t ? 1 : 0) - (b ? 1 : 0)); g.clip();
  if (k === 'path') for (let j = 0; j < 3; j++) for (let i = -1; i < 3; i++) { g.fillStyle = ['#e9dcc6', '#ddcdb3', '#f2e7d4'][Math.floor(rnd() * 3)]; g.fillRect(X + i * 8 + (j % 2) * 4 + 1, Y + j * 8 + 1, 7, 7); g.fillStyle = 'rgba(120,95,70,.25)'; g.fillRect(X + i * 8 + (j % 2) * 4 + 1, Y + j * 8 + 7, 7, 1); }
  if (k === 'brick') for (let j = 0; j < 6; j++) for (let i = -1; i < 3; i++) { g.fillStyle = ['#d98f74', '#cf8067', '#e4a088'][Math.floor(rnd() * 3)]; g.fillRect(X + i * 8 + (j % 2) * 4, Y + j * 4, 7, 3); }
  if (k === 'sand') { g.fillStyle = '#e6c592'; g.fillRect(X, Y, TP, TP); speck(g, 0, 0, 0, 0); for (let i = 0; i < 14; i++) { g.fillStyle = rnd() < 0.5 ? '#d8b27c' : '#f2d8ac'; g.fillRect(X + Math.floor(rnd() * TP), Y + Math.floor(rnd() * TP), 2, 1); } }
  g.restore();
};
const VERT = 'varying vec2 vUv; varying vec3 vP; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
const waterMat = (sea) => new T.ShaderMaterial({ uniforms: { t: { value: 0 }, day: { value: 1 }, tint: { value: new T.Color(1, 1, 1) } }, vertexShader: VERT, fragmentShader: `varying vec2 vUv; varying vec3 vP; uniform float t, day; uniform vec3 tint;
float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + vec2(1.)), f.x), f.y); }
void main(){ vec2 p = floor(vP.xz * 12.) / 12.; float a = n(p * 1.3 + vec2(t * .35, t * .2)), b = n(p * vec2(2.2, 4.4) - vec2(t * .5, 0.));
 vec3 c = mix(vec3(.12, .47, .64), vec3(.27, .67, .78), a); c = mix(c, vec3(.62, .9, .94), step(.78, b) * .55);
 ${sea ? `vec2 q = abs(p) - ${(N / 2).toFixed(1)}; float d = max(q.x, q.y); float w = d - .22 - .16 * sin(t * 1.1 + (p.x + p.y) * .6); c = mix(c, vec3(.45, .82, .86), smoothstep(2.4, 0., d)); c = mix(c, vec3(1.), step(w, .1) * step(0., d)); c = mix(c, vec3(.75, .93, .97), smoothstep(12., 26., length(p)));` : ''}
 gl_FragColor = vec4(c * tint, 1.); }` });

// ---- まち ----
const POST = { v: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
  blur: 'varying vec2 vUv; uniform sampler2D m; uniform vec2 d; void main(){ vec4 s = texture2D(m, vUv) * .227; s += (texture2D(m, vUv + d * 1.38) + texture2D(m, vUv - d * 1.38)) * .316; s += (texture2D(m, vUv + d * 3.23) + texture2D(m, vUv - d * 3.23)) * .0703; gl_FragColor = s; }',
  mix: `varying vec2 vUv; uniform sampler2D a, b; uniform float night, tilt; void main(){ float y = abs(vUv.y - .47), k = smoothstep(.2, .56, y) * tilt * .85; vec3 s = texture2D(a, vUv).rgb, q = texture2D(b, vUv).rgb; vec3 c = mix(s, q, k); c += max(q - .72, 0.) * mix(.45, .95, night);
 c = c * (1.04 + .16 * c) / (1. + .2 * c); float l = dot(c, vec3(.3, .59, .11)); c = mix(vec3(l), c, 1.12); vec2 v = vUv - .5; c *= 1. - dot(v, v) * .5; c = pow(max(c, 0.), vec3(1. / 2.2)); gl_FragColor = vec4(c, 1.); }` };
export class Town {
  constructor(canvas, st, hooks) {
    setup(); this.cv = canvas; this.st = st; this.on = hooks;
    const r = (this.r = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' })); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.shadowMap.autoUpdate = false; // 影は、町や時間が変わったときだけ描き直す
    this.scene = new T.Scene(); this.cam = new T.PerspectiveCamera(24, 1, 1, 200); this.at = new T.Vector3(0, 0, 1.5); this.dist = 40; this.goal = null; this.time = 0; this.clock = null; this.night = 0;
    this.hemi = new T.HemisphereLight(0xffffff, 0xb8c89a, 1.6); this.sun = new T.DirectionalLight(0xffffff, 2.6); const s = this.sun; s.castShadow = true; s.shadow.mapSize.set(2048, 2048); Object.assign(s.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 60 }); s.shadow.bias = -0.0008; s.shadow.normalBias = 0.03; this.scene.add(this.hemi, s, s.target);
    this.sea = new T.Mesh(new T.PlaneGeometry(120, 120), waterMat(1)); this.sea.rotation.x = -Math.PI / 2; this.sea.position.y = -0.55; this.scene.add(this.sea);
    const k = new Kit(); k.box('brick', 0, -0.9, 0, N, 0.86, N, '#d8b48a'); for (const e of [-1, 1]) k.box('plain', 0, -0.62, (e * (N + 0.5)) / 2, N + 1, 0.3, 0.5, '#f4e0b4').box('plain', (e * (N + 0.5)) / 2, -0.62, 0, 0.5, 0.3, N, '#f4e0b4'); this.scene.add(k.build());
    this.gc = cv(N * TP, N * TP, () => {}); this.gt = tex(this.gc); this.ground = new T.Mesh(new T.PlaneGeometry(N, N), new T.MeshLambertMaterial({ map: this.gt })); this.ground.rotation.x = -Math.PI / 2; this.ground.receiveShadow = true; this.scene.add(this.ground);
    this.pond = waterMat(0); this.things = new T.Group(); this.scene.add(this.things); this.tiles = new T.Group(); this.scene.add(this.tiles); this.folk = new Map(); this.crowd = new T.Group(); this.scene.add(this.crowd);
    this.lights = Array.from({ length: 5 }, () => { const l = new T.PointLight(0xffcf8f, 0, 6, 1.6); this.scene.add(l); return l; });
    this.dust(); this.post(); this.redo(); this.input();
  }
  dust() { this.bits = []; const m = new T.PlaneGeometry(0.09, 0.09); this.bm = { petal: new T.MeshBasicMaterial({ color: 0xffc6d4, side: T.DoubleSide }), fly: new T.MeshBasicMaterial({ color: 0xfff3a0 }), smoke: new T.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.75 }), drop: new T.MeshBasicMaterial({ color: 0xd4f4ff }) }; for (let i = 0; i < 90; i++) { const q = new T.Mesh(m, this.bm.petal); q.visible = false; this.scene.add(q); this.bits.push({ q, l: 0 }); } }
  spark(k, x, y, z, v, l, s = 1) { const b = this.bits.find((e) => e.l <= 0); if (!b) return; b.q.material = this.bm[k]; b.q.visible = true; b.q.position.set(x, y, z); b.v = v; b.l = b.L = l; b.k = k; b.s = s; }
  post() { const mat = (f, u) => new T.ShaderMaterial({ vertexShader: POST.v, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false }); this.blur = mat(POST.blur, { m: { value: null }, d: { value: new T.Vector2() } }); this.mix = mat(POST.mix, { a: { value: null }, b: { value: null }, night: { value: 0 }, tilt: { value: 1 } }); this.fs = new T.Mesh(new T.PlaneGeometry(2, 2), this.mix); this.fs.frustumCulled = false; this.fscene = new T.Scene(); this.fscene.add(this.fs); this.fcam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); }
  fit() {
    const r = this.cv.getBoundingClientRect(); if (!r.width) return; const d = Math.min(1.75, devicePixelRatio || 1); this.w = r.width; this.h = r.height; this.r.setPixelRatio(d); this.r.setSize(r.width, r.height, false); for (const k of ['A', 'B', 'C']) this[k]?.dispose();
    const W = Math.round(r.width * d), H = Math.round(r.height * d), o = { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter }; this.A = new T.WebGLRenderTarget(W, H, { ...o, samples: 4 }); this.B = new T.WebGLRenderTarget(W >> 2, H >> 2, { ...o, depthBuffer: false }); this.C = new T.WebGLRenderTarget(W >> 2, H >> 2, { ...o, depthBuffer: false }); this.cam.aspect = r.width / r.height; this.cam.updateProjectionMatrix();
  }
  key(x, y) { return `${x},${y}`; }
  // 使えるマスか。skip は動かしている建物
  free(x, y, w, l, skip) { if (x < 0 || y < 0 || x + w > N || y + l > N) return false; for (let j = y; j < y + l; j++) for (let i = x; i < x + w; i++) { const t = this.st.map[this.key(i, j)]; if (t === 'pond' || t === 'fence') return false; const b = this.occ.get(this.key(i, j)); if (b && b !== skip) return false; } return true; }
  redo() {
    this.occ = new Map(); for (const b of this.st.b) { const [w, l] = BUILD[b.k].size; for (let j = 0; j < l; j++) for (let i = 0; i < w; i++) this.occ.set(this.key(b.x + i, b.y + j), b); }
    this.r.shadowMap.needsUpdate = true; this.floor(); this.things.clear(); this.lamps = []; this.live = [];
    for (const b of this.st.b) { const G = make(b.k); this.place(G, b.k, b.x, b.y); G.userData.b = b; this.things.add(G); const d = BUILD[b.k], p = G.position; if (d.lamp) this.lamps.push([p.x, 1.5, p.z + 0.35]); else if (d.h) this.lamps.push([p.x, 0.9, p.z + d.size[1] / 2 + 0.75]); if (d.wheel || d.fountain || d.chimney || d.stack || b.k === 'sakura') this.live.push([G, d, b.k]); }
  }
  place(G, k, x, y) { const [w, l] = BUILD[k].size; G.position.set(x + w / 2 - N / 2, 0, y + l / 2 - N / 2); }
  floor() {
    const g = this.gc.getContext('2d'); sd = 77; const m = this.st.map; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) grass(g, x * TP, y * TP); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const k = m[this.key(x, y)]; if (k && k !== 'pond' && k !== 'fence') tile(g, k, x * TP, y * TP, (i, j) => { const q = m[this.key(x + i, y + j)]; return q && q !== 'pond' && q !== 'fence'; }); } this.gt.needsUpdate = true;
    this.r.shadowMap.needsUpdate = true; this.tiles.clear(); const q = new Kit(), water = []; let any = 0;
    for (const id in m) { const [x, y] = id.split(',').map(Number), X = x + 0.5 - N / 2, Z = y + 0.5 - N / 2, is = (i, j) => m[this.key(x + i, y + j)] === m[id]; if (m[id] === 'pond') { water.push([X, Z]); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!is(i, j)) for (let n = -1; n < 2; n++) { any = 1; q.box('brick', X + i * 0.45 + (j ? n * 0.33 : 0), 0, Z + j * 0.45 + (i ? n * 0.33 : 0), j ? 0.3 : 0.17, 0.09 + ((n + 2) % 2) * 0.03, i ? 0.3 : 0.17, ['#d8d0c4', '#c8beb0', '#e6ded2'][n + 1]); } } else if (m[id] === 'fence') { any = 1; q.box('wood', X, 0, Z, 0.14, 0.5, 0.14, '#fff6e6'); for (const [i, j] of [[1, 0], [0, 1]]) if (is(i, j)) for (const h of [0.18, 0.34]) q.box('wood', X + i * 0.5, h, Z + j * 0.5, i ? 1 : 0.06, 0.07, j ? 1 : 0.06, '#fff6e6'); } }
    if (any) this.tiles.add(q.build()); for (const [x, z] of water) { const p = new T.Mesh(this.pg ??= new T.PlaneGeometry(1, 1), this.pond); p.rotation.x = -Math.PI / 2; p.position.set(x, 0.03, z); this.tiles.add(p); }
  }
  // ---- 住民 ----
  people(ids, wear) {
    for (const [k, f] of this.folk) if (!ids.includes(k)) { this.crowd.remove(f.q, f.s); this.folk.delete(k); }
    ids.forEach((id, i) => { let f = this.folk.get(id); const sig = JSON.stringify(wear[id] || {}); if (f && f.sig === sig) return;
      const face = (m, o) => { const p = new Pet(id, 2); p.wear = wear[id]; p.set(m); for (let j = 0; j < 40; j++) p.step(1 / 60); p.s.open = o; p.s.hop = 0; p.s.squash = p.s.tilt = 0; p.s.lx = -0.5; p.s.ly = 0.1; return tex(cv(112, 104, (g) => p.draw(g, 54, 100, 32))); }, maps = [face('idle', 1), face('idle', 0), face('cheer', 1)];
      if (!f) { const [x, y] = this.spot(i); f = { id, x, y, tx: x, ty: y, wait: rnd() * 3, t: i, dir: 1, q: new T.Mesh(new T.PlaneGeometry(1.12, 1.04), new T.MeshLambertMaterial({ transparent: true, alphaTest: 0.35, side: T.DoubleSide })), s: new T.Mesh(this.sg ??= new T.CircleGeometry(0.4, 14), this.sm ??= new T.MeshBasicMaterial({ color: 0x2a3a30, transparent: true, opacity: 0.28, depthWrite: false })), joy: 0 }; f.q.geometry.translate(0, 0.5, 0); f.s.rotation.x = -Math.PI / 2; f.q.userData.f = f; this.crowd.add(f.q, f.s); this.folk.set(id, f); }
      f.sig = sig; f.maps = maps; f.q.material.map = maps[0]; f.q.material.emissive.set(0x3a3530); f.q.material.needsUpdate = true; });
  }
  walk(x, y) { return x >= 0 && y >= 0 && x < N && y < N && !['pond', 'fence'].includes(this.st.map[this.key(x, y)]) && (!this.occ.get(this.key(x, y)) || this.occ.get(this.key(x, y)).k === 'run'); }
  spot(i) { const road = Object.keys(this.st.map).filter((k) => !['pond', 'fence'].includes(this.st.map[k])).map((k) => k.split(',').map(Number)).filter(([x, y]) => this.walk(x, y)); if (road.length) return road[(i * 5 + 2) % road.length]; for (let n = 0; n < 200; n++) { const p = [Math.floor(rnd() * N), Math.floor(rnd() * N)]; if (this.walk(...p)) return p; } return [9, 12]; }
  // ---- 指 ----
  ray(x, y) { const r = this.cv.getBoundingClientRect(); (this.rc ??= new T.Raycaster()).setFromCamera((this.v2 ??= new T.Vector2()).set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1), this.cam); return this.rc; }
  tileAt(x, y) { const p = this.ray(x, y).ray.intersectPlane((this.pl ??= new T.Plane(new T.Vector3(0, 1, 0), 0)), new T.Vector3()); return p && [Math.floor(p.x + N / 2), Math.floor(p.z + N / 2), p]; }
  input() {
    const c = this.cv, P = new Map(); let gap = 0, moved = 0, from = null;
    c.addEventListener('pointerdown', (e) => { P.set(e.pointerId, [e.clientX, e.clientY]); try { c.setPointerCapture(e.pointerId); } catch { /* 済み */ } moved = P.size > 1 ? 99 : 0; from = [e.clientX, e.clientY]; if (P.size === 1 && this.brush) this.dab(e); if (P.size === 1 && this.ghost) { const t = this.tileAt(e.clientX, e.clientY), g = this.ghost, [w, l] = BUILD[g.k].size; g.drag = t && t[0] >= g.x && t[1] >= g.y - 1 && t[0] < g.x + w && t[1] < g.y + l ? [t[0] - g.x, t[1] - g.y] : null; } });
    c.addEventListener('pointermove', (e) => {
      const o = P.get(e.pointerId); if (!o) return; const n = [e.clientX, e.clientY], dx = n[0] - o[0], dy = n[1] - o[1]; P.set(e.pointerId, n);
      if (P.size > 1) { const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) this.zoom(gap / d); gap = d; return; }
      if (from) moved = Math.max(moved, Math.hypot(n[0] - from[0], n[1] - from[1])); if (moved < 7) return;
      if (this.brush) return this.dab(e); if (this.ghost?.drag) { const t = this.tileAt(...n); if (t) this.aim(t[0] - this.ghost.drag[0], t[1] - this.ghost.drag[1]); return; }
      const k = (this.dist * 0.43) / this.h; this.at.x -= dx * k; this.at.z -= dy * k * 1.45; this.goal = null; this.bound();
    });
    const up = (e) => { const had = P.delete(e.pointerId); gap = 0; if (!had || P.size || moved >= 7 || e.type === 'pointercancel') return; if (!this.brush) this.tap(e.clientX, e.clientY); }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    c.addEventListener('wheel', (e) => { e.preventDefault(); this.zoom(e.deltaY > 0 ? 1.08 : 0.93); }, { passive: false });
  }
  zoom(k) { this.dist = Math.max(15, Math.min(62, this.dist * k)); }
  bound() { this.at.x = Math.max(-N / 2 + 1, Math.min(N / 2 - 1, this.at.x)); this.at.z = Math.max(-N / 2 + 1, Math.min(N / 2 + 1, this.at.z)); }
  dab(e) { const t = this.tileAt(e.clientX, e.clientY); if (t) this.on.paint(this.brush, t[0], t[1]); }
  tap(x, y) {
    if (this.ghost) { const t = this.tileAt(x, y); if (t) { const [w, l] = BUILD[this.ghost.k].size; this.aim(t[0] - Math.floor(w / 2), t[1] - Math.floor(l / 2)); } return; }
    const rc = this.ray(x, y), who = rc.intersectObjects(this.crowd.children.filter((q) => q.userData.f), false)[0]; if (who) { const f = who.object.userData.f; f.joy = 1.8; f.wait = 2.6; f.tx = f.x; f.ty = f.y; return this.on.folk(f.id); }
    const hit = rc.intersectObjects(this.things.children, true)[0]; if (hit) { let o = hit.object; while (o && !o.userData.b) o = o.parent; if (o) { o.userData.pop = 0.4; return this.on.build(o.userData.b); } } this.on.none();
  }
  begin(k, b) { this.stop(); const [w, l] = BUILD[k].size, G = make(k); G.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.8; o.castShadow = false; } }); this.pad = new T.Mesh(new T.PlaneGeometry(w, l), new T.MeshBasicMaterial({ transparent: true, opacity: 0.5, depthTest: false })); this.pad.rotation.x = -Math.PI / 2; this.scene.add(G, this.pad); this.ghost = { k, G, b, x: 0, y: 0 }; if (b) this.things.children.forEach((o) => { if (o.userData.b === b) o.visible = false; });
    let X = b ? b.x : Math.round(this.at.x + N / 2 - w / 2), Y = b ? b.y : Math.round(this.at.z + N / 2 - l / 2), best = [X, Y], d = 1e9; if (!b) for (let j = 0; j <= N - l; j++) for (let i = 0; i <= N - w; i++) { let e = Math.hypot(i - X, j - Y); if (e >= d || !this.free(i, j, w, l)) continue; for (let v = j; v < j + l; v++) for (let u = i; u < i + w; u++) if (this.st.map[this.key(u, v)]) e += 4; if (e < d) [best, d] = [[i, j], e]; } this.aim(...best); }
  aim(x, y) { const g = this.ghost, [w, l] = BUILD[g.k].size; g.x = Math.max(0, Math.min(N - w, x)); g.y = Math.max(0, Math.min(N - l, y)); g.ok = this.free(g.x, g.y, w, l, g.b); this.place(g.G, g.k, g.x, g.y); this.pad.position.set(g.G.position.x, 0.05, g.G.position.z); this.pad.material.color.set(g.ok ? 0x8fe39a : 0xff7a7a); this.on.aim?.(g.ok); }
  stop() { if (this.ghost) { this.scene.remove(this.ghost.G, this.pad); this.things.children.forEach((o) => (o.visible = true)); this.ghost = null; } this.brush = null; }
  // 頭の上など、街の中の場所を画面の位置に直す
  screen(x, y, z) { const v = (this.v3 ??= new T.Vector3()).set(x, y, z).project(this.cam); return [((v.x + 1) / 2) * this.w, ((1 - v.y) / 2) * this.h]; }
  head(id) { const f = this.folk.get(id); return f && this.screen(f.x + 0.5 - N / 2, 1.25, f.y + 0.5 - N / 2); }
  hour() { const d = new Date(); return this.clock ?? d.getHours() + d.getMinutes() / 60; }
  sky() {
    const h = this.hour(), K = [[0, '#34467c', '#8f9fe0', 1.75, '#a9b8ff', 1.0], [5, '#5a669c', '#a8a4dc', 1.6, '#cdb8ff', 1.0], [6.5, '#ffc9a8', '#ffd9c4', 1.25, '#ffb27a', 1.7], [9, '#a8e0f2', '#ffffff', 1.55, '#fff0d8', 2.6], [15, '#a8e0f2', '#ffffff', 1.55, '#ffeccb', 2.6], [17.3, '#ffb98a', '#ffd2b4', 1.25, '#ff9a55', 2.1], [18.6, '#7a68aa', '#b8a4e0', 1.55, '#d6a0dc', 1.1], [20, '#34467c', '#8f9fe0', 1.75, '#a9b8ff', 1.0], [24, '#34467c', '#8f9fe0', 1.75, '#a9b8ff', 1.0]]; let i = 0; while (i < K.length - 2 && h >= K[i + 1][0]) i++; const a = K[i], b = K[i + 1], t = (h - a[0]) / (b[0] - a[0]), C = (n) => new T.Color(a[n]).lerp(new T.Color(b[n]), t), L = (n) => a[n] + (b[n] - a[n]) * t;
    this.r.shadowMap.needsUpdate = true; this.scene.background = C(1); this.scene.fog = new T.Fog(C(1), 60, 110); this.hemi.color = C(2); this.hemi.intensity = L(3); this.sun.color = C(4); this.sun.intensity = L(5); const s = Math.max(0.12, Math.min(0.88, (h - 5) / 14)) * Math.PI; this.sun.position.set(Math.cos(s) * 16, 9 + Math.sin(s) * 10, 11); const n = Math.max(0, Math.min(1, h > 12 ? (h - 17) / 1.6 : (6.6 - h) / 1.4)); this.night = n; glowMat.emissiveIntensity = n * 1.7; glassMat.emissiveIntensity = n * 1.5; const q = C(2).multiplyScalar(0.55 + 0.45 * (1 - n)); this.sea.material.uniforms.tint.value.copy(q); this.pond.uniforms.tint.value.copy(q); this.mix.uniforms.night.value = n;
  }
  frame(dt) {
    if (!this.A) { this.fit(); if (!this.A) return; } const t = (this.time += dt); if ((this.st1 = (this.st1 || 0) - dt) <= 0) { this.sky(); this.st1 = 5; }
    this.sea.material.uniforms.t.value = this.pond.uniforms.t.value = t;
    if (this.goal) { this.at.lerp(this.goal, 1 - Math.exp(-dt * 5)); if (this.at.distanceTo(this.goal) < 0.03) this.goal = null; }
    this.sd = (this.sd ?? this.dist * 1.5) + (this.dist - (this.sd ?? this.dist * 1.5)) * (1 - Math.exp(-dt * 6)); const e = this.sd, A = 0.66; this.cam.position.set(this.at.x, Math.sin(A) * e, this.at.z + Math.cos(A) * e); this.cam.lookAt(this.at.x, 0.4, this.at.z);
    for (const G of this.things.children) if (G.userData.pop > 0) { G.userData.pop -= dt; const k = Math.max(0, G.userData.pop) / 0.4, s = Math.sin((1 - k) * 12) * k * 0.13; G.scale.set(1 - s * 0.5, 1 + s, 1 - s * 0.5); }
    for (const [G, d, k] of this.live) { const p = G.position; if (d.wheel) spin(G, t * 0.16); if (d.fountain && Math.random() < dt * 34) { const a = Math.random() * 6.28; this.spark('drop', p.x, 1.0, p.z, [Math.cos(a) * 0.55, 2.1, Math.sin(a) * 0.55], 0.75); } if ((d.chimney || d.stack) && Math.random() < dt * 1.6) this.spark('smoke', p.x + (d.stack ? 1.05 : 0.49), d.stack ? 3.1 : 2.5, p.z - 0.4, [0.12, 0.42, 0], 2.6, 1.2); if (k === 'sakura' && Math.random() < dt * 0.9) this.spark('petal', p.x + Math.random() - 0.5, 1.4, p.z + Math.random() - 0.5, [0.35, -0.3, 0.1], 3.4, 0.9); }
    if (this.night > 0.5 && Math.random() < dt * 3) this.spark('fly', (Math.random() - 0.5) * N, 0.4 + Math.random(), (Math.random() - 0.5) * N, [0.2, 0.1, 0], 3, 0.8);
    for (const b of this.bits) if (b.l > 0) { b.l -= dt; const q = b.q, u = 1 - b.l / b.L; q.position.x += (b.v[0] + (b.k === 'petal' || b.k === 'fly' ? Math.sin(t * 2.4 + b.L * 9 + q.id) * 0.4 : 0)) * dt; q.position.y += b.v[1] * dt; q.position.z += b.v[2] * dt; if (b.k === 'drop') b.v[1] -= 6 * dt; q.quaternion.copy(this.cam.quaternion); if (b.k === 'petal') q.rotateZ(t * 2 + q.id); const s = b.s * (b.k === 'smoke' ? 0.8 + u * 2 : 1) * Math.min(1, b.l * 3); q.scale.setScalar(s); if (b.l <= 0 || (q.position.y < 0.03 && b.k !== 'smoke')) { b.l = 0; q.visible = false; } }
    const near = this.lamps.slice().sort((a, b) => Math.hypot(a[0] - this.at.x, a[2] - this.at.z) - Math.hypot(b[0] - this.at.x, b[2] - this.at.z)); this.lights.forEach((l, i) => { const p = near[i]; l.intensity = p ? this.night * 2.6 : 0; if (p) l.position.set(...p); });
    for (const f of this.folk.values()) {
      f.t += dt; f.wait -= dt; f.joy -= dt; const dx = f.tx - f.x, dy = f.ty - f.y, l = Math.hypot(dx, dy); let hop = 0;
      if (l > 0.02 && f.wait <= 0) { const v = Math.min(l, dt * 1.05); f.x += (dx / l) * v; f.y += (dy / l) * v; if (Math.abs(dx) > 0.01) f.dir = dx < 0 ? 1 : -1; hop = Math.abs(Math.sin(f.t * 8.5)) * 0.13; } else if (l <= 0.02) { f.x = f.tx; f.y = f.ty; if (f.wait <= 0) { const X = Math.round(f.x), Y = Math.round(f.y), o = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([i, j]) => this.walk(X + i, Y + j)).map(([i, j]) => [X + i, Y + j, (this.st.map[this.key(X + i, Y + j)] ? 4 : 1) * (f.last === this.key(X + i, Y + j) ? 0.1 : 1) * (0.4 + Math.random())]).sort((a, b) => b[2] - a[2])[0]; f.last = this.key(X, Y); if (o) [f.tx, f.ty] = o; else if (!this.walk(X, Y)) [f.x, f.y] = [f.tx, f.ty] = this.spot(Math.floor(Math.random() * 40)); if (Math.random() < 0.3) f.wait = 1 + Math.random() * 3.5; } }
      if (f.joy > 0) hop = Math.abs(Math.sin(f.t * 9)) * 0.3; const m = f.maps[f.joy > 0 ? 2 : f.t % 3.4 < 0.13 ? 1 : 0]; if (f.q.material.map !== m) f.q.material.map = m; const X = f.x + 0.5 - N / 2, Z = f.y + 0.5 - N / 2, b = Math.sin(f.t * 2.6) * 0.012; f.q.position.set(X, hop + 0.02, Z + 0.12); f.q.rotation.x = -0.5; f.q.scale.set(f.dir * (f.id === 'mocha' ? 1.02 : 0.82) * (1 - b), (f.id === 'mocha' ? 1.02 : 0.82) * (1 + b + (hop ? 0.03 : 0)), 1); f.s.position.set(X, 0.045, Z + 0.1); f.s.scale.setScalar(1 - hop);
    }
    for (const f of this.folk.values()) f.q.material.emissiveIntensity = 1 + this.night * 1.6; if (this.fog0 !== this.sd && this.scene.fog) { this.fog0 = this.sd; this.scene.fog.near = this.sd + 14; this.scene.fog.far = this.sd + 52; }
    const r = this.r; r.setRenderTarget(this.A); r.render(this.scene, this.cam); this.fs.material = this.blur; const u = this.blur.uniforms, W = this.B.width, H = this.B.height; let src = this.A; for (const [x, y] of [[1, 0], [0, 1], [2, 0], [0, 2]]) { const to = src === this.B ? this.C : this.B; u.m.value = src.texture; u.d.value.set(x / W, y / H); r.setRenderTarget(to); r.render(this.fscene, this.fcam); src = to; } this.fs.material = this.mix; this.mix.uniforms.a.value = this.A.texture; this.mix.uniforms.b.value = src.texture; r.setRenderTarget(null); r.render(this.fscene, this.fcam);
  }
}
