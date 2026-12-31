// まち：斜め上から見下ろす3Dの箱庭。アニメ塗り（3段の明るさ）と、奥行きから拾った茶色の線で描く
import * as T from './lib/three.js';
import { skin, flank, coatOf, portrait } from './art.js';
export const N = 26; // まちの1辺のマス
// size [横,奥] / pt にぎわい / lv 建てられるまちレベル / sale 1日の売上
export const BUILD = {
  hall: { tab: 0, name: '役場', price: 0, size: [3, 2], pt: 10, lv: 1, one: 1, h: 1.7, wall: '#fff1d6', roof: '#6fa8dc', top: 'gable', sign: 'paw', flag: 1 },
  house: { tab: 1, name: 'おうち', price: 250, size: [2, 2], pt: 12, lv: 1, h: 1.15, wall: '#ffe9cf', roof: '#f28b82', top: 'gable', chimney: 1, note: '友達を2匹よべる' },
  cafe: { tab: 0, name: 'カフェ', price: 400, size: [3, 3], pt: 20, lv: 1, sale: 25, h: 1.35, open: 1, wall: '#f7dcc0', roof: '#8d6e63', awn: ['#c0796a', '#fff6e6'], sign: 'cup' }, // 中が見える、屋根なしの客席つき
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
const seed0 = () => ({ map: { ...Object.fromEntries(Array.from({ length: 7 }, (_, i) => [`8,${9 + i}`, 'path'])), ...Object.fromEntries(Array.from({ length: 7 }, (_, i) => [`${5 + i},12`, 'path'])) }, b: [{ k: 'hall', x: 7, y: 7, d: '' }, { k: 'house', x: 11, y: 9, d: '' }, { k: 'tree', x: 4, y: 7, d: '' }, { k: 'tree', x: 13, y: 7, d: '' }, { k: 'sakura', x: 5, y: 10, d: '' }, { k: 'bed', x: 6, y: 9, d: '' }, { k: 'lamp', x: 10, y: 11, d: '' }] });
export const fresh = () => { const s = seed0(); grow(s); return s; };
// 前の広さ（18マス）の町を、今の広さへ広げる。道の多い列を太くし、残りは町全体に通り道としてはさむ。置き場のないカフェの数を返す
export const grow = (s) => {
  if (s.n === N) return 0; const O = 18, cell = (a, x, y) => (a ? [y, x] : [x, y]);
  for (const a of [0, 1]) {
    const road = Array(O).fill(0), cut = Array(O).fill(0); for (const k in s.map) if (!['pond', 'fence'].includes(s.map[k])) road[+k.split(',')[a]]++;
    for (const b of s.b) { const w = sizeOf(b.k === 'cafe' ? 'house' : b.k, b.r)[a], p = a ? b.y : b.x; for (let c = p; c < p + w - 1; c++) cut[c]++; }
    const pick = []; for (const c of road.map((n, i) => [n, i]).filter(([n]) => n >= 5).sort((p, q) => q[0] - p[0]).map((p) => p[1])) for (let n = 0; n < 2 && pick.length < 4; n++) pick.push(c);
    const rest = Array.from({ length: O - 2 }, (_, i) => i + 1); while (pick.length < 6) { const c = rest.map((q) => [Math.min(4, ...pick.map((p) => Math.abs(p - q))) * 2 - cut[q] * 1.2, q]).sort((p, q) => q[0] - p[0])[0][1]; pick.push(c); rest.splice(rest.indexOf(c), 1); }
    for (const c of pick.sort((p, q) => q - p)) { const m = {}; for (const k in s.map) { const q = k.split(',').map(Number), v = s.map[k], e = [...q]; if (q[a] > c) e[a]++; m[e] = v; if (q[a] === c) { e[a]++; const next = [...q]; next[a]++; if (v !== 'fence' || s.map[next] === 'fence') m[e] = v; } } s.map = m; for (const b of s.b) { const k = a ? 'y' : 'x'; if (b[k] > c) b[k]++; } }
  }
  const m = {}; for (const k in s.map) { const [x, y] = k.split(',').map(Number); m[`${x + 1},${y + 1}`] = s.map[k]; } s.map = m; for (const b of s.b) { b.x++; b.y++; } s.n = N;
  // カフェは席の分だけ広くなった。近くの空き地へ移す
  const cafes = s.b.filter((b) => b.k === 'cafe'), used = new Set(); s.b = s.b.filter((b) => b.k !== 'cafe'); const take = (b) => { const [w, l] = sizeOf(b.k, b.r); for (let j = 0; j < l; j++) for (let i = 0; i < w; i++) used.add(`${b.x + i},${b.y + j}`); }; s.b.forEach(take); let spare = 0;
  for (const b of cafes) { let best = null, d = 1e9; for (let y = 0; y <= N - 3; y++) for (let x = 0; x <= N - 3; x++) { let e = Math.hypot(x + 0.5 - b.x, y + 0.5 - b.y); for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const k = `${x + i},${y + j}`; if (used.has(k)) e = 1e9; else if (s.map[k]) e += 3; } if (e < d) { d = e; best = [x, y]; } } if (best) { [b.x, b.y] = best; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) delete s.map[`${b.x + i},${b.y + j}`]; s.b.push(b); take(b); } else spare++; }
  return spare;
};
// テスト用の町。2マス幅の通りで区切る。level 0=軽め 1=多め 2=限界
export const bulk = (level) => {
  const map = {}, b = [], used = new Set(), put = (k, x, y, r = 0) => { const [w, l] = sizeOf(k, r); if (x + w > N || y + l > N) return 0; for (let j = 0; j < l; j++) for (let i = 0; i < w; i++) if (used.has(`${x + i},${y + j}`) || map[`${x + i},${y + j}`]) return 0; for (let j = 0; j < l; j++) for (let i = 0; i < w; i++) used.add(`${x + i},${y + j}`); b.push({ k, x, y, r, d: 'x' }); return w; };
  const shop = ['cafe', 'house', 'flower', 'wheel', 'bakery', 'house', 'fish', 'bath', 'book', 'post', 'clock', 'house', 'fountain'], deco = ['tree', 'sakura', 'lamp', 'bed', 'bench', 'stall', 'statue'], max = [10, 28, 99][level]; let n = 0, m = 0;
  for (let i = 0; i < N; i++) for (let y = 0; y < N; y += level ? 5 : 10) for (const e of [0, 1]) if (y + e < N) map[`${i},${y + e}`] = level === 1 ? 'brick' : 'path'; for (let y = 0; y < N; y++) for (const x of [12, 13]) map[`${x},${y}`] = 'path';
  put('hall', 8, 12); for (let y = 2; y < N; y += 5) for (let x = 0; x < N; ) { if (b.length < max && put(shop[n % shop.length], x, y)) { x += sizeOf(shop[n++ % shop.length])[0] + 1; } else x++; }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if ((level === 2 || (x * 7 + y * 5) % (level ? 4 : 11) < 1) && put(deco[m % deco.length], x, y)) m++;
  return { map, b, n: N };
};
export const score = (t) => Math.floor(t.b.reduce((a, b) => a + BUILD[b.k].pt, 0) + Object.values(t.map).reduce((a, k) => a + PAINT[k].pt, 0));
export const rank = (t) => { const s = score(t); let l = 1; while (l < STEPS.length && s >= STEPS[l]) l++; return { lv: l, s, from: STEPS[l - 1], to: STEPS[l] ?? null }; };
export const room4 = (t) => 2 + 2 * t.b.filter((b) => b.k === 'house').length; // 友達のよべる数

// ---- ドットの貼り絵 ----
const cv = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); fn(g, w, h); return c; };
const tex = (c, rep) => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
let sd = 5; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
const speck = (g, w, h, n, a) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${rnd() < 0.5 ? '90,60,40' : '255,255,255'},${a * rnd()})`; g.fillRect(Math.floor(rnd() * w), Math.floor(rnd() * h), 1 + Math.floor(rnd() * 2), 1); } };
const SKIN = { // やわらかい貼り絵。細かいざらつきは入れない
  plain: (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); },
  wood: (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(110,65,40,.3)'; for (let y = 0; y < h; y += 32) { g.fillRect(0, y, w, 3); g.fillRect((y * 1.4 + 20) % w, y, 3, 32); } },
  brick: (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); for (const [x, y, c] of [[14, 20, 40], [78, 52, 34], [38, 84, 44], [92, 108, 26], [70, 8, 30]]) { g.fillStyle = 'rgba(110,65,45,.2)'; g.beginPath(); g.roundRect(x, y, c, 13, 5); g.fill(); } },
  tile: (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(80,40,50,.34)'; g.lineWidth = 4; for (let j = 0; j < 4; j++) for (let i = -1; i < 5; i++) { const X = i * 32 + (j % 2) * 16, Y = j * 32; g.beginPath(); g.moveTo(X, Y); g.lineTo(X, Y + 14); g.arc(X + 16, Y + 14, 16, Math.PI, 0, true); g.stroke(); } },
  leaf: (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(60,90,60,.26)'; g.lineWidth = 5; g.lineCap = 'round'; for (const [x, y] of [[24, 30], [88, 22], [56, 66], [108, 80], [18, 96], [76, 112]]) { g.beginPath(); g.arc(x, y, 11, 0.3, 2.6); g.stroke(); } },
};
const MATS = {}; let glowMat, glassMat;
let ramp;
const toon = (o) => new T.MeshToonMaterial({ gradientMap: ramp, ...o });
const setup = () => { if (ramp) return; ramp = new T.DataTexture(new Uint8Array([120, 120, 205, 255]), 4, 1, T.RedFormat); ramp.minFilter = ramp.magFilter = T.NearestFilter; ramp.needsUpdate = true; for (const k in SKIN) MATS[k] = toon({ map: tex(cv(128, 128, SKIN[k]), 1), vertexColors: true }); glowMat = toon({ vertexColors: true, emissive: 0xffd58a, emissiveIntensity: 0 }); glassMat = toon({ color: 0x9fd6ea, emissive: 0xffbf5e, emissiveIntensity: 0 }); };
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
  ball(m, x, y, z, r, col, sq = 1) { const g = new T.IcosahedronGeometry(r, r > 0.18 ? 3 : 1), p = g.attributes.position, o = this.bag(m), C = new T.Color(col); for (let i = 0; i < p.count; i++) { o.v.push(x + p.getX(i), y + p.getY(i) * sq, z + p.getZ(i)); o.n.push(p.getX(i) / r, p.getY(i) / r, p.getZ(i) / r); o.u.push(p.getX(i) + p.getZ(i), p.getY(i)); o.c.push(C.r, C.g, C.b); } return this; }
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
const plane = (w, h, c, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), toon({ map: tex(c), transparent: true, alphaTest: 0.5 })); m.position.set(x, y, z); return m; };
const shape = {};
const make = (k) => { // 見本を1つ作って使い回す。原点は敷地の中央
  if (shape[k]) return shape[k].clone();
  const d = BUILD[k], [w, l] = d.size, q = new Kit(), W = w - 0.36, D = l - 0.62, z = -0.12, F = z + D / 2; let sign = [];
  const win = (x, y, s = 0.42) => { q.box('plain', x, y - 0.05, F + 0.02, s + 0.14, s + 0.16, 0.06, '#fffaf0'); q.box('glass', x, y + 0.02, F + 0.045, s, s, 0.05, '#fff'); q.box('plain', x, y + 0.02, F + 0.06, 0.05, s, 0.05, '#fffaf0'); q.box('plain', x, y + s / 2, F + 0.06, s, 0.05, 0.05, '#fffaf0'); q.box('wood', x, y - 0.15, F + 0.08, s + 0.16, 0.12, 0.16, '#b9825a'); for (let i = -1; i < 2; i++) q.box('plain', x + i * s * 0.34, y - 0.04, F + 0.1, 0.1, 0.1, 0.1, ['#ff9fb0', '#ffe066', '#ffffff'][i + 1]); };
  if (d.open) {
    q.box('brick', 0, 0, 0, 2.92, 0.07, 2.92, '#c9b7a6').box('wood', 0, 0.07, 0, 2.8, 0.05, 2.8, '#ecc594');
    q.box('plain', 0, 0.1, -1.34, 2.8, d.h, 0.12, d.wall); for (const e of [-1, 1]) { q.box('plain', e * 1.34, 0.1, -1.0, 0.12, d.h, 0.7, d.wall).box('wood', e * 1.36, 0.1, 0.32, 0.1, 0.3, 1.95, '#b98a63').box('leaf', e * 1.36, 0.38, 0.32, 0.18, 0.14, 1.85, '#86c98a'); for (let i = 0; i < 5; i++) q.ball('plain', e * 1.36 + 0.05, 0.53, -0.45 + i * 0.38, 0.06, ['#ff9fb0', '#ffe066', '#fff'][i % 3]); q.box('wood', e * 1.36, 0, 1.34, 0.1, 1.2, 0.1, '#b98a63').box('glow', e * 1.36, 1.2, 1.34, 0.17, 0.2, 0.17, '#fff0c0'); }
    q.box('wood', 0, 0.1, -0.62, 2.0, 0.48, 0.3, '#b9825a').box('plain', 0, 0.58, -0.62, 2.1, 0.06, 0.38, '#fff6e6'); q.box('plain', -0.62, 0.64, -0.66, 0.34, 0.28, 0.24, '#d9534f').box('plain', -0.62, 0.7, -0.52, 0.2, 0.06, 0.06, '#5f463b'); for (const [x, c] of [[0.1, '#ffd9a0'], [0.36, '#ff9fb0'], [0.62, '#fff0cf']]) q.box('plain', x, 0.64, -0.6, 0.2, 0.03, 0.2, '#fff').ball('plain', x, 0.72, -0.6, 0.075, c);
    for (const y of [0.72, 1.02]) { q.box('wood', 0, y, -1.22, 2.0, 0.04, 0.16, '#b98a63'); for (let i = 0; i < 8; i++) q.box('plain', -0.84 + i * 0.24, y + 0.04, -1.22, 0.11, 0.12, 0.1, ['#fff', '#a8d8ea', '#ffc9d3'][i % 3]); }
    q.box('wood', 0, d.h + 0.1, -1.02, 2.96, 0.12, 0.86, d.roof).ears(0, d.h + 0.22, -0.8, 1.0, 0.24, d.roof); for (let i = 0; i < 14; i++) { const x = -1.3 + i * 0.2; q.quad('plain', [x - 0.1, 1.16, -0.28], [x + 0.1, 1.16, -0.28], [x + 0.1, 1.46, -0.6], [x - 0.1, 1.46, -0.6], d.awn[i % 2], 0.3, 0.6).box('plain', x, 1.08, -0.28, 0.196, 0.09, 0.03, d.awn[i % 2]); }
    q.box('wood', 0, 1.56, -0.6, 0.64, 0.6, 0.06, '#8a5a3c'); sign.push(plane(0.54, 0.54, cv(128, 128, (g) => { g.scale(4, 4); g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 32, 32); ICON.cup(g); }), 0, 1.86, -0.56));
    for (const e of [-1, 1]) { q.box('wood', e * 0.72, 0.5, 0.46, 0.46, 0.05, 0.5, '#d9a06c').box('plain', e * 0.72, 0.12, 0.46, 0.08, 0.38, 0.08, '#8d6e63').box('plain', e * 0.72, 0.55, 0.34, 0.2, 0.02, 0.18, '#fff').box('plain', e * 0.72, 0.57, 0.34, 0.12, 0.07, 0.1, e < 0 ? '#ffb3c0' : '#ffe08a'); for (const x of [0.24, 1.17]) q.box('plain', e * x, 0.12, 0.46, 0.07, 0.2, 0.07, '#8d6e63').box('plain', e * x, 0.3, 0.46, 0.3, 0.07, 0.3, '#e0616e'); }
  }
  if (d.h && !d.open) {
    q.box('brick', 0, 0, z, W + 0.1, 0.14, D + 0.1, '#c9b7a6'); q.box(k === 'house' || k === 'bath' ? 'wood' : k === 'clock' || k === 'book' ? 'brick' : 'plain', 0, 0.1, z, k === 'clock' ? 1.15 : W, d.h, k === 'clock' ? 1.15 : D, d.wall);
    for (const x of [-1, 1]) if (k !== 'clock') q.box('wood', (x * W) / 2, 0.1, F, 0.11, d.h, 0.11, '#b98a63');
    const dx = k === 'clock' ? 0 : w > 2 ? 0 : -W * 0.22, fz = k === 'clock' ? z + 0.575 : F;
    q.box('plain', dx, 0.1, fz + 0.02, 0.56, 0.84, 0.06, '#fff6e6'); q.box('wood', dx, 0.1, fz + 0.045, 0.44, 0.74, 0.06, d.roof); q.box('glass', dx, 0.5, fz + 0.06, 0.26, 0.22, 0.05, '#fff'); q.box('glow', dx + 0.14, 0.42, fz + 0.09, 0.05, 0.05, 0.04, '#ffd65c'); q.box('brick', dx, 0, fz + 0.2, 0.7, 0.08, 0.3, '#d9cbbb');
    if (k !== 'clock') { if (w > 2) { win(-W * 0.33, 0.5); win(W * 0.33, 0.5); } else win(W * 0.22, 0.5, 0.5); if (d.h > 1.5) for (const x of w > 2 ? [-0.33, 0, 0.33] : [-0.22, 0.22]) win(W * x, 1.24, 0.34); }
    if (k !== 'clock') for (const y of d.h > 1.5 ? [0.5, 1.24] : [0.55]) { for (const e of [-1, 1]) for (const Z of l > 1 ? [z - D * 0.22, z + D * 0.24] : [z]) { const X = (e * W) / 2, a = y > 1 ? 0.3 : 0.36; q.box('plain', X + e * 0.02, y - 0.05, Z, 0.06, a + 0.14, a + 0.12, '#fffaf0').box('glass', X + e * 0.045, y + 0.01, Z, 0.05, a, a, '#fff').box('plain', X + e * 0.06, y + 0.01, Z, 0.05, a, 0.05, '#fffaf0').box('plain', X + e * 0.06, y + a / 2, Z, 0.05, 0.05, a, '#fffaf0'); } for (const f of w > 2 ? [-0.33, 0, 0.33] : [-0.24, 0.24]) q.box('plain', W * f, y - 0.05, z - D / 2 - 0.02, 0.46, 0.46, 0.06, '#fffaf0').box('glass', W * f, y + 0.01, z - D / 2 - 0.045, 0.34, 0.34, 0.05, '#fff'); }
    if (d.awn) for (let i = 0, n = Math.round(W * 5); i < n; i++) { const x = -W / 2 + ((i + 0.5) * W) / n, s = W / n; q.quad('plain', [x - s / 2, 0.98, F + 0.5], [x + s / 2, 0.98, F + 0.5], [x + s / 2, 1.24, F + 0.02], [x - s / 2, 1.24, F + 0.02], d.awn[i % 2], 0.3, 0.6).box('plain', x, 0.89, F + 0.5, s * 0.98, 0.1, 0.03, d.awn[i % 2]); }
    const top = d.h + 0.1;
    if (d.top === 'gable') { const h = D * 0.62; q.gable(0, top, z, W, h, D, d.roof, d.wall); q.ears(0, top + h, z, W * 0.32, 0.2, d.roof); }
    if (d.top === 'flat') { q.box('wood', 0, top, z, W + 0.24, 0.16, D + 0.24, d.roof); q.box('plain', 0, top + 0.16, z, W + 0.1, 0.05, D + 0.1, '#e9d8c4'); q.ears(0, top + 0.16, F, W * 0.34, 0.24, d.roof); for (const x of [-0.5, 0.5]) q.ball('leaf', x, top + 0.34, z - 0.2, 0.2, '#7cc47a'); }
    if (d.top === 'spire') { q.box('plain', 0, top, z, 1.4, 0.14, 1.4, '#fff6e6'); const y = top + 0.14, s = 0.72; for (const [a, b] of [[[-s, s], [s, s]], [[s, s], [s, -s]], [[s, -s], [-s, -s]], [[-s, -s], [-s, s]]]) q.quad('tile', [a[0], y, a[1] + z], [b[0], y, b[1] + z], [0, y + 1.1, z], [0, y + 1.1, z], d.roof, 1.4, 1.2); q.ears(0, y - 0.05, z + 0.66, 0.42, 0.2, d.roof); sign.push(plane(0.86, 0.86, cv(128, 128, (g) => { g.scale(4, 4); g.fillStyle = '#5f463b'; g.beginPath(); g.arc(16, 16, 16, 0, 7); g.fill(); g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(16, 16, 13, 0, 7); g.fill(); g.fillStyle = '#5f463b'; g.fillRect(15, 6, 2, 11); g.fillRect(15, 15, 8, 2); for (const [x, y] of [[15, 4], [15, 26], [4, 15], [26, 15]]) g.fillRect(x, y, 2, 2); }), 0, 2.45, z + 0.6)); }
    if (d.chimney) { q.box('brick', W * 0.3, top, z - D * 0.18, 0.26, 0.85, 0.26, '#cf8a72'); q.box('plain', W * 0.3, top + 0.85, z - D * 0.18, 0.34, 0.08, 0.34, '#fff0dc'); }
    if (d.stack) { q.box('brick', W * 0.4, 0, z - D * 0.2, 0.34, 3.0, 0.34, '#d9a28a'); q.box('plain', W * 0.4, 3.0, z - D * 0.2, 0.42, 0.1, 0.42, '#8d6e63'); q.box('plain', dx, 0.66, F + 0.12, 0.8, 0.26, 0.02, '#4a78b0'); }
    if (d.flag) { q.box('wood', 0, top + 0.6, z, 0.06, 1.15, 0.06, '#8d6e63'); q.box('plain', 0.3, top + 1.35, z, 0.56, 0.36, 0.03, '#ff9fb0'); }
    if (d.sign) { const y = d.awn ? 1.46 : d.h > 1.5 ? 0.98 : 1.22, s = 0.52; sign.push(plane(s, s, cv(128, 128, (g) => { g.scale(4, 4); g.fillStyle = '#8a5a3c'; g.fillRect(1, 1, 30, 30); g.fillStyle = '#fffaf0'; g.fillRect(3, 3, 26, 26); ICON[d.sign](g); }), d.awn || w > 2 ? 0 : -W * 0.22 + 0.62, y, F + (d.awn ? 0.12 : 0.09))); q.box('wood', d.awn || w > 2 ? 0 : -W * 0.22 + 0.62, y - s / 2 - 0.03, F + 0.04, s + 0.08, s + 0.06, 0.06, '#8a5a3c'); }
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
  if (PAINT[k]) { const g = c.getContext('2d'); const p = cv(TP * 2, TP * 2, (q) => { for (let i = 0; i < 4; i++) { grass(q, (i % 2) * TP, (i >> 1) * TP); tile(q, k === 'fence' || k === 'pond' ? null : k, (i % 2) * TP, (i >> 1) * TP, () => true); } if (k === 'pond') { q.fillStyle = '#d8d0c4'; q.beginPath(); q.roundRect(8, 8, 80, 80, 24); q.fill(); q.fillStyle = '#7ccbe6'; q.beginPath(); q.roundRect(16, 16, 64, 64, 18); q.fill(); q.fillStyle = '#d5f4fb'; q.fillRect(28, 34, 20, 4); q.fillRect(46, 56, 18, 4); } if (k === 'fence') { q.fillStyle = '#fff6e6'; q.strokeStyle = '#6b4c3e'; q.lineWidth = 3; for (const y of [42, 62]) { q.fillRect(0, y, 96, 9); q.strokeRect(-3, y, 102, 9); } for (const x of [8, 32, 56, 80]) { q.beginPath(); q.roundRect(x, 26, 11, 54, 5); q.fill(); q.stroke(); } } }); g.beginPath(); g.roundRect(14, 14, S - 28, S - 28, 18); g.clip(); g.drawImage(p, 14, 14, S - 28, S - 28); return c; }
  const cam = new T.PerspectiveCamera(20, 1, 0.1, 60), h = BUILD[k].h ? BUILD[k].h + 1.0 : BUILD[k].wheel ? 4 : BUILD[k].tree || BUILD[k].lamp ? 1.8 : 0.9, R = Math.max(w * 0.95, h * 0.95, l * 0.8, 1.15); cam.position.set(R * 1.5, h / 2 + R * 2.4, R * 4.4); cam.lookAt(0, h * 0.44, 0); spin(G, 0.3); snap.s.add(G); snap.r.render(snap.s, cam); snap.s.remove(G); c.getContext('2d').drawImage(snap.r.domElement, 0, 0, S, S); return c;
};
const spin = (G, a) => { const w = G.getObjectByName('spin'); if (!w) return; w.rotation.z = a; for (let i = 0; i < 8; i++) G.getObjectByName('car' + i).position.set(Math.cos(a + i * 0.7854) * 1.7, 2.1 + Math.sin(a + i * 0.7854) * 1.7, 0); };

// ---- 地面 ----
const TP = 48;
const grass = (g, X, Y) => { g.fillStyle = (X / TP + Y / TP) % 2 ? '#a9d490' : '#a1cd88'; g.fillRect(X, Y, TP, TP); g.lineCap = 'round'; if (rnd() < 0.5) { const x = X + 10 + rnd() * 28, y = Y + 14 + rnd() * 24; g.strokeStyle = '#86c472'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x - 5, y - 5); g.lineTo(x - 2, y); g.moveTo(x, y - 8); g.lineTo(x, y); g.moveTo(x + 5, y - 5); g.lineTo(x + 2, y); g.stroke(); } if (rnd() < 0.13) { const x = X + 12 + rnd() * 24, y = Y + 12 + rnd() * 24; g.fillStyle = ['#fff', '#ffc9d6', '#fff0a0'][Math.floor(rnd() * 3)]; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(x + Math.cos(i * 1.257) * 4, y + Math.sin(i * 1.257) * 4, 3.2, 0, 7); g.fill(); } g.fillStyle = '#ffc34d'; g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill(); } };
const tile = (g, k, X, Y, same) => {
  if (!k) return; const l = same(-1, 0), r = same(1, 0), t = same(0, -1), b = same(0, 1), e = 5, q = 14, line = { path: '#8f765d', brick: '#8a4a3a', sand: '#a98050' }[k], shape = (m) => { const x = X + (l ? -1 : m), y = Y + (t ? -1 : m), x2 = X + TP + (r ? 1 : -m), y2 = Y + TP + (b ? 1 : -m); g.beginPath(); g.roundRect(x, y, x2 - x, y2 - y, [l || t ? 0 : q, r || t ? 0 : q, r || b ? 0 : q, l || b ? 0 : q]); };
  g.fillStyle = line; shape(e - 3); g.fill(); g.save(); shape(e); g.clip(); g.fillStyle = { path: '#cdb89c', brick: '#b9674f', sand: '#ecca98' }[k]; g.fillRect(X - 1, Y - 1, TP + 2, TP + 2);
  if (k === 'path') for (const [x, y, w, h] of [[2, 3, 20, 18], [25, 2, 21, 20], [1, 25, 14, 20], [18, 25, 16, 19], [37, 26, 10, 19]]) { g.fillStyle = ['#f3e8d5', '#eadbc3', '#f8f0e2'][Math.floor(rnd() * 3)]; g.beginPath(); g.roundRect(X + x, Y + y, w, h, 7); g.fill(); }
  if (k === 'brick') for (let j = 0; j < 4; j++) for (let i = -1; i < 3; i++) { g.fillStyle = ['#e59d82', '#dc8d72', '#eeae95'][Math.floor(rnd() * 3)]; g.beginPath(); g.roundRect(X + i * 24 + (j % 2) * 12 + 1, Y + j * 12 + 1, 22, 10, 3); g.fill(); }
  if (k === 'sand') for (let i = 0; i < 4; i++) { g.fillStyle = '#dcb57c'; g.beginPath(); g.ellipse(X + 6 + rnd() * 36, Y + 6 + rnd() * 36, 3, 2, 0, 0, 7); g.fill(); }
  g.restore();
};
const VERT = 'varying vec2 vUv; varying vec3 vP; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }';
const waterMat = (sea) => new T.ShaderMaterial({ uniforms: { t: { value: 0 }, day: { value: 1 }, tint: { value: new T.Color(1, 1, 1) } }, vertexShader: VERT, fragmentShader: `varying vec2 vUv; varying vec3 vP; uniform float t, day; uniform vec3 tint;
float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + vec2(1.)), f.x), f.y); }
void main(){ vec2 p = vP.xz; float a = n(p * 1.3 + vec2(t * .35, t * .2)), b = n(p * vec2(2.2, 4.4) - vec2(t * .5, 0.));
 vec3 c = mix(vec3(.2, .6, .76), vec3(.3, .72, .84), smoothstep(.45, .5, a)); c = mix(c, vec3(.62, .9, .94), smoothstep(.74, .77, b) * .5);
 ${sea ? `vec2 q = abs(p) - ${(N / 2).toFixed(1)}; float d = max(q.x, q.y); float w = d - .22 - .16 * sin(t * 1.1 + (p.x + p.y) * .6); c = mix(c, vec3(.45, .82, .86), smoothstep(2.4, 0., d)); c = mix(c, vec3(1.), step(w, .1) * step(0., d)); c = mix(c, vec3(.75, .93, .97), smoothstep(12., 26., length(p)));` : ''}
 gl_FragColor = vec4(c * tint, 1.); }` });

const POST = { v: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
  blur: 'varying vec2 vUv; uniform sampler2D m; uniform vec2 d; void main(){ vec4 s = texture2D(m, vUv) * .227; s += (texture2D(m, vUv + d * 1.38) + texture2D(m, vUv - d * 1.38)) * .316; s += (texture2D(m, vUv + d * 3.23) + texture2D(m, vUv - d * 3.23)) * .0703; gl_FragColor = s; }',
  // 奥行きから、形の境目と角に線を引く
  mix: `varying vec2 vUv; uniform sampler2D a, b, z; uniform float night, tilt, near, far; uniform vec2 px;
float d(vec2 o){ float v = texture2D(z, vUv + o * px).r; return near * far / (far - v * (far - near)); }
float edge(float w){ float c = d(vec2(0.)), l = d(vec2(-w, 0.)), r = d(vec2(w, 0.)), u = d(vec2(0., w)), n = d(vec2(0., -w)); float e = max(abs(l + r - 2. * c), abs(u + n - 2. * c)); return smoothstep(.055, .12, e * (1. - smoothstep(.0, 1., (c - tilt - 16.) / 24.))); }
void main(){ vec3 c = texture2D(a, vUv).rgb, q = texture2D(b, vUv).rgb; c += max(q - .8, 0.) * mix(.15, .8, night);
 c = c * (1.04 + .16 * c) / (1. + .2 * c); float l = dot(c, vec3(.3, .59, .11)); c = mix(vec3(l), c, 1.14);
 float e = max(edge(1.), edge(1.9) * .85); vec2 k = px * 1.9; float fur = 1. - min(texture2D(a, vUv).a, min(min(texture2D(a, vUv + vec2(k.x, 0.)).a, texture2D(a, vUv - vec2(k.x, 0.)).a), min(texture2D(a, vUv + vec2(0., k.y)).a, texture2D(a, vUv - vec2(0., k.y)).a))); // 毛は、毛の色を少し濃くするだけ
 c = mix(c, mix(mix(vec3(.085, .042, .03), vec3(.03, .025, .07), night), c * .55, fur), e * mix(.8, .26, fur));
 c = pow(max(c, 0.), vec3(1. / 2.2)); gl_FragColor = vec4(c, 1.); }` };
export const sizeOf = (k, r = 0) => (r % 2 ? [BUILD[k].size[1], BUILD[k].size[0]] : BUILD[k].size);

// ---- 立体の住民 ----
const BALL = () => { const g = new T.SphereGeometry(1, 40, 28), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = z >= -0.02, s = 0.93; u.setXY(i, f ? 0.25 + x * 0.25 * s : 0.75 - x * 0.25 * s, 0.5 + y * 0.5 * s); // 前後から絵を写す
    const a = Math.atan2(x, z), tuft = 1 + 0.05 * (Math.abs(((a * 5.1 + y * 7) % 1 + 1) % 1 - 0.5) - 0.25) * (1 - y * y), low = y < -0.55 ? 0.94 : 1; p.setXYZ(i, Math.sign(x) * Math.abs(x) ** 0.92 * tuft, y * (y < 0 ? 0.92 : 1) * low, z * tuft); } g.computeVertexNormals(); return g; };
const part = (geo, col, x, y, z, sx = 1, sy = sx, sz = sx) => { const m = new T.Mesh(geo, typeof col === 'string' ? (colored[col] ??= toon({ color: col })) : col); m.position.set(x, y, z); m.scale.set(sx, sy, sz); return m; };
const colored = {}, G3 = {};
const HAT = { // 帽子。頭のてっぺんが y=0
  ribbon: (h, P) => { for (const k of [-1, 1]) h.add(P(G3.ball, '#ff8fa3', 0.2 + k * 0.12, 0.0, 0.12, 0.13, 0.1, 0.06)); h.add(P(G3.ball, '#ff6f8a', 0.2, 0, 0.14, 0.055)); },
  beret: (h, P) => { h.add(P(G3.ball, '#e0616e', -0.05, 0.02, 0, 0.27, 0.11, 0.25), P(G3.tube, '#c04a58', -0.05, 0.13, 0, 0.022, 0.08, 0.022)); },
  party: (h, P) => { h.add(P(G3.cone, '#7cc4f5', 0, 0.17, 0, 0.16, 0.4, 0.16), P(G3.ball, '#ffe066', 0, 0.38, 0, 0.055)); },
  straw: (h, P) => { h.add(P(G3.tube, '#f3d58c', 0, 0.0, 0, 0.42, 0.035, 0.42), P(G3.ball, '#f3d58c', 0, 0.02, 0, 0.23, 0.2, 0.23), P(G3.tube, '#e0616e', 0, 0.05, 0, 0.236, 0.055, 0.236)); },
  berry: (h, P) => { h.add(P(G3.ball, '#ff7285', 0, 0.0, 0, 0.27, 0.25, 0.27), P(G3.cone, '#74c47c', 0, 0.24, 0, 0.16, 0.07, 0.16), P(G3.tube, '#5a9a60', 0, 0.3, 0, 0.02, 0.08, 0.02)); },
  witch: (h, P) => { const c = P(G3.cone, '#6d5aa8', 0.02, 0.24, 0, 0.2, 0.5, 0.2); c.rotation.z = -0.16; h.add(P(G3.tube, '#6d5aa8', 0, 0.0, 0, 0.4, 0.035, 0.4), c, P(G3.tube, '#ffd65c', 0, 0.045, 0, 0.2, 0.06, 0.2)); },
  crown: (h, P) => { h.add(P(G3.tube, '#ffd65c', 0, 0.05, 0, 0.19, 0.13, 0.19)); for (let i = 0; i < 6; i++) h.add(P(G3.cone, '#ffd65c', Math.sin(i * 1.047) * 0.17, 0.17, Math.cos(i * 1.047) * 0.17, 0.055, 0.13, 0.055)); },
};
// 色ちがいの小さな部品を1つの形にまとめて、描く回数を減らす
let paintMat, hairMat;
const fuse = (G, keep = []) => {
  const v = [], n = [], c = [], gone = []; G.updateMatrixWorld(true); const inv = G.matrixWorld.clone().invert(), p = new T.Vector3();
  for (const o of [...G.children]) { if (!o.isMesh || keep.includes(o)) continue; const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, m = inv.clone().multiply(o.matrixWorld), nm = m.clone().invert().transpose(), P0 = g.attributes.position, N0 = g.attributes.normal, C = o.material.color; for (let i = 0; i < P0.count; i++) { p.fromBufferAttribute(P0, i).applyMatrix4(m); v.push(p.x, p.y, p.z); p.fromBufferAttribute(N0, i).transformDirection(nm); n.push(p.x, p.y, p.z); c.push(C.r, C.g, C.b); } gone.push(o); }
  if (gone.length < 2) return; gone.forEach((o) => G.remove(o)); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); G.add(new T.Mesh(g, (paintMat ??= toon({ vertexColors: true }))));
};
// 胴。真横から絵を写す
const TRUNK = () => { const g = new T.SphereGeometry(1, 28, 20), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, 0.5 + p.getZ(i) * 0.49, 0.5 + p.getY(i) * 0.49); return g; };
const kept = {}, keepTex = (k, fn) => (kept[k] ??= toon({ map: tex(fn()) }));
// 服の布。横向きに写すので、縦線が胴を一周する縞になる
const CLOTH = {
  apron: ['#ffd9e0', (g) => { g.fillStyle = '#fff'; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { g.beginPath(); g.arc(12 + i * 22 + (j % 2) * 11, 10 + j * 22, 4, 0, 7); g.fill(); } }],
  sweater: ['#fff6e6', (g) => { g.fillStyle = '#7cb9ea'; for (let i = 0; i < 5; i++) g.fillRect(8 + i * 26, 0, 13, 128); }],
  sailor: ['#fffdf8', (g) => { g.fillStyle = '#5b84c4'; g.fillRect(84, 0, 44, 70); g.fillStyle = '#fff'; g.fillRect(90, 0, 4, 64); }],
  hanten: ['#d96a5e', (g) => { g.fillStyle = '#ffe9c4'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.beginPath(); g.arc(16 + i * 32, 16 + j * 34 + (i % 2) * 14, 7, 0, 7); g.fill(); } g.fillStyle = '#4d4a63'; g.fillRect(108, 0, 20, 128); }],
  cape: ['#e4525f', () => {}],
};
const cloth3 = (k) => keepTex('w' + k, () => { const c = document.createElement('canvas'), g = c.getContext('2d'), [f, d] = CLOTH[k]; c.width = c.height = 128; g.fillStyle = f; g.fillRect(0, 0, 128, 128); d(g); return c; });
const UP = new T.Vector3(0, 1, 0);
const tuft = (col, x, y, z, dx, dy, dz, len, wide) => { const m = part(G3.ear, col, x, y, z, wide, len, wide * 0.7); m.quaternion.setFromUnitVectors(UP, new T.Vector3(dx, dy, dz).normalize()); return m; };
// 細い毛を1つの形にまとめて植える。毛 = [根もと, 面の向き, 毛の向き, 長さ, 太さ, 色]
const plant = (list) => {
  const n = list.length * 9, v = new Float32Array(n * 3), nn = new Float32Array(n * 3), c = new Float32Array(n * 3), a = new T.Vector3(), b = new T.Vector3(), d = new T.Vector3(), q = new T.Vector3(); let i = 0;
  for (const [p, m, e, len, w, col] of list) { d.set(...e).normalize(); a.set(d.y, -d.x, 0.31 * d.z + 0.02).cross(d).normalize(); b.crossVectors(d, a); const B = [0, 1, 2].map((k) => { const t = k * 2.094; return [0, 1, 2].map((j) => p[j] + (a.getComponent(j) * Math.cos(t) + b.getComponent(j) * Math.sin(t)) * w); }), tip = [p[0] + d.x * len, p[1] + d.y * len - len * 0.12, p[2] + d.z * len]; q.set(...m).normalize();
    for (let k = 0; k < 3; k++) for (const [P0, s] of [[B[k], 0.9], [B[(k + 1) % 3], 0.9], [tip, 1.06]]) { v.set(P0, i); nn[i] = q.x; nn[i + 1] = q.y; nn[i + 2] = q.z; for (let j = 0; j < 3; j++) c[i + j] = Math.min(1, col[j] * s); i += 3; } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nn, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); return new T.Mesh(g, (hairMat ??= (() => { const m = toon({ vertexColors: true }); m.onBeforeCompile = (h) => { h.fragmentShader = h.fragmentShader.replace('#include <opaque_fragment>', '#include <opaque_fragment>\n gl_FragColor.a = 0.;'); }; return m; })())); // a=0 は「毛」の印。仕上げで縁取りを弱める
};
const dye = new T.Color(), rgb = (h, k = 1) => { dye.set(h); return [dye.r * k, dye.g * k, dye.b * k]; };
// 絵の色を拾う
const picker = (cv) => { const { width: w, height: h } = cv, D = cv.getContext('2d').getImageData(0, 0, w, h).data; return (u, v, k) => { const i = (Math.min(h - 1, Math.max(0, ((1 - v) * h) | 0)) * w + Math.min(w - 1, Math.max(0, (u * w) | 0))) * 4; dye.setRGB(D[i] / 255, D[i + 1] / 255, D[i + 2] / 255, T.SRGBColorSpace); return [dye.r * k, dye.g * k, dye.b * k]; }; };
// 球の上へ均等に点を打つ
const dots = (n, fn) => { const out = []; for (let i = 0; i < n; i++) { const y = 1 - (2 * (i + 0.5)) / n, q = Math.sqrt(1 - y * y), a = i * 2.39996, h = fn(q * Math.cos(a), y, q * Math.sin(a), ((i * 7919) % 97) / 97, ((i * 104729) % 89) / 89); if (h) out.push(h); } return out; };
const headFur = (pic, hr, hy) => { const at = picker(pic); return plant(dots(1500, (x, y, z, r, q) => { if (z > 0.52 - Math.max(0, y) * 0.1) return; const front = z >= -0.02, side = Math.max(0, 1 - Math.abs(y + 0.25) * 1.1) * Math.max(0, 1 - Math.max(0, z) * 1.2); return [[x * hr * 0.97, y * hy * 0.97, z * 0.281], [x, y, z], [x * 0.62 + (r - 0.5) * 0.22, y > 0.45 ? y * 0.75 - 0.25 + (q - 0.5) * 0.3 : y * 0.25 - 0.8 + (q - 0.5) * 0.2, z * 0.4 - 0.35], (y > 0.45 ? 0.075 : 0.05 + side * 0.12) * (0.7 + r * 0.6), 0.0125, at(front ? 0.25 + x * 0.2325 : 0.75 - x * 0.2325, 0.5 + y * 0.465, 0.88 + q * 0.2)]; })); };
const bodyFur = (pic, bw, bh, bl, by, dressed) => { const at = picker(pic); return plant(dots(1700, (x, y, z, r, q) => { if ((dressed && z > -0.72) || (y < -0.8 && r > 0.4)) return; const chest = z > 0.35 && y > -0.5; return [[x * bw * 0.97, by + y * bh * 0.97, -0.14 + z * bl * 0.97], [x, y, z], [x * 0.42 + (r - 0.5) * 0.2, y * 0.2 - 0.75, chest ? z * 0.42 : -0.6 + (q - 0.5) * 0.2], (chest ? 0.15 : y < 0.3 ? 0.12 : 0.075) * (0.7 + r * 0.6), 0.0135, at(0.5 + z * 0.49, 0.5 + y * 0.49, 0.86 + q * 0.22)]; })); };
// 住民。頭・胴・4本の足・しっぽ。長毛は毛の房が広がり、短毛はほっそり
const coatPic = (id) => cv(512, 256, (g) => { // 立った時の胴の絵。左半分が前、右半分が背中
  const C = coatOf(id), mark = ['mocha', 'kiji', 'tora'].includes(id); g.fillStyle = C.patch; g.fillRect(0, 0, 512, 256); g.fillStyle = C.dark; if (mark) for (let i = 0; i < 6; i++) { const y = 28 + i * 38; for (const [a, b] of [[0, 34], [222, 290], [478, 512]]) { g.beginPath(); g.roundRect(a, y, b - a, 11, 6); g.fill(); } g.beginPath(); g.roundRect(330, y + 5, 108, 11, 6); g.fill(); }
  if (mark) { g.beginPath(); g.roundRect(374, 0, 20, 256, 10); g.fill(); } g.fillStyle = C.solid ? C.shade : '#fffdf8'; g.beginPath(); g.ellipse(128, 130, C.solid ? 58 : 82, C.solid ? 84 : 124, 0, 0, 7); g.fill();
});
const standFur = (pic, bw, bh, bl, by, dressed) => { const at = picker(pic); return plant(dots(1300, (x, y, z, r, q) => { if ((dressed && y > -0.62) || (y < -0.86 && r > 0.4)) return; const f = z >= -0.02; return [[x * bw * 0.97, by + y * bh * 0.97, z * bl * 0.97], [x, y, z], [x * 0.45 + (r - 0.5) * 0.2, y * 0.2 - 0.8, z * 0.45], (f ? 0.09 : 0.1) * (0.7 + r * 0.6), 0.0135, at(f ? 0.25 + x * 0.2325 : 0.75 - x * 0.2325, 0.5 + y * 0.465, 0.87 + q * 0.2)]; })); };
// four=足を1本ずつ動かせる形（部屋用） up=二足歩行（街用）
const pet3 = (id, wear = {}, four, up) => {
  G3.ball ??= new T.SphereGeometry(1, 20, 14); G3.cone ??= new T.ConeGeometry(1, 1, 20); G3.tube ??= new T.CylinderGeometry(1, 1, 1, 24); G3.body ??= BALL(); G3.trunk ??= TRUNK(); const pics = [skin(id, wear, { open: 1 }), skin(id, wear, { open: 0 }), skin(id, wear, { eye: 'joy' })]; G3.bead ??= new T.SphereGeometry(1, 9, 7); G3.ear ??= (() => { const g = new T.ConeGeometry(1, 1, 12); g.translate(0, 0.5, 0); return g; })();
  const C = coatOf(id), L = !!C.long, P = part, white = C.solid ? C.base : '#fffdf8', root = new T.Group(), G = new T.Group(), H = new T.Group(), maps = pics.map((c) => tex(c)), mat = toon({ map: maps[0] });
  // 胴
  const bw = up ? (L ? 0.235 : 0.2) : L ? 0.255 : 0.195, bh = up ? 0.26 : L ? 0.235 : 0.19, bl = up ? (L ? 0.2 : 0.17) : L ? 0.37 : 0.35, by = up ? 0.43 : L ? 0.33 : 0.34, trunk = up ? P(G3.body, keepTex('s' + id, () => coatPic(id)), 0, by, 0, bw, bh, bl) : P(G3.trunk, keepTex('f' + id, () => flank(id)), 0, by, -0.14, bw, bh, bl), keep = [trunk]; G.add(trunk);
  if (up && CLOTH[wear.body]) { const cape = wear.body === 'cape', c = P(G3.body, cloth3(wear.body), 0, by + (cape ? 0.0 : 0.035), cape ? -0.05 : 0, bw * (cape ? 1.22 : 1.1), bh * (cape ? 1.02 : 0.88), bl * (cape ? 1.05 : 1.13)); keep.push(c); G.add(c); } else if (CLOTH[wear.body]) { const cape = wear.body === 'cape', c = P(G3.trunk, cloth3(wear.body), 0, by + (cape ? 0.06 : 0.005), cape ? -0.17 : -0.1, bw * 1.13, bh * 1.1, bl * (cape ? 1.02 : 0.8)); if (cape) c.rotation.x = 0.12; keep.push(c); G.add(c); }
  const chestZ = up ? bl - 0.11 : 0.17, ny = up ? 0.27 : 0, furs = []; if (L) furs.push([G, up ? standFur(coatPic(id), bw, bh, bl, by, !!CLOTH[wear.body]) : bodyFur(flank(id), bw, bh, bl, by, !!CLOTH[wear.body])]); if (wear.body === 'bowtie' || wear.body === 'sailor') { const q = wear.body === 'bowtie' ? '#62b4f3' : '#ff7a8c'; for (const k of [-1, 1]) G.add(P(G3.ball, q, k * 0.075, 0.33 + ny, chestZ + 0.13, 0.075, 0.055, 0.04)); }
  if (wear.body === 'scarf') { const c = P(G3.muffler ??= new T.TorusGeometry(1, 0.3, 10, 24), '#ff9d7e', 0, 0.44 + ny * 0.75, up ? 0.01 : 0.07, 0.21, 0.19, 0.21); c.rotation.x = Math.PI / 2 + (up ? 0 : 0.25); G.add(c, P(G3.ball, '#ff9d7e', 0.13, 0.31 + ny * 0.7, chestZ + 0.1, 0.055, 0.13, 0.035)); }
  if (wear.body === 'cape') G.add(P(G3.ball, '#ffd65c', 0, 0.38 + ny * 0.8, chestZ + 0.13, 0.05));
  // 足。対角の2本ずつを組にして歩かせる
  const legs = Array.from({ length: four ? 4 : 2 }, () => new T.Group()), arms = [], lr = L ? 0.078 : 0.062; if (up) {
    const sl = ['sweater', 'sailor', 'hanten'].includes(wear.body) ? { sweater: '#7cb9ea', sailor: '#fffdf8', hanten: '#d96a5e' }[wear.body] : C.patch;
    for (const k of [-1, 1]) { const e = legs[k < 0 ? 0 : 1]; e.position.set(k * 0.095, 0.25, 0); e.add(P(G3.tube, C.solid ? C.base : C.patch, 0, -0.11, 0, 0.066, 0.22, 0.066), P(G3.ball, white, 0, -0.2, 0.035, 0.075, 0.055, 0.105)); const a = new T.Group(); a.position.set(k * bw * 0.93, 0.585, 0.02); a.rotation.z = k * 0.22; a.add(P(G3.ball, sl, 0, -0.1, 0, 0.066, 0.14, 0.066), P(G3.ball, white, 0, -0.22, 0.005, 0.066, 0.066, 0.066)); arms.push(a); G.add(a); }
  } else for (const [x, z, n] of [[-1, 0.08, 0], [1, 0.08, 1], [-1, -0.36, four ? 2 : 1], [1, -0.36, four ? 3 : 0]]) legs[n].add(P(G3.tube, z > 0 || !C.solid ? white : C.patch, x * bw * 0.6, 0.14, z, lr, 0.24, lr), P(G3.ball, white, x * bw * 0.6, 0.05, z + 0.035, lr * 1.2, 0.055, lr * 1.5)); G.add(...legs);
  // 頭
  const hr = L ? 0.335 : 0.315, hy = L ? 0.285 : 0.285, top = P(G3.body, mat, 0, 0, 0, hr, hy, 0.29); H.add(top); H.position.set(0, up ? 0.91 : L ? 0.68 : 0.67, up ? 0.03 : 0.17); H.rotation.order = 'YXZ'; if (L) furs.push([H, headFur(pics[0], hr, hy)]); const earC = C.ear || C.patch, R = [];
  for (const k of [-1, 1]) { const e = new T.Group(); if (C.dog === 'flop') { e.add(P(G3.ball, C.ear || C.dark, k * 0.05, -0.12, 0, 0.085, 0.17, 0.1)); e.position.set(k * 0.29, 0.16, 0.02); e.rotation.z = k * 0.28; } else { const s = (C.big ? 1.2 : 1) * (C.dog ? 0.95 : L ? 1 : 1.08); e.add(P(G3.ear, earC, 0, 0, 0, 0.115 * s, 0.24 * s, 0.075 * s), P(G3.ear, '#ffb9c0', 0, 0.015, 0.036 * s, 0.068 * s, 0.15 * s, 0.05 * s)); e.position.set(k * 0.185, 0.18, 0.0); e.rotation.z = -k * 0.32; } H.add(e); R.push(e); }
  if (HAT[wear.head]) { const h = new T.Group(); h.position.set(0, 0.26, 0); h.scale.setScalar(0.82); HAT[wear.head](h, P); H.add(h); } G.add(H);
  // しっぽ
  const t = new T.Group(); t.position.set(0, up ? 0.29 : by + 0.06, up ? -bl * 0.85 : -0.14 - bl * 0.86);
  if (C.dog) { const s = L ? 0.12 : 0.085, c = P(G3.ring ??= new T.TorusGeometry(1, 0.5, 10, 20, 4.9), C.tail, 0, 0.13, 0.0, s); c.rotation.y = Math.PI / 2; t.add(c); }
  else {
    const mark = ['mocha', 'kiji', 'tora'].includes(id), spine = (u) => L ? [0, u * 0.48, -0.14 * Math.sin(u * 2.4) - 0.05 * u] : [0, u * 0.56, -0.13 * Math.sin(u * 3) - 0.08 * Math.max(0, u - 0.7)], wide = (u) => L ? 0.045 + 0.065 * Math.sin(Math.min(1, u * 1.05 + 0.06) * 2.7) : 0.047, hue = (u) => (u > 0.8 || (mark && Math.floor(u * 18) % 5 === 4) ? C.dark : C.tail);
    for (let i = 0; i < 18; i++) { const u = i / 17, w = wide(u); t.add(P(G3.bead, hue(u), ...spine(u), w, L ? w : 0.055, w)); }
    if (L) furs.push([t, plant(Array.from({ length: 900 }, (_, i) => { const u = (i + 0.5) / 900, a = i * 2.39996, r = ((i * 7919) % 97) / 97, q = ((i * 104729) % 89) / 89, w = wide(u), p = spine(u), X = Math.cos(a), Z = Math.sin(a), end = Math.max(0, u - 0.8) * 5; return [[p[0] + X * w * 0.9, p[1], p[2] + Z * w * 0.9], [X, 0.3, Z], [X * (0.52 - end * 0.3) + (r - 0.5) * 0.2, 1, Z * (0.52 - end * 0.3) - 0.1], (0.085 + 0.05 * Math.sin(u * 3)) * (0.7 + r * 0.6), 0.0125, rgb(C.gold && q > 0.7 && u < 0.8 ? C.gold : hue(Math.min(1, u + (r - 0.5) * 0.05)), 0.88 + q * 0.2)]; }))]);
  }
  G.add(t); const hat = H.children.find((o) => o.isGroup && !R.includes(o)); if (hat) fuse(hat);
  fuse(G, keep); fuse(H, [top]); fuse(t); legs.forEach((e) => fuse(e)); arms.forEach((e) => fuse(e)); R.forEach((e) => fuse(e)); furs.forEach(([g, m]) => g.add(m)); root.add(G); return { root, G, H, legs, arms, mat, maps, ears: R, tail: t };
};

// 3Dの画面の土台（輪郭線つきの仕上げ、飛びちる粒、指の位置）。街と部屋で使う
export class Stage {
  dust() { this.bits = []; const m = new T.CircleGeometry(0.06, 12); this.bm = { petal: new T.MeshBasicMaterial({ color: 0xffc6d4, side: T.DoubleSide }), fly: new T.MeshBasicMaterial({ color: 0xfff3a0 }), smoke: new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false }), drop: new T.MeshBasicMaterial({ color: 0xd4f4ff }) }; for (let i = 0; i < 90; i++) { const q = new T.Mesh(m, this.bm.petal); q.visible = false; this.scene.add(q); this.bits.push({ q, l: 0 }); } }
  spark(k, x, y, z, v, l, s = 1) { const b = this.bits.find((e) => e.l <= 0); if (!b) return; b.q.material = this.bm[k]; b.q.visible = true; b.q.position.set(x, y, z); b.v = v; b.l = b.L = l; b.k = k; b.s = s; }
  post() { const mat = (f, u) => new T.ShaderMaterial({ vertexShader: POST.v, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false }); this.blur = mat(POST.blur, { m: { value: null }, d: { value: new T.Vector2() } }); this.mix = mat(POST.mix, { a: { value: null }, b: { value: null }, z: { value: null }, px: { value: new T.Vector2() }, near: { value: 4 }, far: { value: 140 }, night: { value: 0 }, tilt: { value: 1 } }); this.fs = new T.Mesh(new T.PlaneGeometry(2, 2), this.mix); this.fs.frustumCulled = false; this.fscene = new T.Scene(); this.fscene.add(this.fs); this.fcam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); }
  ray(x, y) { const r = this.cv.getBoundingClientRect(); (this.rc ??= new T.Raycaster()).setFromCamera((this.v2 ??= new T.Vector2()).set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1), this.cam); return this.rc; }
  screen(x, y, z) { const v = (this.v3 ??= new T.Vector3()).set(x, y, z).project(this.cam); return [((v.x + 1) / 2) * this.w, ((1 - v.y) / 2) * this.h]; }
  fit() {
    const r = this.cv.getBoundingClientRect(); if (!r.width) return; const D = devicePixelRatio || 1, d = [1, Math.max(1, Math.min(1.5, D)), Math.min(2, Math.max(1.5, D))][this.q]; this.w = r.width; this.h = r.height; this.r.setPixelRatio(d); this.r.setSize(r.width, r.height, false); for (const k of ['A', 'B', 'C']) this[k]?.dispose();
    const W = Math.round(r.width * d), H = Math.round(r.height * d), o = { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter }; this.A = new T.WebGLRenderTarget(W, H, { ...o, depthTexture: new T.DepthTexture(W, H, T.UnsignedIntType) }); this.B = new T.WebGLRenderTarget(W >> 2, H >> 2, { ...o, depthBuffer: false }); this.C = new T.WebGLRenderTarget(W >> 2, H >> 2, { ...o, depthBuffer: false }); this.cam.aspect = r.width / r.height; this.cam.updateProjectionMatrix();
  }
  drift(dt, t) {
    for (const b of this.bits) if (b.l > 0) { b.l -= dt; const q = b.q, u = 1 - b.l / b.L; q.position.x += (b.v[0] + (b.k === 'petal' || b.k === 'fly' ? Math.sin(t * 2.4 + b.L * 9 + q.id) * 0.4 : 0)) * dt; q.position.y += b.v[1] * dt; q.position.z += b.v[2] * dt; if (b.k === 'drop') b.v[1] -= 6 * dt; q.quaternion.copy(this.cam.quaternion); if (b.k === 'petal') q.rotateZ(t * 2 + q.id); const s = b.s * (b.k === 'smoke' ? 1 + u * 1.7 : 1) * Math.min(1, b.l * 3); q.scale.setScalar(s); if (b.l <= 0 || (q.position.y < 0.03 && b.k !== 'smoke')) { b.l = 0; q.visible = false; } }
  }
  draw() {
    const r = this.r; r.info.reset(); r.setRenderTarget(this.A); r.render(this.scene, this.cam); this.fs.material = this.blur; const u = this.blur.uniforms, W = this.B.width, H = this.B.height; let src = this.A; for (const [x, y] of [[1, 0], [0, 1], [2, 0], [0, 2]]) { const to = src === this.B ? this.C : this.B; u.m.value = src.texture; u.d.value.set(x / W, y / H); r.setRenderTarget(to); r.render(this.fscene, this.fcam); src = to; } this.fs.material = this.mix; this.mix.uniforms.a.value = this.A.texture; this.mix.uniforms.b.value = src.texture; this.mix.uniforms.z.value = this.A.depthTexture; this.mix.uniforms.px.value.set(1 / this.A.width, 1 / this.A.height); this.mix.uniforms.tilt.value = this.sd; r.setRenderTarget(null); r.render(this.fscene, this.fcam);
  }
}
// 手に持つもの
const HOLD = {
  cup: (P) => [P(G3.tube, '#fffdf8', 0, 0.03, 0.03, 0.058, 0.1, 0.058), P(G3.tube, '#8d5a44', 0, 0.082, 0.03, 0.045, 0.01, 0.045)], flower: (P) => [P(G3.cone, '#fff6e6', 0, 0.02, 0.05, 0.09, -0.22, 0.09), ...[['#ff8fa3', -0.05], ['#ffe066', 0.05], ['#c9a0f0', 0]].map(([c, x], i) => P(G3.ball, c, x, 0.16 + (i === 2 ? 0.05 : 0), 0.05, 0.055))],
  bakery: (P) => [P(G3.tube, '#e9c79a', 0, -0.05, 0.05, 0.09, 0.2, 0.065), P(G3.ball, '#d9954a', -0.03, 0.09, 0.05, 0.04, 0.11, 0.04), P(G3.ball, '#e0a45c', 0.04, 0.07, 0.05, 0.04, 0.1, 0.04)], fish: (P) => [P(G3.ball, '#6fb0dc', 0, 0.02, 0.09, 0.06, 0.05, 0.15), P(G3.cone, '#4f8fc0', 0, 0.02, -0.07, 0.07, 0.1, 0.03)],
  book: (P) => [P(G3.tube, '#8e6bb8', 0, 0.0, 0.06, 0.1, 0.05, 0.12)], bag: (P) => [P(G3.tube, '#ff9fb0', 0, -0.1, 0.04, 0.09, 0.17, 0.06), P(G3.ball, '#fff', 0, -0.09, 0.095, 0.03)],
};
// すわる所。[横, 奥, 向き, 高さ]。敷地の中央が原点で、+奥 が正面
const SEATS = { cafe: [[-1.17, 0.46, 0.9, 0.37], [-0.24, 0.46, -0.9, 0.37], [0.24, 0.46, 0.9, 0.37], [1.17, 0.46, -0.9, 0.37]], bench: [[-0.2, 0.03, 0, 0.3], [0.21, 0.03, 0, 0.3]] };
// ---- まち ----
export class Town extends Stage {
  constructor(canvas, st, hooks) {
    super(); setup(); this.cv = canvas; this.st = st; this.on = hooks;
    const r = (this.r = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' })); r.info.autoReset = false; this.q = 2; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.shadowMap.autoUpdate = false; // 影は、町や時間が変わったときだけ描き直す
    this.scene = new T.Scene(); this.cam = new T.PerspectiveCamera(22, 1, 4, 140); this.at = new T.Vector3(0.6, 0, 1.6); this.dist = 38; this.turn = 0; this.yaw = Math.PI / 4; this.goal = null; this.time = 0; this.clock = null; this.night = 0;
    this.hemi = new T.HemisphereLight(0xffffff, 0xb8c89a, 1.6); this.sun = new T.DirectionalLight(0xffffff, 2.6); const s = this.sun; s.castShadow = true; s.shadow.mapSize.set(2048, 2048); Object.assign(s.shadow.camera, { left: -21, right: 21, top: 21, bottom: -21, near: 1, far: 90 }); s.shadow.bias = -0.0008; s.shadow.normalBias = 0.03; this.scene.add(this.hemi, s, s.target);
    this.sea = new T.Mesh(new T.PlaneGeometry(120, 120), waterMat(1)); this.sea.rotation.x = -Math.PI / 2; this.sea.position.y = -0.55; this.scene.add(this.sea);
    const k = new Kit(); k.box('brick', 0, -0.9, 0, N, 0.86, N, '#d8b48a'); for (const e of [-1, 1]) k.box('plain', 0, -0.62, (e * (N + 0.5)) / 2, N + 1, 0.3, 0.5, '#f4e0b4').box('plain', (e * (N + 0.5)) / 2, -0.62, 0, 0.5, 0.3, N, '#f4e0b4'); this.scene.add(k.build());
    this.gc = cv(N * TP, N * TP, () => {}); this.gt = tex(this.gc); this.ground = new T.Mesh(new T.PlaneGeometry(N, N), toon({ map: this.gt })); this.ground.rotation.x = -Math.PI / 2; this.ground.receiveShadow = true; this.scene.add(this.ground);
    this.pond = waterMat(0); this.things = new T.Group(); this.scene.add(this.things); this.tiles = new T.Group(); this.scene.add(this.tiles); this.folk = new Map(); this.crowd = new T.Group(); this.scene.add(this.crowd);
    this.lights = Array.from({ length: 5 }, () => { const l = new T.PointLight(0xffcf8f, 0, 6, 1.6); this.scene.add(l); return l; });
    this.dust(); this.post(); this.redo(); this.input();
  }
  // 画質。2=きれい 1=ふつう 0=かるい
  quality(q) { if (q === this.q) return; this.q = q; const m = this.sun.shadow; m.mapSize.set(q ? 2048 : 1024, q ? 2048 : 1024); m.map?.dispose(); m.map = null; this.r.shadowMap.needsUpdate = true; this.fit(); }
  // 動かない建物を、材質ごとに1つの形へまとめる。1つずつの形は、指の当たり判定と、動かす間だけ使う
  merge() {
    this.solid?.children.forEach((m) => m.geometry.dispose()); this.solid ??= (() => { const g = new T.Group(); this.scene.add(g); return g; })(); this.solid.clear(); this.things.updateMatrixWorld(true); const by = new Map(), p = new T.Vector3(); this.own = [];
    this.things.traverse((o) => { if (!o.isMesh) return; for (let q = o; q !== this.things; q = q.parent) if (/^(spin|car)/.test(q.name)) return; this.own.push(o); if (!by.has(o.material)) by.set(o.material, []); by.get(o.material).push(o); });
    for (const [mat, list] of by) { let n = 0; const gs = list.map((o) => { const g = o.geometry.index ? (o.geometry.userData.flat ??= o.geometry.toNonIndexed()) : o.geometry; n += g.attributes.position.count; return g; }), v = new Float32Array(n * 3), nn = new Float32Array(n * 3), uv = new Float32Array(n * 2), c = gs[0].attributes.color ? new Float32Array(n * 3) : null; let i = 0;
      gs.forEach((g, k) => { const m = list[k].matrixWorld, a = g.attributes; for (let j = 0; j < a.position.count; j++) { p.fromBufferAttribute(a.position, j).applyMatrix4(m).toArray(v, (i + j) * 3); p.fromBufferAttribute(a.normal, j).transformDirection(m).toArray(nn, (i + j) * 3); } uv.set(a.uv.array, i * 2); c?.set(a.color.array, i * 3); i += a.position.count; });
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nn, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); if (c) g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); const o = new T.Mesh(g, mat); o.castShadow = o.receiveShadow = !!c; this.solid.add(o); }
    this.apart = null; this.split(false);
  }
  split(on) { if (this.apart === on) return; this.apart = on; this.own.forEach((o) => (o.visible = on)); this.solid.visible = !on; this.r.shadowMap.needsUpdate = true; }
  key(x, y) { return `${x},${y}`; }
  // 使えるマスか。skip は動かしている建物
  free(x, y, w, l, skip) { if (x < 0 || y < 0 || x + w > N || y + l > N) return false; for (let j = y; j < y + l; j++) for (let i = x; i < x + w; i++) { const t = this.st.map[this.key(i, j)]; if (t === 'pond' || t === 'fence') return false; const b = this.occ.get(this.key(i, j)); if (b && b !== skip) return false; } return true; }
  redo() {
    this.occ = new Map(); for (const b of this.st.b) { const [w, l] = sizeOf(b.k, b.r); for (let j = 0; j < l; j++) for (let i = 0; i < w; i++) this.occ.set(this.key(b.x + i, b.y + j), b); }
    this.r.shadowMap.needsUpdate = true; this.floor(); this.things.clear(); this.lamps = []; this.live = [];
    for (const b of this.st.b) { const G = make(b.k); this.place(G, b.k, b.x, b.y, b.r); G.userData.b = b; this.things.add(G); const d = BUILD[b.k], p = G.position; if (d.lamp) this.lamps.push([p.x, 1.5, p.z + 0.35]); else if (d.h) { const a = G.rotation.y, f = d.size[1] / 2 + 0.7; this.lamps.push([p.x + Math.sin(a) * f, 0.9, p.z + Math.cos(a) * f]); }; if (d.wheel || d.fountain || d.chimney || d.stack || b.k === 'sakura') this.live.push([G, d, b.k]); }
    this.merge(); this.settle();
  }
  place(G, k, x, y, r = 0) { const [w, l] = sizeOf(k, r); G.position.set(x + w / 2 - N / 2, 0, y + l / 2 - N / 2); G.rotation.y = (r * Math.PI) / 2; }
  floor() {
    const g = this.gc.getContext('2d'); sd = 77; const m = this.st.map; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) grass(g, x * TP, y * TP); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const k = m[this.key(x, y)]; if (k && k !== 'pond' && k !== 'fence') tile(g, k, x * TP, y * TP, (i, j) => { const q = m[this.key(x + i, y + j)]; return q && q !== 'pond' && q !== 'fence'; }); } this.gt.needsUpdate = true;
    this.r.shadowMap.needsUpdate = true; this.tiles.clear(); const q = new Kit(), water = []; let any = 0;
    for (const id in m) { const [x, y] = id.split(',').map(Number), X = x + 0.5 - N / 2, Z = y + 0.5 - N / 2, is = (i, j) => m[this.key(x + i, y + j)] === m[id]; if (m[id] === 'pond') { water.push([X, Z]); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!is(i, j)) for (let n = -1; n < 2; n++) { any = 1; q.box('brick', X + i * 0.45 + (j ? n * 0.33 : 0), 0, Z + j * 0.45 + (i ? n * 0.33 : 0), j ? 0.3 : 0.17, 0.09 + ((n + 2) % 2) * 0.03, i ? 0.3 : 0.17, ['#d8d0c4', '#c8beb0', '#e6ded2'][n + 1]); } } else if (m[id] === 'fence') { any = 1; q.box('wood', X, 0, Z, 0.14, 0.5, 0.14, '#fff6e6'); for (const [i, j] of [[1, 0], [0, 1]]) if (is(i, j)) for (const h of [0.18, 0.34]) q.box('wood', X + i * 0.5, h, Z + j * 0.5, i ? 1 : 0.06, 0.07, j ? 1 : 0.06, '#fff6e6'); } }
    if (any) this.tiles.add(q.build()); for (const [x, z] of water) { const p = new T.Mesh(this.pg ??= new T.PlaneGeometry(1, 1), this.pond); p.rotation.x = -Math.PI / 2; p.position.set(x, 0.03, z); this.tiles.add(p); }
  }
  // ---- 住民 ----
  people(ids, wear) {
    const drop = (f, all) => { if (all && f.pin) { this.scene.remove(f.pin); f.pin.material.map.dispose(); f.pin.material.dispose(); } this.crowd.remove(f.m.root, f.s); f.m.root.traverse((o) => { if (o.isMesh && (o.material === paintMat || o.material === hairMat)) o.geometry.dispose(); }); f.m.maps.forEach((t) => t.dispose()); };
    for (const [k, f] of this.folk) if (!ids.includes(k)) { drop(f, 1); this.folk.delete(k); }
    ids.forEach((id, i) => {
      let f = this.folk.get(id); const sig = JSON.stringify(wear[id] || {}); if (f && f.sig === sig) return; const m = pet3(id, wear[id] || {}, false, true);
      if (f) drop(f); else { const [x, y] = this.spot(i); f = { id, x, y, path: [], act: null, wait: rnd() * 3, t: i * 1.7, a: this.yaw, joy: 0 }; this.folk.set(id, f); }
  f.sig = sig; f.m = m; f.item = null; f.has = null; if (!f.pin) { f.pin = this.badge(id, wear[id]); this.scene.add(f.pin); } f.s ??= new T.Mesh((this.sg ??= new T.CircleGeometry(0.42, 20)), (this.sm ??= new T.MeshBasicMaterial({ color: 0x2f4a38, transparent: true, opacity: 0.26, depthWrite: false }))); f.s.rotation.x = -Math.PI / 2; m.root.userData.f = f; this.crowd.add(m.root, f.s);
    });
  }
  walk(x, y) { return x >= 0 && y >= 0 && x < N && y < N && !['pond', 'fence'].includes(this.st.map[this.key(x, y)]) && (!this.occ.get(this.key(x, y)) || this.occ.get(this.key(x, y)).k === 'run'); }
  spot(i) { const road = Object.keys(this.st.map).filter((k) => !['pond', 'fence'].includes(this.st.map[k])).map((k) => k.split(',').map(Number)).filter(([x, y]) => this.walk(x, y)); if (road.length) return road[(i * 5 + 2) % road.length]; for (let n = 0; n < 200; n++) { const p = [Math.floor(rnd() * N), Math.floor(rnd() * N)]; if (this.walk(...p)) return p; } return [9, 12]; }
  // 建物のかげに入った子の目じるし
  badge(id, wear) { const m = new T.Mesh((this.bg ??= new T.PlaneGeometry(1, 1)), new T.MeshBasicMaterial({ transparent: true, depthTest: false, depthWrite: false, map: tex(cv(128, 128, (g) => { g.fillStyle = '#fffaf1'; g.strokeStyle = '#5f463b'; g.lineWidth = 7; g.beginPath(); g.arc(64, 56, 48, 2.0, 1.14); g.lineTo(64, 122); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.arc(64, 56, 44, 0, 7); g.clip(); g.drawImage(portrait(id, 'idle', wear || {}, 260, 250), 0, 0, 260, 250, 8, 8, 112, 108); })) })); m.renderOrder = 9; m.visible = false; return m; }
  // カメラから見えるマスか（手前の建物の高さと、見下ろす角度で決まる）
  seen(x, y) { const u = Math.sin(this.yaw), v = Math.cos(this.yaw); for (let s = 0.7; s < 5.6; s += 0.45) { const b = this.occ.get(this.key(Math.round(x + u * s), Math.round(y + v * s))); if (!b) continue; const d = BUILD[b.k], h = d.open ? 0.5 : d.wheel ? 3.6 : d.h ? d.h + 0.55 : d.tree ? 1.45 : 0.5; if (h > s * 0.745 + 0.5) return false; } return true; }
  // 敷地の中の場所を、町のマスに直す
  inside(b, lx, lz) { const [w, l] = sizeOf(b.k, b.r), a = ((b.r || 0) * Math.PI) / 2; return [b.x + w / 2 + lx * Math.cos(a) + lz * Math.sin(a) - 0.5, b.y + l / 2 - lx * Math.sin(a) + lz * Math.cos(a) - 0.5]; }
  door(b) { const [w, l] = BUILD[b.k].size, p = this.inside(b, w % 2 ? 0 : -0.5, l / 2 + 0.5).map(Math.round); return this.walk(...p) ? p : null; }
  // 道を選んで歩く。道は楽、草はすこし遠い、かげは避ける
  route(x, y, X, Y) {
    const s = this.key(x, y), goal = this.key(X, Y), D = new Map([[s, 0]]), from = new Map(), Q = [[0, x, y]], done = new Set(); while (Q.length) { let m = 0; for (let i = 1; i < Q.length; i++) if (Q[i][0] < Q[m][0]) m = i; const [d, a, b] = Q[m]; Q[m] = Q[Q.length - 1]; Q.pop(); const k = this.key(a, b); if (done.has(k)) continue; done.add(k); if (k === goal) break;
      for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = a + i, q = b + j, n = this.key(p, q); if (done.has(n) || !this.walk(p, q)) continue; const e = d + (this.st.map[n] ? 1 : 2.2) + (this.seen(p, q) ? 0 : 3); if (e < (D.get(n) ?? 1e9)) { D.set(n, e); from.set(n, [a, b]); Q.push([e, p, q]); } } }
    if (!done.has(goal)) return null; const out = []; for (let p = [X, Y]; p; p = from.get(this.key(...p))) out.unshift(p); return out.slice(1);
  }
  // 次にすること：カフェでくつろぐ、買い物、ベンチで休む、さんぽ
  plan(f, want) {
    const x = Math.round(f.x), y = Math.round(f.y); if (!this.walk(x, y)) { [f.x, f.y] = this.spot(Math.floor(Math.random() * 40)); return; }
    const o = []; for (const b of this.st.b) { const d = BUILD[b.k], S = SEATS[b.k]; if (S) S.forEach((s, i) => { if (![...this.folk.values()].some((q) => q.act?.b === b && q.act.i === i)) o.push([(b.k === 'cafe' ? 1.5 : 0.5) * Math.random() * (f.last === b.k ? 0.35 : 1), { k: b.k, b, i, s }]); }); else if (d.sale || b.k === 'fountain') o.push([1.1 * Math.random(), { k: d.sale ? 'shop' : 'look', b }]); }
    for (let i = 0; i < 3; i++) o.push([0.75 * Math.random(), { k: 'stroll', at: this.spot(Math.floor(Math.random() * 200)) }]);
    for (const [, act] of o.filter((q) => !want || q[1].k === want).sort((a, b) => b[0] - a[0]).slice(0, 5)) { const to = act.b ? this.door(act.b) : act.at; if (!to) continue; const p = this.route(x, y, ...to); if (!p) continue; f.act = act; f.last = act.b?.k; act.to = to; f.path = p; f.has = act.k === 'stroll' ? f.has : null; if (act.s) f.path.push(...(act.k === 'cafe' ? [this.inside(act.b, 0, 1.1)] : []), this.inside(act.b, act.s[0], act.s[1])); return; }
    f.wait = 2;
  }
  arrive(f) {
    const { act } = f; if (!act) return; const turn = ((act.b?.r || 0) * Math.PI) / 2;
    if (act.out) { f.act = null; f.wait = 0.4 + Math.random(); return; }
    if (act.s) { if (!act.sat) { act.sat = 1; f.sit = act.s[3]; f.face = turn + act.s[2]; f.wait = act.k === 'cafe' ? 14 + Math.random() * 16 : 7 + Math.random() * 9; if (act.k === 'cafe') f.has = 'cup'; return; } f.sit = 0; f.face = null; if (act.k === 'cafe') f.has = null; act.out = 1; f.path = [...(act.k === 'cafe' ? [this.inside(act.b, 0, 1.1)] : []), act.to]; return; }
    if ((act.k === 'shop' || act.k === 'look') && !act.sat) { act.sat = 1; f.face = turn + Math.PI; f.wait = 2.5 + Math.random() * 2.5; return; }
    if (act.k === 'shop') { f.has = HOLD[act.b.k] ? act.b.k : 'bag'; f.show = 1; } f.face = null; f.act = null; f.wait = act.k === 'stroll' ? 0.6 + Math.random() * 2 : 1;
  }
  settle() { for (const f of this.folk.values()) { if (f.act || f.sit) { const p = f.act?.to; if (f.sit || !this.walk(Math.round(f.x), Math.round(f.y))) [f.x, f.y] = p && this.walk(...p) ? p : this.spot(Math.floor(Math.random() * 40)); f.act = null; f.path = []; f.sit = 0; f.face = null; f.has = null; f.wait = Math.random(); } } }
  guests(b) { return [...this.folk.values()].filter((f) => f.sit && f.act?.b === b).map((f) => f.id); }
  peek(b) { const [x, y] = this.inside(b, 0, 0.2), k = 1.3; this.goal = new T.Vector3(x + 0.5 - N / 2 - Math.sin(this.yaw) * k, 0, y + 0.5 - N / 2 - Math.cos(this.yaw) * k); this.dist = 19; }
  // ---- 指 ----
  onGhost(x, y) { return this.ghost && this.ray(x, y).intersectObject(this.ghost.G, true).length > 0; }
  tileAt(x, y) { const p = this.ray(x, y).ray.intersectPlane((this.pl ??= new T.Plane(new T.Vector3(0, 1, 0), 0)), new T.Vector3()); return p && [Math.floor(p.x + N / 2), Math.floor(p.z + N / 2), p]; }
  input() {
    const c = this.cv, P = new Map(); let gap = 0, moved = 0, from = null;
    c.addEventListener('pointerdown', (e) => { P.set(e.pointerId, [e.clientX, e.clientY]); try { c.setPointerCapture(e.pointerId); } catch { /* 済み */ } moved = P.size > 1 ? 99 : 0; from = [e.clientX, e.clientY]; if (P.size === 1 && this.brush) this.dab(e); if (P.size === 1 && this.ghost) { const t = this.tileAt(e.clientX, e.clientY), g = this.ghost, [w, l] = sizeOf(g.k, g.r); g.drag = t && (this.onGhost(e.clientX, e.clientY) || (t[0] >= g.x && t[1] >= g.y && t[0] < g.x + w && t[1] < g.y + l)) ? [t[0] - g.x, t[1] - g.y] : null; } });
    c.addEventListener('pointermove', (e) => {
      const o = P.get(e.pointerId); if (!o) return; const n = [e.clientX, e.clientY], dx = n[0] - o[0], dy = n[1] - o[1]; P.set(e.pointerId, n);
      if (P.size > 1) { const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) this.zoom(gap / d); gap = d; return; }
      if (from) moved = Math.max(moved, Math.hypot(n[0] - from[0], n[1] - from[1])); if (moved < 7) return;
      if (this.brush) return this.dab(e); if (this.ghost?.drag) { const t = this.tileAt(...n); if (t) this.aim(t[0] - this.ghost.drag[0], t[1] - this.ghost.drag[1]); return; }
      const k = (this.dist * 0.39) / this.h; const c1 = Math.cos(this.yaw), s1 = Math.sin(this.yaw), u = -dx * k, v = -dy * k * 1.65; this.at.x += u * c1 + v * s1; this.at.z += -u * s1 + v * c1; this.goal = null; this.bound();
    });
    const up = (e) => { const had = P.delete(e.pointerId); gap = 0; if (!had || P.size || moved >= 7 || e.type === 'pointercancel') return; if (!this.brush) this.tap(e.clientX, e.clientY); }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    c.addEventListener('wheel', (e) => { e.preventDefault(); this.zoom(e.deltaY > 0 ? 1.08 : 0.93); }, { passive: false });
  }
  zoom(k) { this.dist = Math.max(13, Math.min(84, this.dist * k)); }
  bound() { this.at.x = Math.max(-N / 2 + 1, Math.min(N / 2 - 1, this.at.x)); this.at.z = Math.max(-N / 2 + 1, Math.min(N / 2 + 1, this.at.z)); }
  dab(e) { const t = this.tileAt(e.clientX, e.clientY); if (t) this.on.paint(this.brush, t[0], t[1]); }
  tap(x, y) {
    if (this.ghost) { if (this.onGhost(x, y)) return; const t = this.tileAt(x, y); if (t) { const [w, l] = sizeOf(this.ghost.k, this.ghost.r); this.aim(t[0] - Math.floor(w / 2), t[1] - Math.floor(l / 2)); } return; }
    // 1.浮いているコイン 2.いちばん手前にあるもの（裏にかくれた猫は選ばない） 3.猫のすぐ近く 4.その場所の建物
    const go = (b) => { const G = this.things.children.find((o) => o.userData.b === b); if (G) G.userData.pop = 0.4; this.on.build(b); }, coin = this.on.coin?.(x, y); if (coin) return go(coin);
    const rc = this.ray(x, y), who = rc.intersectObjects(this.crowd.children.filter((q) => q.userData.f), true)[0], hit = rc.intersectObjects(this.things.children, true)[0], meet = (f) => { f.joy = 1.8; if (!f.sit) f.hold = 2.4; this.on.folk(f.id); };
    if (who && (!hit || who.distance < hit.distance + 0.3)) { let q = who.object; while (!q.userData.f) q = q.parent; return meet(q.userData.f); }
    if (hit) { let o = hit.object; while (o && !o.userData.b) o = o.parent; if (o) return go(o.userData.b); }
    const r = this.cv.getBoundingClientRect(), v = new T.Vector3(), near = [...this.folk.values()].map((f) => { v.copy(f.m.root.position); v.y += 0.5; v.project(this.cam); return [Math.hypot(r.left + ((v.x + 1) / 2) * r.width - x, r.top + ((1 - v.y) / 2) * r.height - y), f]; }).sort((a, b) => a[0] - b[0])[0]; if (near && near[0] < 24) return meet(near[1]);
    const tile = this.tileAt(x, y), b = tile && this.occ.get(this.key(tile[0], tile[1])); if (b) return go(b); this.on.none();
  }
  begin(k, b) { this.stop(); const rot = b?.r || 0, [w, l] = sizeOf(k, rot), G = make(k); G.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.8; o.castShadow = false; } }); this.pad = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ transparent: true, opacity: 0.5, depthWrite: false })); this.pad.rotation.x = -Math.PI / 2; this.scene.add(G, this.pad); this.ghost = { k, G, b, r: rot, x: 0, y: 0 }; if (b) this.things.children.forEach((o) => { if (o.userData.b === b) o.visible = false; });
    let X = b ? b.x : Math.round(this.at.x + N / 2 - w / 2), Y = b ? b.y : Math.round(this.at.z + N / 2 - l / 2), best = [X, Y], d = 1e9; if (!b) for (let j = 0; j <= N - l; j++) for (let i = 0; i <= N - w; i++) { let e = Math.hypot(i - X, j - Y); if (e >= d || !this.free(i, j, w, l) || !this.airy(k, i, j, w, l)) continue; for (let v = j; v < j + l; v++) for (let u = i; u < i + w; u++) if (this.st.map[this.key(u, v)]) e += 4; if (e < d) [best, d] = [[i, j], e]; } this.aim(...best); }
  // 高い建物どうしは1マスあける（猫の通り道）
  airy(k, x, y, w, l, skip) { const tall = (q) => BUILD[q].h || BUILD[q].wheel; if (!tall(k)) return true; for (let j = y - 1; j <= y + l; j++) for (let i = x - 1; i <= x + w; i++) { const b = this.occ.get(this.key(i, j)); if (b && b !== skip && tall(b.k)) return false; } return true; }
  spinGhost() { const g = this.ghost; if (!g) return; g.r = (g.r + 1) % 4; this.aim(g.x, g.y); }
  aim(x, y) { const g = this.ghost, [w, l] = sizeOf(g.k, g.r); this.pad.scale.set(w, l, 1); g.x = Math.max(0, Math.min(N - w, x)); g.y = Math.max(0, Math.min(N - l, y)); g.ok = this.free(g.x, g.y, w, l, g.b); g.gap = g.ok && !this.airy(g.k, g.x, g.y, w, l, g.b); if (g.gap) g.ok = false; this.place(g.G, g.k, g.x, g.y, g.r); this.pad.position.set(g.G.position.x, 0.05, g.G.position.z); this.pad.material.color.set(g.ok ? 0x8fe39a : 0xff7a7a); this.on.aim?.(g.ok); }
  stop() { if (this.ghost) { this.scene.remove(this.ghost.G, this.pad); this.things.children.forEach((o) => (o.visible = true)); this.ghost = null; } this.brush = null; }
  // 頭の上など、街の中の場所を画面の位置に直す
  head(id) { const f = this.folk.get(id); return f && this.screen(f.x + 0.5 - N / 2, 1.5, f.y + 0.5 - N / 2); }
  hour() { const d = new Date(); return this.clock ?? d.getHours() + d.getMinutes() / 60; }
  sky() {
    const h = this.hour(), K = [[0, '#34467c', '#8f9fe0', 1.75, '#a9b8ff', 1.0], [5, '#5a669c', '#a8a4dc', 1.6, '#cdb8ff', 1.0], [6.5, '#ffc9a8', '#ffd9c4', 1.25, '#ffb27a', 1.7], [9, '#a8e0f2', '#fdfaff', 1.45, '#fff0da', 2.2], [15, '#a8e0f2', '#fdfaff', 1.45, '#ffeccf', 2.2], [17.3, '#ffc39a', '#ffdcc8', 1.45, '#ffb684', 1.8], [18.6, '#7a68aa', '#b8a4e0', 1.55, '#d6a0dc', 1.1], [20, '#34467c', '#8f9fe0', 1.75, '#a9b8ff', 1.0], [24, '#34467c', '#8f9fe0', 1.75, '#a9b8ff', 1.0]]; let i = 0; while (i < K.length - 2 && h >= K[i + 1][0]) i++; const a = K[i], b = K[i + 1], t = (h - a[0]) / (b[0] - a[0]), C = (n) => new T.Color(a[n]).lerp(new T.Color(b[n]), t), L = (n) => a[n] + (b[n] - a[n]) * t;
    this.r.shadowMap.needsUpdate = true; this.scene.background = C(1); this.scene.fog = new T.Fog(C(1), 60, 110); this.hemi.color = C(2); this.hemi.intensity = L(3); this.sun.color = C(4); this.sun.intensity = L(5); const s = Math.max(0.12, Math.min(0.88, (h - 5) / 14)) * Math.PI; { const a = this.yaw + 0.55 - Math.cos(s) * 0.5; this.sun.position.set(Math.sin(a) * 23, 17 + Math.sin(s) * 14, Math.cos(a) * 23); } const n = Math.max(0, Math.min(1, h > 12 ? (h - 17) / 1.6 : (6.6 - h) / 1.4)); this.night = n; glowMat.emissiveIntensity = n * 1.7; glassMat.emissiveIntensity = n * 1.5; const q = C(2).multiplyScalar(0.55 + 0.45 * (1 - n)); this.sea.material.uniforms.tint.value.copy(q); this.pond.uniforms.tint.value.copy(q); this.mix.uniforms.night.value = n;
  }
  frame(dt) {
    if (!this.A) { this.fit(); if (!this.A) return; } const t = (this.time += dt); if ((this.st1 = (this.st1 || 0) - dt) <= 0) { this.sky(); this.st1 = 5; }
    this.sea.material.uniforms.t.value = this.pond.uniforms.t.value = t;
    if (this.goal) { this.at.lerp(this.goal, 1 - Math.exp(-dt * 5)); if (this.at.distanceTo(this.goal) < 0.03) this.goal = null; }
    this.sd = (this.sd ?? this.dist * 1.5) + (this.dist - (this.sd ?? this.dist * 1.5)) * (1 - Math.exp(-dt * 6)); const e = this.sd, A = 0.64, yw = Math.PI / 4 + this.turn * (Math.PI / 2); this.yaw += (yw - this.yaw) * (1 - Math.exp(-dt * 6)); if (Math.abs(yw - this.yaw) > 0.001) this.st1 = Math.min(this.st1, 0.05); this.cam.position.set(this.at.x + Math.sin(this.yaw) * Math.cos(A) * e, Math.sin(A) * e, this.at.z + Math.cos(this.yaw) * Math.cos(A) * e); this.cam.lookAt(this.at.x, 0.4, this.at.z);
    for (const G of this.things.children) if (G.userData.pop > 0) { G.userData.pop -= dt; const k = Math.max(0, G.userData.pop) / 0.4, s = Math.sin((1 - k) * 12) * k * 0.13; G.scale.set(1 - s * 0.5, 1 + s, 1 - s * 0.5); }
    this.split(!!this.ghost || this.things.children.some((G) => G.userData.pop > 0));
    for (const [G, d, k] of this.live) { const p = G.position; if (d.wheel) spin(G, t * 0.16); if (d.fountain && Math.random() < dt * 34) { const a = Math.random() * 6.28; this.spark('drop', p.x, 1.0, p.z, [Math.cos(a) * 0.55, 2.1, Math.sin(a) * 0.55], 0.75); } if ((d.chimney || d.stack) && Math.random() < dt * 1.6) { const a = G.rotation.y, ox = d.stack ? 1.05 : 0.49, oz = -0.36; this.spark('smoke', p.x + ox * Math.cos(a) + oz * Math.sin(a), d.stack ? 3.1 : 2.4, p.z - ox * Math.sin(a) + oz * Math.cos(a), [0.12, 0.42, 0], 2.6, 1.2); } if (k === 'sakura' && Math.random() < dt * 0.9) this.spark('petal', p.x + Math.random() - 0.5, 1.4, p.z + Math.random() - 0.5, [0.35, -0.3, 0.1], 3.4, 0.9); }
    if (this.night > 0.5 && Math.random() < dt * 3) this.spark('fly', (Math.random() - 0.5) * N, 0.4 + Math.random(), (Math.random() - 0.5) * N, [0.2, 0.1, 0], 3, 0.8);
    this.drift(dt, t);
    const near = this.lamps.slice().sort((a, b) => Math.hypot(a[0] - this.at.x, a[2] - this.at.z) - Math.hypot(b[0] - this.at.x, b[2] - this.at.z)); this.lights.forEach((l, i) => { const p = near[i]; l.intensity = p ? this.night * 2.6 : 0; if (p) l.position.set(...p); });
    for (const f of this.folk.values()) {
      f.t += dt; f.joy -= dt; f.hold = (f.hold || 0) - dt; let go = false;
      if (f.path.length && f.hold <= 0) { const [X, Y] = f.path[0], dx = X - f.x, dy = Y - f.y, l = Math.hypot(dx, dy), v = dt * 1.15; if (l <= v) { f.x = X; f.y = Y; f.path.shift(); if (!f.path.length) this.arrive(f); } else { f.x += (dx / l) * v; f.y += (dy / l) * v; f.go = Math.atan2(dx, dy); } go = true; } else if (!f.path.length && (f.wait -= dt) <= 0) { if (f.act) this.arrive(f); else this.plan(f); }
      const { m } = f, joy = f.joy > 0, sit = f.sit || 0, ez = (k, v, s = 9) => (f[k] = (f[k] ?? v) + (v - (f[k] ?? v)) * (1 - Math.exp(-dt * s))), ph = f.t * 9.5, sw = go ? Math.sin(ph) : 0, hop = sit ? 0 : joy ? Math.abs(Math.sin(f.t * 9)) * 0.28 : go ? Math.abs(sw) * 0.035 : 0; f.side ??= Math.random() < 0.5 ? -1 : 1;
      const want = joy && !sit ? this.yaw : go ? f.go : (f.face ?? this.yaw + f.side * 0.55), da = Math.atan2(Math.sin(want - f.a), Math.cos(want - f.a)); f.a += da * (1 - Math.exp(-dt * 8));
      const q = m.maps[joy || (f.has === 'cup' && sit && f.t % 7 > 4.6) ? 2 : f.t % 3.4 < 0.13 ? 1 : 0]; if (m.mat.map !== q) m.mat.map = q; const X = f.x + 0.5 - N / 2, Z = f.y + 0.5 - N / 2, z = f.id === 'mocha' ? 1.06 : 0.92, b = Math.sin(f.t * 2.6) * 0.012, sy = ez('sy', sit ? sit - 0.17 * z : 0, 10); m.root.position.set(X, hop + sy, Z); m.root.rotation.y = f.a; m.root.scale.set(z * (1 - b), z * (1 + b), z * (1 - b)); m.G.rotation.set(go ? 0.06 : 0, 0, go ? Math.sin(ph) * 0.04 : 0);
      const look = Math.max(-0.9, Math.min(0.9, Math.atan2(Math.sin(this.yaw - f.a), Math.cos(this.yaw - f.a)))) * (go ? 0.4 : 0.75), sip = sit && f.has === 'cup' ? Math.max(0, Math.sin(f.t * 0.9)) ** 3 : 0, leg = ez('lg', sit ? 1 : 0, 9); m.H.rotation.set(-0.24 + (f.act?.k === 'shop' && f.act.sat ? 0.2 : 0) - sip * 0.12, ez('look', look, 6), joy ? Math.sin(f.t * 9) * 0.1 : 0);
      m.legs.forEach((e, n) => { e.rotation.x = (n ? -sw : sw) * 0.62 - leg * 1.4; }); m.arms.forEach((e, n) => { const r = n === 1, c = f.has && r; e.rotation.x = ez('ar' + n, joy ? -2.7 : c ? (f.has === 'cup' ? -1.05 - sip * 0.95 : -0.95) : sit ? -0.55 : 0, 10) + (c || joy ? 0 : (n ? sw : -sw) * 0.55); e.rotation.z = (n ? 1 : -1) * (joy ? 0.45 + Math.sin(f.t * 15) * 0.2 : c ? -0.25 : 0.24); });
      m.tail.rotation.set(sit ? -0.9 : -0.55, 0, Math.sin(f.t * (joy ? 14 : 2.6)) * 0.35); m.ears.forEach((e, n) => { e.rotation.x = f.t % 5 < 0.2 && n ? Math.sin(f.t * 40) * 0.12 : 0; });
      if (f.item !== f.has) { f.item = f.has; f.hg?.parent?.remove(f.hg); f.hg = null; if (f.has) { f.hg = new T.Group(); f.hg.position.set(0, -0.25, 0.02); f.hg.add(...HOLD[f.has](part)); m.arms[1].add(f.hg); } } if (f.hg) f.hg.rotation.x = -m.arms[1].rotation.x;
      f.s.position.set(X, 0.045, Z); f.s.visible = !sit; f.s.scale.setScalar(z * 0.8 * (1 - hop));
      if ((f.ck = (f.ck ?? Math.random()) - dt) <= 0) { f.ck = 0.25; f.hid = !sit && !this.seen(f.x, f.y); } const pv = ez('pv', f.hid && !this.ghost ? 1 : 0, 9); f.pin.visible = pv > 0.02; if (f.pin.visible) { f.pin.position.set(X, 2.0 + Math.sin(f.t * 2.4) * 0.05, Z); f.pin.quaternion.copy(this.cam.quaternion); f.pin.scale.setScalar(pv * Math.max(0.95, this.sd * 0.03)); }
    }
    if (this.fog0 !== this.sd && this.scene.fog) { this.fog0 = this.sd; this.scene.fog.near = this.sd + 18; this.scene.fog.far = this.sd + 60; }
    this.draw();
  }
}
const discard = (m) => { m.root.traverse((o) => { if (o.isMesh && (o.material === paintMat || o.material === hairMat)) o.geometry.dispose(); }); m.maps.forEach((q) => q.dispose()); };
export { Kit, toon, tex, cv, setup, pet3, part, fuse, discard };
