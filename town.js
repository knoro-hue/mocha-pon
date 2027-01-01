// まち：斜め上から見下ろす3Dの箱庭。アニメ塗り（3段の明るさ）と、奥行きから拾った茶色の線で描く
import * as T from './lib/three.js';
import { skin, flank, coatOf, striped, portrait } from './art.js';
import { N, HUB, layout } from './story.js';
import { SHOP, SPOT, INSIDE, room, kit, F, WH } from './inside.js';
import { SHOP2, SPOT2, INSIDE2, OUTDOOR, OUT, REGI, regi } from './inside2.js';
Object.assign(INSIDE, INSIDE2); Object.assign(SPOT, SPOT2);
export { N };
// 建物と飾り。size [横,奥] / scale 元の形を何倍にして置くか
export const BUILD = {
  ...SHOP, ...SHOP2, ...OUTDOOR,
  fountain: { name: 'ふんすい', size: [3, 3], fountain: 1, scale: [1.5, 1.35, 1.5] },
  park: { name: '公園', size: [6, 6], park: 1 },
  run: { name: 'ドッグラン', size: [6, 6], run: 1, scale: [2, 1.3, 2] },
  clock: { name: '時計台', size: [3, 3], clock: 1, tall: 5, trim: '#c96f5a', scale: [1.5, 1.5, 1.5] },
  stage: { name: 'ステージ', size: [6, 6], stage: 1 },
  wheel: { name: 'かんらん車', size: [6, 4], wheel: 1, tall: 7, scale: [1.9, 1.9, 1.9] },
  statue: { name: 'もちゃ像', size: [2, 2], statue: 1, tall: 2, scale: [1.9, 1.9, 1.9] },
  tree: { name: '木', size: [1, 1], tree: ['#6fb86a', '#8bd07f'] }, sakura: { name: 'さくら', size: [1, 1], tree: ['#f7a8c0', '#ffd0dd'] },
  bed: { name: '花だん', size: [1, 1], bed: 1 }, lamp: { name: '街灯', size: [1, 1], lamp: 1 }, bench: { name: 'ベンチ', size: [1, 1], bench: 1 },
};
for (const k of Object.keys(BUILD)) BUILD['site_' + k] = { name: BUILD[k].name, size: BUILD[k].size, site: k }; // 予定地
const STAFFED = (k) => !!SPOT[k]?.staff; // 店番のいる建物
export const plan = (town) => layout(town, (k) => BUILD[k].size);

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
const setup = () => { if (ramp) return; ramp = new T.DataTexture(new Uint8Array([120, 120, 205, 255]), 4, 1, T.RedFormat); ramp.minFilter = ramp.magFilter = T.NearestFilter; ramp.needsUpdate = true; for (const k in SKIN) MATS[k] = toon({ map: tex(cv(128, 128, SKIN[k]), 1), vertexColors: true }); MATS.wall = toon({ map: MATS.plain.map, vertexColors: true }); glowMat = toon({ vertexColors: true, emissive: 0xffd58a, emissiveIntensity: 0 }); glassMat = toon({ color: 0x9fd6ea, emissive: 0xffbf5e, emissiveIntensity: 0 }); };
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
  // 屋根の上の猫耳
  ears(x, y, z, gap, s, col) { for (const k of [-1, 1]) { const X = x + k * gap, a = [X - s, y, z + s * 0.35], b = [X + s, y, z + s * 0.35], c = [X + k * s * 0.35, y + s * 1.7, z]; this.tri('plain', a, b, c, col).tri('plain', b, [X, y, z - s], c, col).tri('plain', [X, y, z - s], a, c, col); this.tri('plain', [X - s * 0.5, y + s * 0.16, z + s * 0.35], [X + s * 0.5, y + s * 0.16, z + s * 0.35], [X + k * s * 0.25, y + s * 1.05, z + s * 0.2], '#ffc4cc'); } return this; }
  ball(m, x, y, z, r, col, sq = 1) { const g = new T.IcosahedronGeometry(r, r > 0.3 ? 2 : r > 0.1 ? 1 : 0), p = g.attributes.position, o = this.bag(m), C = new T.Color(col); for (let i = 0; i < p.count; i++) { o.v.push(x + p.getX(i), y + p.getY(i) * sq, z + p.getZ(i)); o.n.push(p.getX(i) / r, p.getY(i) / r, p.getZ(i) / r); o.u.push(p.getX(i) + p.getZ(i), p.getY(i)); o.c.push(C.r, C.g, C.b); } return this; }
  build() { const G = new T.Group(); for (const m in this.p) { const o = this.p[m], g = new T.BufferGeometry(); for (const [k, a, n] of [['position', o.v, 3], ['normal', o.n, 3], ['uv', o.u, 2], ['color', o.c, 3]]) g.setAttribute(k, new T.Float32BufferAttribute(a, n)); const q = new T.Mesh(g, m === 'glow' ? glowMat : m === 'glass' ? glassMat : MATS[m]); q.castShadow = m !== 'wall'; q.receiveShadow = true; G.add(q); } return G; }
}
const plane = (w, h, c, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), toon({ map: tex(c), transparent: true, alphaTest: 0.5 })); m.position.set(x, y, z); return m; };
const shape = {};
// ランクが上がるほど豪華になる飾り。2=花と星の旗 3=電球 4=赤いじゅうたんと植木 5=金のふち 6から=かんむりと風船
const RANK = (r) => ({ trim: r < 5 ? null : ['#e6b93c', '#e6b93c', '#c98fd0', '#5fb0c8', '#e88a6a', '#8fbf6a'][r === 5 ? 0 : 1 + ((r - 6) % 5)] });
const glory = (q, w, l, r, indoor) => {
  const X = w / 2, Z = l / 2, C = ['#ff8fa3', '#ffe066', '#fff', '#c9a0f0']; for (const e of [-1, 1]) for (let i = 0, n = Math.round((X - 1) * 2.4); i < n; i++) q.ball('leaf', e * (1.15 + i * 0.42), 0.34, Z - 0.02, 0.13, '#7cc47a').ball('plain', e * (1.15 + i * 0.42), 0.45, Z + 0.04, 0.075, C[(i + (e > 0 ? 1 : 0)) % 4]);
  if (r > 2) { for (const e of [-1, 1]) q.box('plain', e * 0.95, 0, Z + 0.12, 0.07, 1.25, 0.07, '#8d6e63').ball('glow', e * 0.95, 1.36, Z + 0.12, 0.15, '#fff0c0'); if (indoor) for (let i = 0; i < 16; i++) { const u = i / 15, dip = Math.abs(((u * 3) % 1) - 0.5) * 0.24; q.ball('glow', -X + 0.2 + u * (w - 0.4), WH - 0.24 + dip, -Z + 0.22, 0.055, ['#ffd9a0', '#ffc0cb', '#bfe8f7'][i % 3]).ball('glow', -X + 0.22, WH - 0.24 + dip, -Z + 0.2 + u * (l - 0.4), 0.055, ['#ffd9a0', '#ffc0cb', '#bfe8f7'][i % 3]); } }
  if (r > 3) { if (indoor) q.box('plain', 0, F, Z - 0.55, 0.9, 0.014, 0.9, '#d9505f').box('plain', 0, 0.112, Z + 0.2, 0.9, 0.014, 0.36, '#d9505f'); for (const e of [-1, 1]) q.box('brick', e * 1.35, 0, Z + 0.25, 0.34, 0.24, 0.34, '#fffaf0').ball('leaf', e * 1.35, 0.42, Z + 0.25, 0.2, '#6fbf76').ball('leaf', e * 1.35, 0.72, Z + 0.25, 0.14, '#83cc88'); }
  if (r > 4) for (const e of [-1, 1]) for (const f of [-1, 1]) q.ball('plain', e * (X - 0.1), f < 0 && indoor ? WH + 0.16 : 0.46, f * (Z - 0.1), 0.15, '#f0c84a').ears(e * (X - 0.1), f < 0 && indoor ? WH + 0.27 : 0.57, f * (Z - 0.1), 0.08, 0.06, '#f0c84a');
  if (r > 5) { for (const e of [-1, 1]) [[0, 2.5, '#ff8fa3'], [0.28, 2.75, '#8cc4ea'], [-0.2, 2.85, '#ffe066']].forEach(([a, y, c]) => q.box('plain', e * (X - 0.1) + a * 0.5, 0.4, 0.15 - Z, 0.015, y - 0.5, 0.015, '#fff').ball('plain', e * (X - 0.1) + a, y, 0.15 - Z, 0.19, c, 1.2)); }
};
const make = (k, rank = 1) => { // 見本を1つ作って使い回す。原点は敷地の中央
  const K = rank > 1 ? `${k}@${rank}` : k; if (shape[K]) return shape[K].clone(); const extra = [], rotor = (x, y, z, r, c) => { const g = new Kit(); for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.4, s = Math.sin(a), o = Math.cos(a), n = 0.075; for (const f of [1, -1]) g.quad('plain', [-o * n * f, s * n * f, f * 0.01], [o * n * f, -s * n * f, f * 0.01], [s * r + o * 0.03 * f, o * r - s * 0.03 * f, f * 0.01], [s * r - o * 0.03 * f, o * r + s * 0.03 * f, f * 0.01], c, 0.2, 1); } g.ball('plain', 0, 0, 0, 0.13, '#e0616e'); const m = g.build(); m.name = 'rotor'; m.position.set(x, y, z); extra.push(m); };
  const d = { ...BUILD[k] }; if (rank > 4) d.trim = RANK(rank).trim; const [w, l] = d.size, q = new Kit(), sign = [], stars = rank < 2 ? '' : rank < 6 ? '★'.repeat(rank) : `★${rank}`;
  const label = (text, x, y, z, W, H, bg, ink = '#5f463b') => sign.push(plane(W, H, cv(W * 160, H * 160, (g, a, b) => { g.fillStyle = bg; g.fillRect(0, 0, a, b); g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; let s = b * 0.68; do g.font = `900 ${s}px 'Zen Maru Gothic',sans-serif`; while (g.measureText(text).width > a * 0.9 && (s -= 2) > 8); g.fillText(text, a / 2, b * 0.54); }), x, y, z));
  if (INSIDE[k]) { room(q, d.size, d); INSIDE[k](q, kit(q)); regi(q, k); const z = -l / 2 + 0.06, y = WH + 0.1; q.box('wood', 0, y, z, 2.5, 0.74, 0.1, d.trim).ears(0, y + 0.74, z, 0.95, 0.2, d.trim); for (const e of [-1, 1]) q.box('wood', e * 0.9, F, z, 0.1, WH, 0.08, d.trim); label(d.name, 0, y + (stars ? 0.5 : 0.37), z + 0.07, 2.3, stars ? 0.42 : 0.56, '#fffaf0'); if (stars) label(stars, 0, y + 0.17, z + 0.07, 2.3, 0.31, '#fffaf0', '#d99a1e'); if (rank > 5) { for (const e of [-0.28, 0, 0.28]) q.box('plain', e, y + 0.9, z, 0.16, e ? 0.2 : 0.3, 0.1, '#f0c84a').ball('plain', e, y + (e ? 1.14 : 1.24), z, 0.055, '#ff6f8a'); q.box('plain', 0, y + 0.76, z, 0.78, 0.18, 0.12, '#f0c84a'); } }
  if (OUT[k]) OUT[k](q, kit(q), rotor);
  if (d.clock) { q.box('brick', 0, 0, 0, 1.5, 0.14, 1.5, '#c9b7a6').box('brick', 0, 0.1, 0, 1.15, 3.0, 1.15, '#f5e3cc').box('plain', 0, 0.1, 0.59, 0.56, 0.84, 0.06, '#fff6e6').box('wood', 0, 0.1, 0.61, 0.44, 0.74, 0.06, d.trim).box('glass', 0, 1.5, 0.58, 0.34, 0.5, 0.05, '#fff'); q.box('plain', 0, 3.1, 0, 1.4, 0.14, 1.4, '#fff6e6'); const y = 3.24, s = 0.72; for (const [a, b] of [[[-s, s], [s, s]], [[s, s], [s, -s]], [[s, -s], [-s, -s]], [[-s, -s], [-s, s]]]) q.quad('tile', [a[0], y, a[1]], [b[0], y, b[1]], [0, y + 1.1, 0], [0, y + 1.1, 0], d.trim, 1.4, 1.2); q.ears(0, y - 0.05, 0.66, 0.42, 0.2, d.trim); sign.push(plane(0.86, 0.86, cv(128, 128, (g) => { g.scale(4, 4); g.fillStyle = '#5f463b'; g.beginPath(); g.arc(16, 16, 16, 0, 7); g.fill(); g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(16, 16, 13, 0, 7); g.fill(); g.fillStyle = '#5f463b'; g.fillRect(15, 6, 2, 11); g.fillRect(15, 15, 8, 2); for (const [x, Y] of [[15, 4], [15, 26], [4, 15], [26, 15]]) g.fillRect(x, Y, 2, 2); }), 0, 2.5, 0.6)); }
  if (d.site) { q.box('plain', 0, 0, 0, w - 0.4, 0.05, l - 0.4, '#d9b88c'); for (const x of [-1, 0, 1]) for (const z of [-1, 0, 1]) if (x || z) q.box('wood', (x * (w - 0.5)) / 2, 0, (z * (l - 0.5)) / 2, 0.12, 0.62, 0.12, '#c98f55').box('plain', (x * (w - 0.5)) / 2, 0.62, (z * (l - 0.5)) / 2, 0.16, 0.08, 0.16, '#fff'); for (const e of [-1, 1]) { q.box('plain', 0, 0.46, (e * (l - 0.5)) / 2, w - 0.5, 0.05, 0.03, '#ff8597').box('plain', (e * (w - 0.5)) / 2, 0.46, 0, 0.03, 0.05, l - 0.5, '#ff8597'); } if (w > 2) { for (let i = 0; i < 3; i++) q.box('wood', -w * 0.24, 0.05 + i * 0.16, -l * 0.2, 1.3, 0.14, 0.5, ['#d9a06c', '#c98f55', '#e0b076'][i]); q.box('brick', w * 0.26, 0.05, -l * 0.18, 0.7, 0.42, 0.5, '#cf8a72'); } for (const e of [-1, 1]) q.box('wood', e * 0.7, 0, l * 0.18, 0.1, 1.5, 0.1, '#8d6e63'); q.box('wood', 0, 0.72, l * 0.18, 2.1, 0.98, 0.08, '#8d6e63'); label(d.name, 0, 1.4, l * 0.18 + 0.06, 1.94, 0.52, '#fff6d8'); label('よてい地', 0, 0.97, l * 0.18 + 0.06, 1.94, 0.32, '#ffb9c6'); }
  if (d.park) { // すべり台・ブランコ・砂場・ベンチ
    q.box('plain', 0, 0, 0, 5.9, 0.04, 5.9, '#b4e09a').box('plain', 1.1, 0.02, 1.0, 2.4, 0.05, 1.7, '#f4e0b4'); for (const [x, z, a, b] of [[1.1, 0.12, 2.6, 0.12], [1.1, 1.88, 2.6, 0.12], [-0.12, 1, 0.12, 1.9], [2.32, 1, 0.12, 1.9]]) q.box('wood', x, 0, z, a, 0.16, b, '#d9a06c'); q.ball('plain', 0.8, 0.13, 0.7, 0.28, '#ecd09a', 0.7).box('plain', 1.7, 0.07, 1.5, 0.22, 0.2, 0.22, '#ff8597');
    q.box('wood', -1.7, 0, -1.9, 1.0, 1.25, 1.0, '#ffce4a').box('plain', -1.7, 1.25, -1.9, 1.1, 0.08, 1.1, '#fffaf0'); for (const e of [-1, 1]) q.box('plain', -1.7 + e * 0.52, 1.3, -1.9, 0.06, 0.45, 1.0, '#ff8597'); for (let i = 0; i < 5; i++) q.box('wood', -2.35, 0.12 + i * 0.24, -1.9, 0.12, 0.08, 0.7, '#8d6e63'); const s = 0.42; q.quad('plain', [-1.7 - s, 0.12, 0.5], [-1.7 + s, 0.12, 0.5], [-1.7 + s, 1.3, -1.35], [-1.7 - s, 1.3, -1.35], '#8cc4ea', 1, 1); for (const e of [-1, 1]) for (const f of [1, -1]) { const x = -1.7 + e * s, a = [x, 0.1, 0.55], b = [x, 1.28, -1.35], c = [x, 1.48, -1.35], g = [x, 0.32, 0.55]; f > 0 ? q.quad('plain', a, b, c, g, '#62a8d8', 1, 1) : q.quad('plain', b, a, g, c, '#62a8d8', 1, 1); }
    for (const e of [-1, 1]) for (const z of [-0.45, 0.45]) q.quad('plain', [1.1 + e * 1.35 - 0.05, 0, -1.7 + z], [1.1 + e * 1.35 + 0.05, 0, -1.7 + z], [1.1 + e * 1.35 + 0.05, 1.7, -1.7], [1.1 + e * 1.35 - 0.05, 1.7, -1.7], '#6fcb80', 1, 1).quad('plain', [1.1 + e * 1.35 + 0.05, 0, -1.7 + z], [1.1 + e * 1.35 - 0.05, 0, -1.7 + z], [1.1 + e * 1.35 - 0.05, 1.7, -1.7], [1.1 + e * 1.35 + 0.05, 1.7, -1.7], '#6fcb80', 1, 1); q.box('plain', 1.1, 1.66, -1.7, 2.8, 0.1, 0.1, '#6fcb80'); for (const x of [0.5, 1.7]) { for (const e of [-1, 1]) q.box('plain', x + e * 0.2, 0.45, -1.7, 0.03, 1.22, 0.03, '#8f9aa3'); q.box('wood', x, 0.42, -1.7, 0.5, 0.06, 0.26, '#d9a06c'); }
    q.box('wood', -1.35, 0.28, 1.1, 1.8, 0.07, 0.42, '#d9a06c').box('wood', -1.35, 0.42, 0.9, 1.8, 0.3, 0.06, '#d9a06c'); for (const x of [-2.1, -0.6]) q.box('plain', x, 0, 1.1, 0.08, 0.3, 0.36, '#6a5a6a'); for (const [x, z, c] of [[-2.7, 2.6, '#ff9fb0'], [2.7, 2.6, '#ffe066'], [2.7, -2.7, '#c9a0f0'], [0, -2.75, '#ff9fb0']]) q.ball('leaf', x, 0.22, z, 0.26, '#7cc47a').ball('plain', x, 0.46, z, 0.1, c);
  }
  if (d.stage) { q.box('plain', 0, 0, 0, 5.9, 0.04, 5.9, '#ecd9b8').box('wood', 0, 0, -1.5, 5.4, 0.12, 2.4, '#b9825a').box('wood', 0, 0.02, -1.5, 5.3, 0.13, 2.3, '#e0ab74'); for (const e of [-1, 1]) q.box('plain', e * 2.6, 0, -2.6, 0.16, 2.9, 0.16, '#6a5a8a').box('plain', e * 2.2, 0.14, -2.2, 0.6, 1.0, 0.5, '#4a4458').ball('plain', e * 2.2, 0.86, -1.94, 0.18, '#8f9aa3').ball('plain', e * 2.2, 0.44, -1.94, 0.13, '#8f9aa3'); q.box('plain', 0, 2.8, -2.6, 5.5, 0.16, 0.2, '#6a5a8a').box('plain', 0, 0.15, -2.66, 5.1, 2.65, 0.05, '#8d6fc0'); for (let i = 0; i < 6; i++) q.box('glow', -2.2 + i * 0.88, 2.6, -2.5, 0.24, 0.2, 0.2, ['#ff9fb0', '#ffe58a', '#a8d8ea'][i % 3]); for (const [x, y, s] of [[-1.5, 1.7, 0.2], [1.6, 1.9, 0.24], [0.1, 1.45, 0.16], [-0.7, 2.2, 0.14]]) q.ball('plain', x, y, -2.6, s, '#ffe58a'); q.box('plain', 0, 0.14, -0.72, 0.04, 0.72, 0.04, '#5f463b').ball('plain', 0, 0.92, -0.72, 0.08, '#5f463b'); label('もちゃステージ', 0, 3.2, -2.55, 3.0, 0.52, '#fff0b8'); q.box('wood', 0, 2.9, -2.62, 3.2, 0.64, 0.08, '#8d6e63'); }
  if (d.tree) { q.box('wood', 0, 0, 0, 0.2, 0.6, 0.2, '#9a6d4c'); q.ball('leaf', 0, 0.95, 0, 0.5, d.tree[0], 0.9).ball('leaf', 0.1, 1.35, 0.02, 0.36, d.tree[1], 0.9).ball('leaf', -0.26, 1.1, 0.16, 0.26, d.tree[1], 0.9); }
  if (d.bed) { q.box('brick', 0, 0, 0, 0.88, 0.14, 0.88, '#e0b89a').box('plain', 0, 0.1, 0, 0.74, 0.07, 0.74, '#8a6248'); ['#ff8fa3', '#ffe066', '#fff', '#c9a0f0', '#ff8fa3', '#ffe066', '#ffb36b', '#fff', '#c9a0f0'].forEach((c, i) => { const x = ((i % 3) - 1) * 0.24, Z = (Math.floor(i / 3) - 1) * 0.24; q.box('plain', x, 0.16, Z, 0.04, 0.16, 0.04, '#5fa85f').ball('plain', x, 0.36, Z, 0.09, c); }); }
  if (d.lamp) { q.box('plain', 0, 0, 0, 0.2, 0.1, 0.2, '#6a5a6a').box('plain', 0, 0.1, 0, 0.07, 1.2, 0.07, '#7a6a7a').box('glow', 0, 1.3, 0, 0.22, 0.26, 0.22, '#fff0c0').box('plain', 0, 1.56, 0, 0.3, 0.06, 0.3, '#6a5a6a'); q.ears(0, 1.62, 0, 0.09, 0.07, '#6a5a6a'); }
  if (d.bench) { q.box('wood', 0, 0.24, 0, 0.84, 0.06, 0.32, '#d9a06c').box('wood', 0, 0.34, -0.15, 0.84, 0.26, 0.05, '#d9a06c'); for (const x of [-0.34, 0.34]) q.box('plain', x, 0, 0, 0.07, 0.25, 0.3, '#6a5a6a'); }
  if (d.fountain) { for (const [r, y, h, c] of [[1.6, 0, 0.26, '#d8d0c8'], [0.36, 0.2, 0.62, '#e6dfd8'], [0.86, 0.74, 0.12, '#d8d0c8']]) { q.box('brick', 0, y, 0, r, h, r, c); q.box('brick', 0, y, 0, r, h, r, c, 0.785); } q.box('plain', 0, 0.2, 0, 1.36, 0.08, 1.36, '#8fd6ee').box('plain', 0, 0.2, 0, 1.36, 0.081, 1.36, '#8fd6ee', 0.785).box('plain', 0, 0.86, 0, 0.7, 0.03, 0.7, '#a8e2f4'); }
  if (d.statue) { q.box('brick', 0, 0, 0, 0.8, 0.34, 0.8, '#d8d0c8').box('brick', 0, 0.34, 0, 0.6, 0.12, 0.6, '#c8beb4'); const g = '#e6c36a', hi = '#f3d98a'; q.ball('plain', 0, 0.72, 0, 0.2, g, 1.25).ball('plain', 0, 0.72, 0.07, 0.15, hi, 1.2).ball('plain', 0, 1.12, 0.02, 0.27, g, 0.86).ears(0, 1.27, 0.02, 0.17, 0.1, g); for (const e of [-1, 1]) q.ball('plain', e * 0.1, 0.5, 0.06, 0.085, hi, 0.8).ball('plain', e * 0.09, 1.13, 0.255, 0.032, '#7a5a2a', 1.3); q.ball('plain', 0.24, 0.96, 0.03, 0.075, hi, 1.5).ball('plain', -0.2, 0.72, 0.1, 0.075, hi, 1.4).ball('plain', 0, 1.06, 0.262, 0.022, '#7a5a2a'); for (let i = 0; i < 6; i++) q.ball('plain', -0.06 - i * 0.035, 0.6 + i * 0.09, -0.2 - Math.sin(i * 0.6) * 0.06, 0.062, g); }
  if (d.run) { q.box('plain', 0, 0, 0, 2.9, 0.03, 2.9, '#a6db8c'); for (let i = 0; i < 10; i++) for (const s of [-1, 1]) { const p = -1.35 + i * 0.3; q.box('wood', p, 0, s * 1.4, 0.1, s > 0 && Math.abs(i - 4.5) < 1 ? 0.02 : 0.36, 0.05, '#fff6e6').box('wood', s * 1.4, 0, p, 0.05, 0.36, 0.1, '#fff6e6'); } q.box('wood', 0, 0.24, -1.4, 2.8, 0.05, 0.04, '#fff6e6'); q.box('plain', -0.7, 0, -0.4, 0.08, 0.5, 0.08, '#ff8fa3').box('plain', 0.1, 0, -0.4, 0.08, 0.5, 0.08, '#ff8fa3').box('plain', -0.3, 0.34, -0.4, 0.8, 0.07, 0.06, '#ffe066'); q.ball('plain', -0.5, 0.15, 0.7, 0.12, '#ff8fa3'); }
  if (d.wheel) { for (const s of [-1, 1]) for (const e of [-1, 1]) q.quad('plain', [s * 0.95 - 0.06, 0, e * 0.32], [s * 0.95 + 0.06, 0, e * 0.32], [0.05, 2.1, e * 0.28], [-0.05, 2.1, e * 0.28], '#ffffff', 0.2, 2).quad('plain', [s * 0.95 + 0.06, 0, e * 0.32], [s * 0.95 - 0.06, 0, e * 0.32], [-0.05, 2.1, e * 0.28], [0.05, 2.1, e * 0.28], '#ffffff', 0.2, 2); q.box('wood', 0, 0, 0, 2.7, 0.12, 1.2, '#e0ab74').box('plain', 1.05, 0.12, 0.3, 0.42, 0.6, 0.42, '#ff9fb0'); }
  const till = (o) => { if (!INSIDE[k] && REGI[k]) { const q = new Kit(); regi(q, k); o.add(q.build()); } }; // 外の施設のレジ
  const badge = (o) => { if (rank < 2) return; const q = new Kit(), n = sign.length; glory(q, w, l, rank, !!INSIDE[k]); if (!INSIDE[k]) { const X = -w / 2 + 0.75, Z = l / 2 - 0.1; for (const e of [-0.5, 0.5]) q.box('wood', X + e, 0, Z, 0.07, 1.0, 0.07, '#8d6e63'); q.box('wood', X, 0.62, Z, 1.2, 0.5, 0.06, d.trim || '#8d6e63'); label(d.name, X, 0.98, Z + 0.05, 1.12, 0.24, '#fffaf0'); label(stars, X, 0.75, Z + 0.05, 1.12, 0.23, '#fffaf0', '#d99a1e'); } o.add(q.build(), ...sign.splice(n)); }; // 拡大する前の大きさで付ける
  const G = q.build(); [...sign, ...extra].forEach((s) => G.add(s));
  if (d.wheel) { const r = new Kit(), R = 1.7; for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283, b = ((i + 1) / 16) * 6.283; for (const e of [-0.2, 0.2]) for (const f of [1, -1]) { const A = [Math.cos(a) * R, Math.sin(a) * R, e], B = [Math.cos(b) * R, Math.sin(b) * R, e], C = [Math.cos(b) * (R - 0.1), Math.sin(b) * (R - 0.1), e], E = [Math.cos(a) * (R - 0.1), Math.sin(a) * (R - 0.1), e]; if (f > 0) r.quad('plain', B, A, E, C, '#fff', 0.3, 0.1); else r.quad('plain', A, B, C, E, '#fff', 0.3, 0.1); } if (i % 2) continue; const c = Math.cos(a), s = Math.sin(a), n = 0.03; for (const f of [1, -1]) r.quad('plain', [s * n * f, -c * n * f, 0.2], [c * R + s * n * f, s * R - c * n * f, 0.2], [c * R - s * n * f, s * R + c * n * f, 0.2], [-s * n * f, c * n * f, 0.2], '#ffe6ee', 1, 0.1); r.box('glow', c * R, s * R - 0.04, 0.24, 0.08, 0.08, 0.05, '#ffe58a'); } const w1 = r.build(); w1.position.set(0, 2.1, 0); w1.name = 'spin'; G.add(w1); for (let i = 0; i < 8; i++) { const c = new Kit().box('plain', 0, -0.44, 0, 0.36, 0.32, 0.34, ['#ff8fa3', '#ffd65c', '#7cc4f5', '#8fd49a'][i % 4]).box('plain', 0, -0.12, 0, 0.42, 0.06, 0.4, '#fff').build(); c.name = 'car' + i; G.add(c); } }
  if (d.scale) { G.scale.set(...d.scale); const o = new T.Group(); o.add(G); badge(o); till(o); shape[K] = o; return o.clone(); }
  badge(G); till(G);
  shape[K] = G; return G.clone();
};
export const picture = (k, S = 132, rank = 1) => (pics[k + rank] ??= shot(k, S, rank)); // 一覧用の写真
const pics = {}; let snap = null;
const shot = (k, S, rank) => {
  snap ??= (() => { const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(S, S); const s = new T.Scene(), l = new T.DirectionalLight(0xfff2dd, 2.6); l.position.set(3, 6, 5); s.add(l, new T.HemisphereLight(0xffffff, 0xd8c8c0, 2.1)); return { r, s }; })();
  const c = document.createElement('canvas'); c.width = c.height = S; snap.r.setSize(S, S); const G = make(k, rank), [w, l] = BUILD[k].size;
  const cam = new T.PerspectiveCamera(20, 1, 0.1, 60), h = BUILD[k].tall ? BUILD[k].tall + 0.6 : INSIDE[k] ? 2.6 : BUILD[k].tree || BUILD[k].lamp ? 1.8 : BUILD[k].stage ? 3.4 : 1.2, R = Math.max(w * (INSIDE[k] ? 0.74 : 0.95), h * 0.95, l * 0.8, 1.15); cam.position.set(R * 1.5, h / 2 + R * 2.4, R * 4.4); cam.lookAt(0, h * 0.44, 0); spin(G, 0.3); snap.s.add(G); snap.r.render(snap.s, cam); snap.s.remove(G); c.getContext('2d').drawImage(snap.r.domElement, 0, 0, S, S); return c;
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
const waterMat = () => new T.ShaderMaterial({ uniforms: { t: { value: 0 }, day: { value: 1 }, tint: { value: new T.Color(1, 1, 1) }, rect: { value: [0, 0, 1, 1] } }, vertexShader: VERT, fragmentShader: `varying vec2 vUv; varying vec3 vP; uniform float t, day; uniform vec3 tint; uniform vec4 rect;
float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + vec2(1.)), f.x), f.y); }
void main(){ vec2 p = vP.xz; float a = n(p * 1.3 + vec2(t * .35, t * .2)), b = n(p * vec2(2.2, 4.4) - vec2(t * .5, 0.));
 vec3 c = mix(vec3(.2, .6, .76), vec3(.3, .72, .84), smoothstep(.45, .5, a)); c = mix(c, vec3(.62, .9, .94), smoothstep(.74, .77, b) * .5);
 vec2 q = max(rect.xy - p, p - rect.zw); float d = max(q.x, q.y); float w = d - .22 - .16 * sin(t * 1.1 + (p.x + p.y) * .6); c = mix(c, vec3(.45, .82, .86), smoothstep(2.4, 0., d)); c = mix(c, vec3(1.), step(w, .1) * step(0., d)); c = mix(c, vec3(.75, .93, .97), smoothstep(8., 30., d));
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
const BALL = (a = 40, b = 28) => { const g = new T.SphereGeometry(1, a, b), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), f = z >= -0.02, s = 0.93; u.setXY(i, f ? 0.25 + x * 0.25 * s : 0.75 - x * 0.25 * s, 0.5 + y * 0.5 * s); // 前後から絵を写す
    const a = Math.atan2(x, z), tuft = 1 + 0.05 * (Math.abs(((a * 5.1 + y * 7) % 1 + 1) % 1 - 0.5) - 0.25) * (1 - y * y), low = y < -0.55 ? 0.94 : 1; p.setXYZ(i, Math.sign(x) * Math.abs(x) ** 0.92 * tuft, y * (y < 0 ? 0.92 : 1) * low, z * tuft); } g.computeVertexNormals(); return g; };
const part = (geo, col, x, y, z, sx = 1, sy = sx, sz = sx) => { const m = new T.Mesh(geo, typeof col === 'string' ? (colored[col] ??= toon({ color: col })) : col); m.position.set(x, y, z); m.scale.set(sx, sy, sz); return m; };
const colored = {}, G3 = {}, GL = {}; // GL=町の猫用の、面の少ない形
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
  const C = coatOf(id), mark = striped(id); g.fillStyle = C.patch; g.fillRect(0, 0, 512, 256); g.fillStyle = C.dark; if (mark) for (let i = 0; i < 6; i++) { const y = 28 + i * 38; for (const [a, b] of [[0, 34], [222, 290], [478, 512]]) { g.beginPath(); g.roundRect(a, y, b - a, 11, 6); g.fill(); } g.beginPath(); g.roundRect(330, y + 5, 108, 11, 6); g.fill(); }
  if (mark) { g.beginPath(); g.roundRect(374, 0, 20, 256, 10); g.fill(); } g.fillStyle = C.solid ? C.shade : '#fffdf8'; g.beginPath(); g.ellipse(128, 130, C.solid ? 58 : 82, C.solid ? 84 : 124, 0, 0, 7); g.fill();
});
const standFur = (pic, bw, bh, bl, by, dressed) => { const at = picker(pic); return plant(dots(1300, (x, y, z, r, q) => { if ((dressed && y > -0.62) || (y < -0.86 && r > 0.4)) return; const f = z >= -0.02; return [[x * bw * 0.97, by + y * bh * 0.97, z * bl * 0.97], [x, y, z], [x * 0.45 + (r - 0.5) * 0.2, y * 0.2 - 0.8, z * 0.45], (f ? 0.09 : 0.1) * (0.7 + r * 0.6), 0.0135, at(f ? 0.25 + x * 0.2325 : 0.75 - x * 0.2325, 0.5 + y * 0.465, 0.87 + q * 0.2)]; })); };
// four=足を1本ずつ動かせる形（部屋用） up=二足歩行（街用）
// 町の猫：体の部品を1つの形にまとめ、動かす所の番号をつけて、1匹を1回で描く。絵も1枚にまとめる（表情3つ・後ろ頭・胴）
const TILE = 192, AW = TILE * 2, AH = TILE * 3 + 8, welded = new Map();
const weld = (m, id, key) => {
  const bones = [m.G, m.H, ...m.legs, ...m.arms, ...m.ears, m.tail], own = new Set(bones), old = []; m.root.updateMatrixWorld(true); m.root.traverse((o) => { if (o.isMesh && (o.material === m.mat || o.material === m.trunk || !o.material.map)) old.push(o); });
  let W = welded.get(key); if (!W) {
    const v = [], n = [], c = [], u = [], b = [], inv = bones.map((g) => g.matrixWorld.clone().invert()), p = new T.Vector3(), dot = [2 / AW, 1 - (AH - 4) / AH], put = (x, y) => [x / AW, 1 - y / AH], fit1 = (q) => Math.max(1, Math.min(TILE - 1, q));
    for (const o of old) {
      let g = o; while (!own.has(g)) g = g.parent; const at = bones.indexOf(g), M = inv[at].clone().multiply(o.matrixWorld), nm = M.clone().invert().transpose(), geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, P0 = geo.attributes.position, N0 = geo.attributes.normal, C0 = geo.attributes.color, U0 = geo.attributes.uv, C = o.material.color, head = o.material === m.mat, body = o.material === m.trunk, hair = o.material === hairMat ? 1 : 0;
      for (let i = 0; i < P0.count; i += 3) { const front = head || body ? U0.getX(i) + U0.getX(i + 1) + U0.getX(i + 2) < 1.5 : 0; for (let k = i; k < i + 3; k++) {
        p.fromBufferAttribute(P0, k).applyMatrix4(M); v.push(p.x, p.y, p.z); p.fromBufferAttribute(N0, k).transformDirection(nm); n.push(p.x, p.y, p.z); if (C0) c.push(C0.getX(k), C0.getY(k), C0.getZ(k)); else c.push(C.r, C.g, C.b);
        if (head || body) { let x = U0.getX(k); const y = 1 - U0.getY(k); if (front ? x > 0.5 : x < 0.5) x = 1 - x; const X = fit1((front ? x : x - 0.5) * 2 * TILE), Y = fit1(y * TILE); u.push(...(head ? (front ? put(X, Y) : put(X + TILE, Y + TILE)) : put(X + (front ? 0 : TILE), Y + TILE * 2))); } else u.push(...dot); b.push(at, head && front ? 1 : 0, hair); } }
    }
    const g = new T.BufferGeometry(); for (const [k, q, s] of [['position', v, 3], ['normal', n, 3], ['color', c, 3], ['uv', u, 2], ['bone', b, 3]]) g.setAttribute(k, new T.Float32BufferAttribute(q, s));
    const map = tex(cv(AW, AH, (g2) => { g2.fillStyle = '#fff'; g2.fillRect(0, 0, AW, AH); const S = TILE, q = m.pics; g2.drawImage(q[0], 0, 0, 256, 256, 0, 0, S, S); g2.drawImage(q[1], 0, 0, 256, 256, S, 0, S, S); g2.drawImage(q[2], 0, 0, 256, 256, 0, S, S, S); g2.drawImage(q[0], 256, 0, 256, 256, S, S, S, S); g2.drawImage(coatPic(id), 0, S * 2, S * 2, S); })); welded.set(key, (W = { g, map }));
  }
  for (const o of old) { o.removeFromParent(); if (o.material === paintMat || o.material === hairMat) o.geometry.dispose(); }
  m.maps.forEach((q) => q.dispose()); m.eye = new T.Vector2(); const mat = toon({ map: W.map, vertexColors: true }), M = bones.map((g) => g.matrixWorld);
  mat.onBeforeCompile = (h) => { h.uniforms.bones = { value: M }; h.uniforms.eye = { value: m.eye };
    h.vertexShader = h.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 bone; uniform mat4 bones[9]; uniform vec2 eye; varying float vHair;').replace('#include <uv_vertex>', '#include <uv_vertex>\n vMapUv += eye * bone.y; vHair = bone.z; mat4 B = bones[int(bone.x + .5)];').replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n objectNormal = normalize(mat3(B) * objectNormal);').replace('#include <begin_vertex>', 'vec3 transformed = (B * vec4(position, 1.)).xyz;');
    h.fragmentShader = h.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vHair;').replace('#include <opaque_fragment>', '#include <opaque_fragment>\n if (vHair > .5) gl_FragColor.a = 0.;'); }; mat.customProgramCacheKey = () => 'cat1';
  const one = new T.Mesh(W.g, mat); one.frustumCulled = false; one.matrixAutoUpdate = one.matrixWorldAutoUpdate = false; one.updateMatrixWorld = () => {}; one.raycast = () => {}; m.root.add(one); m.one = one;
  const hit = new T.Mesh((G3.hit ??= new T.SphereGeometry(1, 8, 6)), (G3.none ??= new T.MeshBasicMaterial({ visible: false }))); hit.position.y = 0.62; hit.scale.set(0.36, 0.64, 0.34); m.root.add(hit); return m;
};
const unweld = (key) => { const W = welded.get(key); if (W) { W.g.dispose(); W.map.dispose(); welded.delete(key); } };
const pet3 = (id, wear = {}, four, up, lite) => {
  const Q3 = lite ? GL : G3; if (lite) { GL.ball ??= new T.SphereGeometry(1, 12, 9); GL.cone ??= new T.ConeGeometry(1, 1, 12); GL.tube ??= new T.CylinderGeometry(1, 1, 1, 12); GL.body ??= BALL(26, 18); GL.bead ??= new T.SphereGeometry(1, 7, 5); }
  Q3.ball ??= new T.SphereGeometry(1, 20, 14); Q3.cone ??= new T.ConeGeometry(1, 1, 20); Q3.tube ??= new T.CylinderGeometry(1, 1, 1, 24); Q3.body ??= BALL(); Q3.trunk ??= TRUNK(); const pics = [skin(id, wear, { open: 1 }), skin(id, wear, { open: 0 }), skin(id, wear, { eye: 'joy' })]; Q3.bead ??= new T.SphereGeometry(1, 9, 7); Q3.ear ??= (() => { const g = new T.ConeGeometry(1, 1, 12); g.translate(0, 0.5, 0); return g; })();
  let trunkMat = null; const C = coatOf(id), L = !!C.long, P = part, white = C.solid ? C.base : '#fffdf8', root = new T.Group(), G = new T.Group(), H = new T.Group(), maps = pics.map((c) => tex(c)), mat = toon({ map: maps[0] });
  // 胴
  const bw = up ? (L ? 0.235 : 0.2) : L ? 0.255 : 0.195, bh = up ? 0.26 : L ? 0.235 : 0.19, bl = up ? (L ? 0.2 : 0.17) : L ? 0.37 : 0.35, by = up ? 0.43 : L ? 0.33 : 0.34, trunk = up ? P(Q3.body, (trunkMat = keepTex('s' + id, () => coatPic(id))), 0, by, 0, bw, bh, bl) : P(Q3.trunk, keepTex('f' + id, () => flank(id)), 0, by, -0.14, bw, bh, bl), keep = [trunk]; G.add(trunk);
  if (up && CLOTH[wear.body]) { const cape = wear.body === 'cape', c = P(Q3.body, cloth3(wear.body), 0, by + (cape ? 0.0 : 0.035), cape ? -0.05 : 0, bw * (cape ? 1.22 : 1.1), bh * (cape ? 1.02 : 0.88), bl * (cape ? 1.05 : 1.13)); keep.push(c); G.add(c); } else if (CLOTH[wear.body]) { const cape = wear.body === 'cape', c = P(Q3.trunk, cloth3(wear.body), 0, by + (cape ? 0.06 : 0.005), cape ? -0.17 : -0.1, bw * 1.13, bh * 1.1, bl * (cape ? 1.02 : 0.8)); if (cape) c.rotation.x = 0.12; keep.push(c); G.add(c); }
  const chestZ = up ? bl - 0.11 : 0.17, ny = up ? 0.27 : 0, furs = []; if (L) furs.push([G, up ? standFur(coatPic(id), bw, bh, bl, by, !!CLOTH[wear.body]) : bodyFur(flank(id), bw, bh, bl, by, !!CLOTH[wear.body])]); if (wear.body === 'bowtie' || wear.body === 'sailor') { const q = wear.body === 'bowtie' ? '#62b4f3' : '#ff7a8c'; for (const k of [-1, 1]) G.add(P(Q3.ball, q, k * 0.075, 0.33 + ny, chestZ + 0.13, 0.075, 0.055, 0.04)); }
  if (wear.body === 'scarf') { const c = P(Q3.muffler ??= new T.TorusGeometry(1, 0.3, 10, 24), '#ff9d7e', 0, 0.44 + ny * 0.75, up ? 0.01 : 0.07, 0.21, 0.19, 0.21); c.rotation.x = Math.PI / 2 + (up ? 0 : 0.25); G.add(c, P(Q3.ball, '#ff9d7e', 0.13, 0.31 + ny * 0.7, chestZ + 0.1, 0.055, 0.13, 0.035)); }
  if (wear.body === 'cape') G.add(P(Q3.ball, '#ffd65c', 0, 0.38 + ny * 0.8, chestZ + 0.13, 0.05));
  // 足。対角の2本ずつを組にして歩かせる
  const legs = Array.from({ length: four ? 4 : 2 }, () => new T.Group()), arms = [], lr = L ? 0.078 : 0.062; if (up) {
    const sl = ['sweater', 'sailor', 'hanten'].includes(wear.body) ? { sweater: '#7cb9ea', sailor: '#fffdf8', hanten: '#d96a5e' }[wear.body] : C.patch;
    for (const k of [-1, 1]) { const e = legs[k < 0 ? 0 : 1]; e.position.set(k * 0.095, 0.25, 0); e.add(P(Q3.tube, C.solid ? C.base : C.patch, 0, -0.11, 0, 0.066, 0.22, 0.066), P(Q3.ball, white, 0, -0.2, 0.035, 0.075, 0.055, 0.105)); const a = new T.Group(); a.position.set(k * bw * 0.93, 0.585, 0.02); a.rotation.z = k * 0.22; a.add(P(Q3.ball, sl, 0, -0.1, 0, 0.066, 0.14, 0.066), P(Q3.ball, white, 0, -0.22, 0.005, 0.066, 0.066, 0.066)); arms.push(a); G.add(a); }
  } else for (const [x, z, n] of [[-1, 0.08, 0], [1, 0.08, 1], [-1, -0.36, four ? 2 : 1], [1, -0.36, four ? 3 : 0]]) legs[n].add(P(Q3.tube, z > 0 || !C.solid ? white : C.patch, x * bw * 0.6, 0.14, z, lr, 0.24, lr), P(Q3.ball, white, x * bw * 0.6, 0.05, z + 0.035, lr * 1.2, 0.055, lr * 1.5)); G.add(...legs);
  // 頭
  const hr = L ? 0.335 : 0.315, hy = L ? 0.285 : 0.285, top = P(Q3.body, mat, 0, 0, 0, hr, hy, 0.29); H.add(top); H.position.set(0, up ? 0.91 : L ? 0.68 : 0.67, up ? 0.03 : 0.17); H.rotation.order = 'YXZ'; if (L) furs.push([H, headFur(pics[0], hr, hy)]); const earC = C.ear || C.patch, R = [];
  for (const k of [-1, 1]) { const e = new T.Group(); if (C.dog === 'flop') { e.add(P(Q3.ball, C.ear || C.dark, k * 0.05, -0.12, 0, 0.085, 0.17, 0.1)); e.position.set(k * 0.29, 0.16, 0.02); e.rotation.z = k * 0.28; } else { const s = (C.big ? 1.2 : 1) * (C.dog ? 0.95 : L ? 1 : 1.08); e.add(P(Q3.ear, earC, 0, 0, 0, 0.115 * s, 0.24 * s, 0.075 * s), P(Q3.ear, '#ffb9c0', 0, 0.015, 0.036 * s, 0.068 * s, 0.15 * s, 0.05 * s)); e.position.set(k * 0.185, 0.18, 0.0); e.rotation.z = -k * 0.32; } H.add(e); R.push(e); }
  if (HAT[wear.head]) { const h = new T.Group(); h.position.set(0, 0.26, 0); h.scale.setScalar(0.82); HAT[wear.head](h, P); H.add(h); } G.add(H);
  // しっぽ
  const t = new T.Group(); t.position.set(0, up ? 0.29 : by + 0.06, up ? -bl * 0.85 : -0.14 - bl * 0.86);
  if (C.dog) { const s = L ? 0.12 : 0.085, c = P(Q3.ring ??= new T.TorusGeometry(1, 0.5, 10, 20, 4.9), C.tail, 0, 0.13, 0.0, s); c.rotation.y = Math.PI / 2; t.add(c); }
  else {
    const mark = striped(id), spine = (u) => L ? [0, u * 0.48, -0.14 * Math.sin(u * 2.4) - 0.05 * u] : [0, u * 0.56, -0.13 * Math.sin(u * 3) - 0.08 * Math.max(0, u - 0.7)], wide = (u) => L ? 0.045 + 0.065 * Math.sin(Math.min(1, u * 1.05 + 0.06) * 2.7) : 0.047, hue = (u) => (u > 0.8 || (mark && Math.floor(u * 18) % 5 === 4) ? C.dark : C.tail);
    for (let i = 0; i < 18; i++) { const u = i / 17, w = wide(u); t.add(P(Q3.bead, hue(u), ...spine(u), w, L ? w : 0.055, w)); }
    if (L) furs.push([t, plant(Array.from({ length: 900 }, (_, i) => { const u = (i + 0.5) / 900, a = i * 2.39996, r = ((i * 7919) % 97) / 97, q = ((i * 104729) % 89) / 89, w = wide(u), p = spine(u), X = Math.cos(a), Z = Math.sin(a), end = Math.max(0, u - 0.8) * 5; return [[p[0] + X * w * 0.9, p[1], p[2] + Z * w * 0.9], [X, 0.3, Z], [X * (0.52 - end * 0.3) + (r - 0.5) * 0.2, 1, Z * (0.52 - end * 0.3) - 0.1], (0.085 + 0.05 * Math.sin(u * 3)) * (0.7 + r * 0.6), 0.0125, rgb(C.gold && q > 0.7 && u < 0.8 ? C.gold : hue(Math.min(1, u + (r - 0.5) * 0.05)), 0.88 + q * 0.2)]; }))]);
  }
  G.add(t); const hat = H.children.find((o) => o.isGroup && !R.includes(o)); if (hat) fuse(hat);
  fuse(G, keep); fuse(H, [top]); fuse(t); legs.forEach((e) => fuse(e)); arms.forEach((e) => fuse(e)); R.forEach((e) => fuse(e)); furs.forEach(([g, m]) => g.add(m)); root.add(G); return { root, G, H, legs, arms, mat, maps, pics, trunk: trunkMat, ears: R, tail: t };
};

// 見えていない間は、位置の計算をとばす
const shown = function (force) { if (this.visible) T.Group.prototype.updateMatrixWorld.call(this, force); };
// 3Dの画面の土台（輪郭線つきの仕上げ、飛びちる粒、指の位置）。街と部屋で使う
export class Stage {
  dust() { this.bits = []; const m = new T.CircleGeometry(0.06, 12); this.bm = { petal: new T.MeshBasicMaterial({ color: 0xffc6d4, side: T.DoubleSide }), fly: new T.MeshBasicMaterial({ color: 0xfff3a0 }), smoke: new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8, depthWrite: false }), drop: new T.MeshBasicMaterial({ color: 0xd4f4ff }) }; for (let i = 0; i < 90; i++) { const q = new T.Mesh(m, this.bm.petal); q.visible = false; q.updateMatrixWorld = shown; this.scene.add(q); this.bits.push({ q, l: 0 }); } }
  spark(k, x, y, z, v, l, s = 1) { const b = this.bits.find((e) => e.l <= 0); if (!b) return; b.q.material = this.bm[k]; b.q.visible = true; b.q.position.set(x, y, z); b.v = v; b.l = b.L = l; b.k = k; b.s = s; }
  post() { const mat = (f, u) => new T.ShaderMaterial({ vertexShader: POST.v, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false }); this.blur = mat(POST.blur, { m: { value: null }, d: { value: new T.Vector2() } }); this.mix = mat(POST.mix, { a: { value: null }, b: { value: null }, z: { value: null }, px: { value: new T.Vector2() }, near: { value: 4 }, far: { value: 140 }, night: { value: 0 }, tilt: { value: 1 } }); this.fs = new T.Mesh(new T.PlaneGeometry(2, 2), this.mix); this.fs.frustumCulled = false; this.fscene = new T.Scene(); this.fscene.add(this.fs); this.fcam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); }
  ray(x, y) { const r = this.cv.getBoundingClientRect(); (this.rc ??= new T.Raycaster()).setFromCamera((this.v2 ??= new T.Vector2()).set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1), this.cam); return this.rc; }
  screen(x, y, z) { const v = (this.v3 ??= new T.Vector3()).set(x, y, z).project(this.cam); return [((v.x + 1) / 2) * this.w, ((1 - v.y) / 2) * this.h]; }
  fit() {
    const r = this.cv.getBoundingClientRect(); if (!r.width) return; const D = devicePixelRatio || 1, d = [1, Math.max(1, Math.min(1.5, D)), Math.min(2, Math.max(1.5, D))][this.q]; this.w = r.width; this.h = r.height; this.r.setPixelRatio(d); this.r.setSize(r.width, r.height, false); for (const k of ['A', 'B', 'C']) this[k]?.dispose();
    const W = Math.round(r.width * d), H = Math.round(r.height * d), o = { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter }; this.A = new T.WebGLRenderTarget(W, H, { ...o, depthTexture: new T.DepthTexture(W, H, T.UnsignedIntType) }); this.B = new T.WebGLRenderTarget(W >> 2, H >> 2, { ...o, depthBuffer: false }); this.C = new T.WebGLRenderTarget(W >> 2, H >> 2, { ...o, depthBuffer: false }); this.cam.aspect = r.width / r.height; this.cam.updateProjectionMatrix();
  }
  rest() { if (!this.A) return; for (const k of ['A', 'B', 'C']) { this[k].depthTexture?.dispose(); this[k].dispose(); this[k] = null; } }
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
  book: (P) => [P(G3.tube, '#8e6bb8', 0, 0.0, 0.06, 0.1, 0.05, 0.12)], bowl: (P) => [P(G3.tube, '#d9534f', 0, 0.02, 0.05, 0.1, 0.09, 0.1), P(G3.tube, '#ffe08a', 0, 0.068, 0.05, 0.085, 0.01, 0.085)], box: (P) => [P(G3.tube, '#d9a06c', 0, 0, 0.08, 0.12, 0.17, 0.1), P(G3.tube, '#f0808f', 0, 0.002, 0.08, 0.03, 0.176, 0.102)], pop: (P) => [P(G3.tube, '#ff8597', 0, 0, 0.05, 0.08, 0.16, 0.08), ...[[0, 0.03], [0.045, 0.07], [-0.045, 0.07]].map(([x, z]) => P(G3.ball, '#fff3c4', x, 0.1, z, 0.045))], bag: (P) => [P(G3.tube, '#ff9fb0', 0, -0.1, 0.04, 0.09, 0.17, 0.06), P(G3.ball, '#fff', 0, -0.09, 0.095, 0.03)],
};
// 動かない建物は、置いた時に1度だけ位置を計算する（はずんでいる間と、回る部品のある建物は毎コマ）
const still = function (force) { const u = this.userData; if (u.fixed && !(u.pop > 0)) return; u.fixed = !(u.pop > 0) && !u.moving; T.Group.prototype.updateMatrixWorld.call(this, force); };
// ---- まち ----
export class Town extends Stage {
  constructor(canvas, st, hooks) {
    super(); setup(); this.cv = canvas; this.st = st; this.on = hooks;
    const r = (this.r = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' })); r.info.autoReset = false; r.debug.checkShaderErrors = false; this.q = 2; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.shadowMap.autoUpdate = false; // 影は、町や時間が変わったときだけ描き直す
    this.scene = new T.Scene(); this.cam = new T.PerspectiveCamera(22, 1, 4, 220); this.at = new T.Vector3(HUB[0], 0, HUB[1]); this.dist = 38; this.turn = 0; this.yaw = Math.PI / 4; this.goal = null; this.time = 0; this.clock = null; this.night = 0;
    this.hemi = new T.HemisphereLight(0xffffff, 0xb8c89a, 1.6); this.sun = new T.DirectionalLight(0xffffff, 2.6); const s = this.sun; s.castShadow = true; s.shadow.mapSize.set(2048, 2048); Object.assign(s.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 110 }); s.shadow.bias = -0.0008; s.shadow.normalBias = 0.03; this.scene.add(this.hemi, s, s.target);
    this.sea = new T.Mesh(new T.PlaneGeometry(240, 240), waterMat()); this.sea.rotation.x = -Math.PI / 2; this.sea.position.y = -0.55; this.scene.add(this.sea);
    this.gc = cv(N * 40, N * 40, (g) => g.scale(40 / TP, 40 / TP)); this.gt = tex(this.gc); this.ground = new T.Mesh(new T.PlaneGeometry(1, 1), toon({ map: this.gt })); this.ground.rotation.x = -Math.PI / 2; this.ground.receiveShadow = true; this.scene.add(this.ground);
    this.things = new T.Group(); this.scene.add(this.things); this.folk = new Map(); this.crowd = new T.Group(); this.scene.add(this.crowd);
    this.lights = Array.from({ length: 5 }, () => { const l = new T.PointLight(0xffcf8f, 0, 6, 1.6); this.scene.add(l); return l; });
    this.dust(); this.post(); this.mix.uniforms.far.value = 220; this.redo(); this.input();
  }
  // 画質。2=きれい 1=ふつう 0=かるい
  quality(q) { if (q === this.q) return; this.q = q; const m = this.sun.shadow; m.mapSize.set(q ? 2048 : 1024, q ? 2048 : 1024); m.map?.dispose(); m.map = null; this.r.shadowMap.needsUpdate = true; this.fit(); }
  // 動かない建物を、材質ごとに1つの形へまとめる。1つずつの形は、指の当たり判定と、動かす間だけ使う
  merge() {
    this.solid?.children.forEach((m) => m.geometry.dispose()); this.solid ??= (() => { const g = new T.Group(); g.updateMatrixWorld = () => {}; /* 形そのものを町の座標で作ってある */ this.scene.add(g); return g; })(); this.solid.clear(); this.things.updateMatrixWorld(true); const by = new Map(), p = new T.Vector3(); this.own = [];
    this.things.traverse((o) => { if (!o.isMesh) return; for (let q = o; q !== this.things; q = q.parent) if (/^(spin|car|rotor)/.test(q.name)) return; this.own.push(o); o.getWorldPosition(p); const c = `${Math.floor((p.x + N / 2) / 17)},${Math.floor((p.z + N / 2) / 17)}`; if (!by.has(o.material)) by.set(o.material, new Map()); const g = by.get(o.material); if (!g.has(c)) g.set(c, []); g.get(c).push(o); });
    for (const [mat, areas] of by) for (const list of areas.values()) { let n = 0; const gs = list.map((o) => { const g = o.geometry.index ? (o.geometry.userData.flat ??= o.geometry.toNonIndexed()) : o.geometry; n += g.attributes.position.count; return g; }), v = new Float32Array(n * 3), nn = new Float32Array(n * 3), uv = new Float32Array(n * 2), c = gs[0].attributes.color ? new Float32Array(n * 3) : null; let i = 0;
      gs.forEach((g, k) => { const m = list[k].matrixWorld, a = g.attributes; for (let j = 0; j < a.position.count; j++) { p.fromBufferAttribute(a.position, j).applyMatrix4(m).toArray(v, (i + j) * 3); p.fromBufferAttribute(a.normal, j).transformDirection(m).toArray(nn, (i + j) * 3); } uv.set(a.uv.array, i * 2); c?.set(a.color.array, i * 3); i += a.position.count; });
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nn, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); if (c) g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); const o = new T.Mesh(g, mat); o.castShadow = !!c && mat !== MATS.wall; o.receiveShadow = !!c; this.solid.add(o); }
    this.apart = null; this.split(false);
  }
  split(on) { if (this.apart === on) return; this.apart = on; this.own.forEach((o) => (o.visible = on)); for (const G of this.things.children) G.visible = on || !!G.userData.moving; this.solid.visible = !on; this.r.shadowMap.needsUpdate = true; }
  key(x, y) { return `${x},${y}`; }
  // 使える土地の形（台と地面）。章が進むと広がる
  ground0() {
    const [x0, y0, x1, y1] = this.st.rect, w = x1 - x0 + 1, l = y1 - y0 + 1, h = N / 2, cx = x0 + w / 2 - h, cz = y0 + l / 2 - h; this.land = [x0 - h, y0 - h, x1 + 1 - h, y1 + 1 - h]; if (this.lk === String(this.land)) return; this.lk = String(this.land); this.sea.material.uniforms.rect.value = this.land;
    if (this.base) { this.scene.remove(this.base); this.base.traverse((o) => o.geometry?.dispose()); } const k = new Kit(); k.box('brick', cx, -0.9, cz, w, 0.86, l, '#d8b48a'); for (const e of [-1, 1]) k.box('plain', cx, -0.62, cz + (e * (l + 0.5)) / 2, w + 1, 0.3, 0.5, '#f4e0b4').box('plain', cx + (e * (w + 0.5)) / 2, -0.62, cz, 0.5, 0.3, l, '#f4e0b4'); this.base = k.build(); this.scene.add(this.base);
    this.ground.geometry.dispose(); const g = (this.ground.geometry = new T.PlaneGeometry(w, l)), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, (x0 + u.getX(i) * w) / N, 1 - (y1 + 1 - u.getY(i) * l) / N); this.ground.position.set(cx, 0, cz);
  }
  redo() {
    const sig = JSON.stringify([this.st.rect, this.st.map, this.st.b.map((b) => [b.k, b.x, b.y, b.r, b.rank])]); if (sig === this.sig) { this.occ.clear(); this.st.b.forEach((b, n) => { const [w, l] = sizeOf(b.k, b.r); for (let j = 0; j < l; j++) for (let i = 0; i < w; i++) this.occ.set(this.key(b.x + i, b.y + j), b); this.things.children[n].userData.b = b; }); return this.settle(); } this.sig = sig; // 前と同じ町なら、建物はそのまま使う
    this.ground0(); this.roads = Object.keys(this.st.map).map((k) => k.split(',').map(Number));
    this.occ = new Map(); for (const b of this.st.b) { const [w, l] = sizeOf(b.k, b.r); for (let j = 0; j < l; j++) for (let i = 0; i < w; i++) this.occ.set(this.key(b.x + i, b.y + j), b); }
    this.r.shadowMap.needsUpdate = true; this.floor(); this.things.clear(); this.lamps = []; this.live = [];
    for (const b of this.st.b) { const G = make(b.k, b.rank); this.place(G, b.k, b.x, b.y, b.r); G.userData.b = b; G.traverse((o) => { if (/^(spin|car|rotor)/.test(o.name)) G.userData.moving = true; }); G.updateMatrixWorld = still; this.things.add(G); const d = BUILD[b.k], p = G.position; if (d.lamp) this.lamps.push([p.x, 1.5, p.z + 0.35]); else if (INSIDE[b.k]) this.lamps.push([p.x, 1.7, p.z]); if (d.wheel || d.fountain || b.k === 'power' || b.k === 'factory' || b.k === 'jam' || b.k === 'bath' || b.k === 'ramen' || b.k === 'sakura') this.live.push([G, d, b.k]); }
    this.merge(); this.settle();
  }
  place(G, k, x, y, r = 0) { const [w, l] = sizeOf(k, r); G.position.set(x + w / 2 - N / 2, 0, y + l / 2 - N / 2); G.rotation.y = (r * Math.PI) / 2; }
  floor() {
    const g = this.gc.getContext('2d'); sd = 77; const m = this.st.map; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) grass(g, x * TP, y * TP); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const k = m[this.key(x, y)]; if (k) tile(g, k, x * TP, y * TP, (i, j) => m[this.key(x + i, y + j)]); } this.gt.needsUpdate = true;
  }
  // ---- 住民 ----
  people(ids, wear) {
    this.wear = wear; for (const [k, f] of this.folk) if (!f.guest && !ids.includes(k)) { this.bare(f); if (f.pin) { this.scene.remove(f.pin); f.pin.material.map.dispose(); f.pin.material.dispose(); } this.folk.delete(k); }
    ids.forEach((id, i) => { let f = this.folk.get(id); const sig = JSON.stringify(wear[id] || {}); if (!f) { const [x, y] = this.spot(i); f = { id, coat: id, sig, x, y, path: [], act: null, wait: rnd() * 3, t: i * 1.7, a: this.yaw, joy: 0 }; this.folk.set(id, f); } else if (f.sig !== sig) { this.bare(f); f.sig = sig; if (f.pin) { this.scene.remove(f.pin); f.pin.material.map.dispose(); f.pin.material.dispose(); f.pin = null; } } });
    this.duty(); this.fill(true);
  }
  // 姿は、画面に入った時にはじめて作る
  dressUp(f) { const key = f.guest ? f.coat : `${f.id}|${f.sig}`, m = (f.m = weld(pet3(f.coat, f.guest ? {} : this.wear[f.id] || {}, false, true, f.id !== 'mocha'), f.coat, key)); f.key = key; f.item = null; f.born = 0; f.s ??= new T.Mesh((this.sg ??= new T.CircleGeometry(0.42, 20)), (this.sm ??= new T.MeshBasicMaterial({ color: 0x2f4a38, transparent: true, opacity: 0.26, depthWrite: false }))); f.s.rotation.x = -Math.PI / 2; m.root.userData.f = f; m.root.updateMatrixWorld = shown; this.crowd.add(m.root, f.s); }
  bare(f) { if (!f.m) return; this.crowd.remove(f.m.root, f.s); f.m.one.material.dispose(); if (!f.guest) unweld(f.key); f.m = null; f.hg = null; }
  // ---- 店番とお客さん ----
  staffAt(b) { const s = SPOT[b.k]?.staff; return s && b.join !== 'mocha' && [...s, 'work']; } // もちゃは町長。店番はせず、町を歩きまわる
  // 席にいる人にする（歩かずに、その場へ）
  sitAt(f, b, i, s) { const [x, y] = this.inside(b, s[0], s[1]); Object.assign(f, { x, y, path: [], hold: 0, sit: 0, pose: null, has: null, face: null, wait: 0 }); f.act = { k: b.k, b, i, s, to: this.door(b) || this.spot(3), way: this.into(b, s, i < 0) }; this.arrive(f); f.a = f.face; if (i >= 0) f.wait *= Math.random(); }
  // お店の子は、いつも自分の店にいる
  duty() { for (const b of this.st.b) { const f = this.folk.get(b.join), s = f && this.staffAt(b); if (!s) { if (f) f.job = null; continue; } f.job = b; if (f.act?.b === b && f.act.i === -1 && f.act.sat) { f.act.b = b; continue; } if (f.hold > 0) continue; this.sitAt(f, b, -1, s); } }
  seats(b) { return SPOT[b.k]?.at || []; }
  // 1軒に2匹はお客さんがいるように、あとは店から店へ歩く。遠い店の分は、見ている所へまわす
  fill(all) {
    const X = this.at.x + N / 2, Y = this.at.z + N / 2, far = (b) => Math.hypot(b.x + 3 - X, b.y + 3 - Y), open = this.st.b.filter((b) => b.join && STAFFED(b.k)).sort((a, b) => far(a) - far(b)), need = new Map(open.map((b, n) => [b, Math.min(n < 9 ? 6 : n < 18 ? 4 : 2, this.seats(b).length + (REGI[b.k] ? 2 : 0))])), cap = [90, 120, 150][this.q] ?? 120;
    const want = Math.min(cap, [...need.values()].reduce((a, b) => a + b, 0) + Math.min(24, 4 + open.length * 2)); let guests = [...this.folk.values()].filter((f) => f.guest);
    for (let i = guests.length; i < want; i++) { const [x, y] = this.spot(i * 3 + 1), f = { id: 'g' + i, guest: 1, coat: 'g' + ((i * 7) % 16), x, y, path: [], act: null, wait: 0.5 + Math.random() * 3, t: i * 1.3, a: this.yaw, joy: 0 }; this.folk.set(f.id, f); } for (let i = want; i < guests.length; i++) { this.bare(this.folk.get('g' + i)); this.folk.delete('g' + i); }
    guests = [...this.folk.values()].filter((f) => f.guest); const used = new Map(open.map((b) => [b, new Set()])), heads = new Map(open.map((b) => [b, 0]));
    for (const f of this.folk.values()) { const a = f.act; if (!a?.b || !used.has(a.b) || a.i < 0 || a.out) continue; if (a.i < 90) used.get(a.b).add(a.i); if (a.sat || a.come || (f.on && f.path.length < 14)) heads.set(a.b, heads.get(a.b) + 1); }
    const away = guests.filter((f) => !f.on && !f.act?.come).sort((a, b) => Math.hypot(b.x - X, b.y - Y) - Math.hypot(a.x - X, a.y - Y)); let k = 0; const now = new Set(), old = this.inv; this.inv = now; // いま画面に入った店は、はじめからお客さんがいる
    for (const b of open) { const U = used.get(b), S = this.seats(b), view = this.onView(b.x + 2.5, b.y + 2.5), fresh = view && !old?.has(b.id); if (view) now.add(b.id); while (heads.get(b) < need.get(b)) {
      let f = away[k++]; while (f && !all && f.act?.b && heads.has(f.act.b) && far(f.act.b) <= far(b) + 6 && heads.get(f.act.b) <= need.get(f.act.b)) f = away[k++]; if (!f) break;
      const free = S.map((_, i) => i).filter((i) => !U.has(i)); if (!free.length) break; const i = free[Math.floor(Math.random() * free.length)]; if (f.act?.b && heads.has(f.act.b) && !f.act.out) heads.set(f.act.b, heads.get(f.act.b) - 1);
      if (view && !all && !fresh) { if (this.ft2 > 0) { k--; break; } if (!this.comeTo(f, b, i, S[i])) { this.sitAt(f, b, i, S[i]); f.born = 0; } } else this.sitAt(f, b, i, S[i]); U.add(i); heads.set(b, heads.get(b) + 1); } }
  }
  onView(x, y, m = 1.12) { const p = (this.v5 ??= new T.Vector3()).set(x + 0.5 - N / 2, 0.7, y + 0.5 - N / 2).project(this.cam); return Math.abs(p.x) < m && Math.abs(p.y) < m; }
  // 見えているお店へは、画面の外の道から歩いて来てもらう
  comeTo(f, b, i, s) {
    const to = this.door(b); if (!to) return false; const c = this.roads.filter(([x, y]) => this.walk(x, y) && Math.hypot(x - to[0], y - to[1]) < 20 && !this.onView(x, y, 1.15)).sort((p, q) => Math.hypot(p[0] - to[0], p[1] - to[1]) - Math.hypot(q[0] - to[0], q[1] - to[1])), at = c[Math.floor(Math.random() * Math.min(8, c.length))]; if (!at) return false;
    const p = this.route(...at, ...to); this.ft2 = 0.15; if (!p) return false; const way = this.into(b, s); Object.assign(f, { x: at[0], y: at[1], hold: 0, sit: 0, pose: null, has: null, face: null, wait: 0, path: [...p, ...way], last: b.id, act: { k: b.k, b, i, s, to, way, come: 1 } }); return true;
  }
  // ---- レジ ----
  // 列に並んでいる順
  queue(b) { const L = (this.lines ??= new Map()), q = (L.get(b.id) || []).filter((f) => f.act?.q && f.act.b.id === b.id && !f.act.out && this.folk.get(f.id) === f); L.set(b.id, q); return q; }
  lineAt(b, j) { const r = REGI[b.k]; return this.inside(b, r.pay[0] + r.line[0] * j, r.pay[1] + r.line[1] * j); }
  aisle(b) { return BUILD[b.k].size[1] / 2 - 0.55; }
  toPay(f) {
    const { act } = f, b = act.b, r = REGI[b.k], q = this.queue(b); if (q.length >= 3) { f.wait = 0.6 + Math.random(); return; } const j = q.length, z = this.aisle(b), gx = r.gate ?? r.pay[0] + r.line[0] * j, pz = r.pay[1] + r.line[1] * j; q.push(f);
    f.pose = null; f.sit = 0; f.face = null; act.q = 1; act.j = j; act.i = 90; f.path = [this.inside(b, act.s[0], z), this.inside(b, gx, z), this.inside(b, gx, pz), this.lineAt(b, j)];
  }
  inLine(f) {
    const { act } = f, b = act.b, r = REGI[b.k], q = this.queue(b), j = q.indexOf(f); if (j < 0) { act.q = 0; return this.leave(f); } f.face = ((b.r || 0) * Math.PI) / 2 + r.face + Math.PI; if (j < act.j) { act.j = j; f.path = [this.lineAt(b, j)]; return; } if (j) { f.face = ((b.r || 0) * Math.PI) / 2 + Math.atan2(-r.line[0], -r.line[1]); f.wait = 0.25; return; }
    if (!act.pay) { act.pay = 1; f.wait = 1.1 + Math.random() * 0.5; return; } if (act.pay === 1) { act.pay = 2; f.wait = 0.7; f.joy = 0.6; if (f.on) { const [x, y] = this.inside(b, r.reg[0], r.reg[2]); this.on.pay?.(b, [x + 0.5 - N / 2, r.reg[1] + 0.5, y + 0.5 - N / 2]); } return; }
    q.shift(); this.leave(f);
  }
  // 出口へ。列の横を通って、通路から外へ
  leave(f) { const { act } = f, b = act.b, z = this.aisle(b), r = REGI[b.k]; f.face = null; f.pose = null; f.sit = 0; f.has = act.s[5] || (act.q ? 'bag' : null); if (['cup', 'bowl', 'pop'].includes(f.has)) f.has = null; act.out = 1; const side = r.line[0] ? [[r.pay[0], Math.max(z, r.pay[1] + 0.5)]] : [[r.pay[0] + 0.55, r.pay[1]], [r.pay[0] + 0.55, z]]; f.path = [...side.map((p) => this.inside(b, ...p)), this.inside(b, 0, Math.max(z, side[side.length - 1][1])), act.to]; }
  walk(x, y) { const [a, b, c, d] = this.st.rect; return x >= a && y >= b && x <= c && y <= d && !this.occ.has(this.key(x, y)); }
  spot(i) { const n = this.roads.length; for (let k = 0; k < n; k++) { const p = this.roads[(i * 5 + 2 + k * 7) % n]; if (this.walk(...p)) return [...p]; } return [32, 30]; }
  // 建物のかげに入った子の目じるし
  badge(id, wear) { const m = new T.Mesh((this.bg ??= new T.PlaneGeometry(1, 1)), new T.MeshBasicMaterial({ transparent: true, depthTest: false, depthWrite: false, map: tex(cv(128, 128, (g) => { g.fillStyle = '#fffaf1'; g.strokeStyle = '#5f463b'; g.lineWidth = 7; g.beginPath(); g.arc(64, 56, 48, 2.0, 1.14); g.lineTo(64, 122); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.arc(64, 56, 44, 0, 7); g.clip(); g.drawImage(portrait(id, 'idle', wear || {}, 260, 250), 0, 0, 260, 250, 8, 8, 112, 108); })) })); m.renderOrder = 9; m.visible = false; return m; }
  // カメラから見えるマスか（手前の建物の高さと、見下ろす角度で決まる）
  seen(x, y) { const u = Math.sin(this.yaw), v = Math.cos(this.yaw); for (let s = 0.7; s < 5.6; s += 0.45) { const b = this.occ.get(this.key(Math.round(x + u * s), Math.round(y + v * s))); if (!b) continue; const d = BUILD[b.k], h = d.tree ? 1.45 : ['clock', 'light', 'castle'].includes(b.k) ? d.tall : 0.4; if (h > s * 0.745 + 0.5) return false; } return true; }
  // 敷地の中の場所を、町のマスに直す
  inside(b, lx, lz) { const [w, l] = sizeOf(b.k, b.r), a = ((b.r || 0) * Math.PI) / 2; return [b.x + w / 2 + lx * Math.cos(a) + lz * Math.sin(a) - 0.5, b.y + l / 2 - lx * Math.sin(a) + lz * Math.cos(a) - 0.5]; }
  door(b) { const [w, l] = BUILD[b.k].size, p = this.inside(b, w % 2 ? 0 : -0.5, l / 2 + 0.5).map(Math.round); return this.walk(...p) ? p : null; }
  // 入口から席まで。手前の通路を横に歩いてから奥へ入る。店の子は右はしを通ってカウンターの中へ
  into(b, s, staff) { const [w, l] = BUILD[b.k].size, z = l / 2 - 0.55, x = w / 2 - 0.4, at = (...p) => this.inside(b, ...p); if (w < 2 || b.k === 'fountain') return [at(s[0], s[1])]; return staff ? [at(0, z), at(x, z), at(x, s[1]), at(s[0], s[1])] : [at(0, z), at(s[0], z), at(s[0], s[1])]; }
  // 道を選んで歩く。道は楽、草はすこし遠い、かげは避ける
  route(x, y, X, Y) {
    const s = this.key(x, y), goal = this.key(X, Y), D = new Map([[s, 0]]), from = new Map(), Q = [[0, x, y]], done = new Set(); while (Q.length) { let m = 0; for (let i = 1; i < Q.length; i++) if (Q[i][0] < Q[m][0]) m = i; const [d, a, b] = Q[m]; Q[m] = Q[Q.length - 1]; Q.pop(); const k = this.key(a, b); if (done.has(k)) continue; done.add(k); if (k === goal) break;
      for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = a + i, q = b + j, n = this.key(p, q); if (done.has(n) || !this.walk(p, q)) continue; const e = d + (this.st.map[n] ? 1 : 2.2); if (e < (D.get(n) ?? 1e9)) { D.set(n, e); from.set(n, [a, b]); Q.push([e, p, q]); } } }
    if (!done.has(goal)) return null; const out = []; for (let p = [X, Y]; p; p = from.get(this.key(...p))) out.unshift(p); return out.slice(1);
  }
  // 次にすること：カフェでくつろぐ、買い物、ベンチで休む、さんぽ
  plan(f, want) {
    if (f.job && !want) { const b = f.job, s = this.staffAt(b), to = this.door(b), p = to && f.on && this.walk(Math.round(f.x), Math.round(f.y)) && this.route(Math.round(f.x), Math.round(f.y), ...to); if (!p) return this.sitAt(f, b, -1, s); f.act = { k: b.k, b, i: -1, s, to, way: this.into(b, s, true) }; f.path = [...p, ...f.act.way]; return; }
    if (f.guest) { if (this.busy1) { f.wait = 0.1; return; } this.busy1 = 1; }
    const x = Math.round(f.x), y = Math.round(f.y); if (!this.walk(x, y)) { [f.x, f.y] = this.spot(Math.floor(Math.random() * 40)); return; }
    const free = (b, i) => ![...this.folk.values()].some((q) => q !== f && q.act?.b === b && q.act.i === i), o = [], odds = (w, b) => Math.random() ** (1 / (w * (b ? (f.last === b.id ? 0.2 : 1) / (1 + Math.hypot(b.x + 2 - x, b.y + 4 - y) / 11) : 1))); // 重みつきのくじ。近い所ほど選びやすく、続けて同じ所へは行きにくい
    for (const b of this.st.b) { const S = SPOT[b.k]; if (!S || (want && want !== b.k)) continue; if (f.guest && !b.join) continue; if (S.staff && b.join === f.id && free(b, -1)) o.push([odds(1.8, b), { k: b.k, b, i: -1, s: [...S.staff, 'work'] }]); const c = S.at.map((s, i) => ({ k: b.k, b, i, s })).filter((q) => free(b, q.i)); if (c.length) o.push([odds(b.k === 'bench' ? 0.15 : 1, b), c[Math.floor(Math.random() * c.length)]]); }
    if (!want && !f.guest) for (let i = 0; i < 2; i++) o.push([odds(0.3), { k: 'stroll', at: this.spot(Math.floor(Math.random() * 400)) }]);
    for (const [, act] of o.sort((a, b) => b[0] - a[0]).slice(0, 4)) { const to = act.b ? this.door(act.b) : act.at; if (!to) continue; if (f.guest && !f.on && act.b) return this.sitAt(f, act.b, act.i, act.s); const p = this.route(x, y, ...to); if (!p) continue; f.act = act; f.last = act.b?.id; act.to = to; f.has = act.k === 'stroll' ? f.has : null; if (act.s) act.way = this.into(act.b, act.s, act.i < 0); f.path = [...p, ...(act.way || [])]; return; }
    f.wait = 2;
  }
  arrive(f) {
    const { act } = f; if (!act) return; if (act.out) { f.act = null; f.wait = 0.4 + Math.random(); return; }
    if (!act.s) { f.act = null; f.wait = 0.6 + Math.random() * 2; return; }
    const [, , r, pose, h, hold] = act.s, stand = pose === 'stand' || pose === 'work';
    if (!act.sat) { act.sat = 1; f.pose = pose; f.sit = stand ? 0 : h || 0.01; f.face = ((act.b.r || 0) * Math.PI) / 2 + r; f.wait = { sit: 14, type: 24, stand: 6, lie: 18, soak: 15, work: 26 }[pose] * (1 + Math.random() * 0.8) * (f.guest ? 0.5 : 1); act.come = 0; if (!stand && hold) f.has = hold; return; }
    if (act.q) return this.inLine(f);
    if (act.i < 0 && f.job) { f.wait = 30; return; } // 店番は、持ち場をはなれない
    if (REGI[act.b.k] && act.i >= 0 && !f.job) return this.toPay(f); // お店では、レジでお会計してから出る
    f.pose = null; f.sit = 0; f.face = null; f.has = pose === 'stand' ? hold || null : null; act.out = 1; f.path = [...act.way.slice(0, -1).reverse(), act.to];
  }
  settle() { const now = new Map(this.st.b.map((b) => [b.id, b])); for (const f of this.folk.values()) { const old = f.act?.b, b = old && now.get(old.id); if (b && f.act.sat && !f.act.out && b.x === old.x && b.y === old.y) { f.act.b = b; continue; } if (f.act || f.sit || !this.walk(Math.round(f.x), Math.round(f.y))) { const p = f.act?.to; if (f.sit || !this.walk(Math.round(f.x), Math.round(f.y))) [f.x, f.y] = p && this.walk(...p) ? p : this.spot(Math.floor(Math.random() * 40)); f.act = null; f.path = []; f.sit = 0; f.pose = null; f.face = null; f.has = null; f.wait = Math.random(); } } if (this.wear) { this.duty(); this.fill(true); } }
  guests(b) { return [...this.folk.values()].filter((f) => f.act?.sat && f.act.b === b && !f.act.out).map((f) => f.id); }
  // その場所へ寄る。wide=画面に入れたい横幅（マス） low=下に会話の箱がある時、見る点を手前へずらして上に映す
  peek(b, wide = 8.6, low = 0) { const [x, y] = this.inside(b, 0, 0); this.goal = new T.Vector3(x + 0.5 - N / 2 + Math.sin(this.yaw) * low, 0, y + 0.5 - N / 2 + Math.cos(this.yaw) * low); this.dist = Math.max(16, Math.min(60, wide / (0.389 * this.cam.aspect))); }
  // ---- 指 ----
  tileAt(x, y) { const p = this.ray(x, y).ray.intersectPlane((this.pl ??= new T.Plane(new T.Vector3(0, 1, 0), 0)), new T.Vector3()); return p && [Math.floor(p.x + N / 2), Math.floor(p.z + N / 2), p]; }
  input() {
    const c = this.cv, P = new Map(); let gap = 0, moved = 0, from = null;
    c.addEventListener('pointerdown', (e) => { P.set(e.pointerId, [e.clientX, e.clientY]); try { c.setPointerCapture(e.pointerId); } catch { /* 済み */ } moved = P.size > 1 ? 99 : 0; from = [e.clientX, e.clientY]; });
    c.addEventListener('pointermove', (e) => {
      const o = P.get(e.pointerId); if (!o) return; const n = [e.clientX, e.clientY], dx = n[0] - o[0], dy = n[1] - o[1]; P.set(e.pointerId, n);
      if (P.size > 1) { const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) this.zoom(gap / d); gap = d; return; }
      if (from) moved = Math.max(moved, Math.hypot(n[0] - from[0], n[1] - from[1])); if (moved < 7) return;
      const k = (this.dist * 0.39) / this.h; const c1 = Math.cos(this.yaw), s1 = Math.sin(this.yaw), u = -dx * k, v = -dy * k * 1.65; this.at.x += u * c1 + v * s1; this.at.z += -u * s1 + v * c1; this.goal = null; this.bound();
    });
    const up = (e) => { const had = P.delete(e.pointerId); gap = 0; if (!had || P.size || moved >= 7 || e.type === 'pointercancel') return; this.tap(e.clientX, e.clientY); }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    c.addEventListener('wheel', (e) => { e.preventDefault(); this.zoom(e.deltaY > 0 ? 1.08 : 0.93); }, { passive: false });
  }
  zoom(k) { this.dist = Math.max(11, Math.min(108, this.dist * k)); }
  bound() { const [a, b, c, d] = this.land; this.at.x = Math.max(a + 1, Math.min(c - 1, this.at.x)); this.at.z = Math.max(b + 1, Math.min(d + 1, this.at.z)); }
  tap(x, y) {
    // 1.浮いているコイン 2.いちばん手前にあるもの（裏にかくれた猫は選ばない） 3.猫のすぐ近く 4.その場所の建物
    const go = (b) => { const G = this.things.children.find((o) => o.userData.b === b); if (G) G.userData.pop = 0.4; this.on.build(b); }, coin = this.on.coin?.(x, y); if (coin) return go(coin);
    const rc = this.ray(x, y), who = rc.intersectObjects(this.crowd.children.filter((q) => q.userData.f && q.visible), true)[0], hit = rc.intersectObjects(this.things.children, true)[0], meet = (f) => { f.joy = 1.8; if (!f.sit) f.hold = 2.4; this.on.folk(f.id); };
    if (who && (!hit || who.distance < hit.distance + 0.3)) { let q = who.object; while (!q.userData.f) q = q.parent; return meet(q.userData.f); }
    if (hit) { let o = hit.object; while (o && !o.userData.b) o = o.parent; if (o) return go(o.userData.b); }
    const r = this.cv.getBoundingClientRect(), v = new T.Vector3(), near = [...this.folk.values()].filter((f) => f.m).map((f) => { v.copy(f.m.root.position); v.y += 0.5; v.project(this.cam); return [Math.hypot(r.left + ((v.x + 1) / 2) * r.width - x, r.top + ((1 - v.y) / 2) * r.height - y), f]; }).sort((a, b) => a[0] - b[0])[0]; if (near && near[0] < 24) return meet(near[1]);
    const tile = this.tileAt(x, y), b = tile && this.occ.get(this.key(tile[0], tile[1])); if (b) return go(b); this.on.none();
  }
  // 頭の上など、街の中の場所を画面の位置に直す
  head(id) { const f = this.folk.get(id); return f && this.screen(f.x + 0.5 - N / 2, 1.5, f.y + 0.5 - N / 2); }
  hour() { const d = new Date(); return this.clock ?? d.getHours() + d.getMinutes() / 60; }
  sky() {
    const h = this.hour(), K = [[0, '#34467c', '#8f9fe0', 1.75, '#a9b8ff', 1.0], [5, '#5a669c', '#a8a4dc', 1.6, '#cdb8ff', 1.0], [6.5, '#ffc9a8', '#ffd9c4', 1.25, '#ffb27a', 1.7], [9, '#a8e0f2', '#fdfaff', 1.45, '#fff0da', 2.2], [15, '#a8e0f2', '#fdfaff', 1.45, '#ffeccf', 2.2], [17.3, '#ffc39a', '#ffdcc8', 1.45, '#ffb684', 1.8], [18.6, '#7a68aa', '#b8a4e0', 1.55, '#d6a0dc', 1.1], [20, '#34467c', '#8f9fe0', 1.75, '#a9b8ff', 1.0], [24, '#34467c', '#8f9fe0', 1.75, '#a9b8ff', 1.0]]; let i = 0; while (i < K.length - 2 && h >= K[i + 1][0]) i++; const a = K[i], b = K[i + 1], t = (h - a[0]) / (b[0] - a[0]), C = (n) => new T.Color(a[n]).lerp(new T.Color(b[n]), t), L = (n) => a[n] + (b[n] - a[n]) * t;
    const now = [Math.round(h * 20), Math.round(this.yaw * 200), this.sc, this.sw].join(); if (now === this.sky0) return; this.sky0 = now; // 見た目が変わらない間は、影も描き直さない
    this.r.shadowMap.needsUpdate = true; this.scene.background = C(1); this.scene.fog = new T.Fog(C(1), 60, 110); this.fog0 = null; this.hemi.color = C(2); this.hemi.intensity = L(3); this.sun.color = C(4); this.sun.intensity = L(5); const s = Math.max(0.12, Math.min(0.88, (h - 5) / 14)) * Math.PI; { const a = this.yaw + 0.55 - Math.cos(s) * 0.5, [X, Z] = this.sc; this.sun.position.set(X + Math.sin(a) * 30, 22 + Math.sin(s) * 18, Z + Math.cos(a) * 30); this.sun.target.position.set(X, 0, Z); } const n = Math.max(0, Math.min(1, h > 12 ? (h - 17) / 1.6 : (6.6 - h) / 1.4)); this.night = n; glowMat.emissiveIntensity = n * 1.7; glassMat.emissiveIntensity = n * 1.5; const q = C(2).multiplyScalar(0.55 + 0.45 * (1 - n)); this.sea.material.uniforms.tint.value.copy(q); this.mix.uniforms.night.value = n;
  }
  // 影を描く範囲。寄っている時はせまく（くっきり）、引いた時は広く
  shade() { const w = this.dist < 30 ? 13 : this.dist < 52 ? 21 : 34, s = w / 4, X = Math.round(this.at.x / s) * s, Z = Math.round(this.at.z / s) * s; if (this.sc && this.sw === w && this.sc[0] === X && this.sc[1] === Z) return; this.sc = [X, Z]; if (this.sw !== w) { this.sw = w; const c = this.sun.shadow.camera; Object.assign(c, { left: -w, right: w, top: w, bottom: -w }); c.updateProjectionMatrix(); } this.st1 = 0; }
  frame(dt) {
    if (!this.A) { this.fit(); if (!this.A) return; } this.shade(); const t = (this.time += dt); if ((this.st1 = (this.st1 || 0) - dt) <= 0) { this.sky(); this.st1 = 5; }
    this.sea.material.uniforms.t.value = t;
    if (this.goal) { this.at.lerp(this.goal, 1 - Math.exp(-dt * 5)); if (this.at.distanceTo(this.goal) < 0.03) this.goal = null; }
    this.sd = (this.sd ?? this.dist * 1.5) + (this.dist - (this.sd ?? this.dist * 1.5)) * (1 - Math.exp(-dt * 6)); const e = this.sd, A = 0.64, yw = Math.PI / 4 + this.turn * (Math.PI / 2); this.yaw += (yw - this.yaw) * (1 - Math.exp(-dt * 6)); if (Math.abs(yw - this.yaw) > 0.001) this.st1 = Math.min(this.st1, 0.1); this.cam.position.set(this.at.x + Math.sin(this.yaw) * Math.cos(A) * e, Math.sin(A) * e, this.at.z + Math.cos(this.yaw) * Math.cos(A) * e); this.cam.lookAt(this.at.x, 0.4, this.at.z);
    for (const G of this.things.children) if (G.userData.pop > 0) { G.userData.pop -= dt; const k = Math.max(0, G.userData.pop) / 0.4, s = Math.sin((1 - k) * 12) * k * 0.13; G.scale.set(1 - s * 0.5, 1 + s, 1 - s * 0.5); }
    this.split(this.things.children.some((G) => G.userData.pop > 0));
    for (const [G, d, k] of this.live) { const p = G.position; if (d.wheel) spin(G, t * 0.16); if (k === 'power') G.traverse((o) => { if (o.name === 'rotor') o.rotation.z = -t * (1.1 + o.position.x * 0.05); }); if (k === 'factory' && Math.random() < dt * 2) this.spark('smoke', p.x - 1.6, 1.95, p.z - 2.2, [0.12, 0.5, 0], 2.4, 1.1); if (k === 'jam' && Math.random() < dt * 2) this.spark('smoke', p.x - 1.9 + Math.floor(Math.random() * 3) * 0.7, 1.05, p.z - 2.05, [0.04, 0.4, 0], 1.6, 0.6); if (d.fountain && Math.random() < dt * 34) { const a = Math.random() * 6.28; this.spark('drop', p.x, 1.35, p.z, [Math.cos(a) * 0.85, 2.3, Math.sin(a) * 0.85], 0.85); } if (k === 'bath' && Math.random() < dt * 5) this.spark('smoke', p.x - 0.4 + (Math.random() - 0.5) * 3.6, 0.6, p.z - 1.2 + (Math.random() - 0.5) * 1.8, [0.05, 0.4, 0], 2.2, 0.8); if (k === 'ramen' && Math.random() < dt * 2) this.spark('smoke', p.x - 1.8 + Math.floor(Math.random() * 3) * 0.8, 1.15, p.z - 2.0, [0.05, 0.45, 0], 1.7, 0.7); if (k === 'sakura' && Math.random() < dt * 0.9) this.spark('petal', p.x + Math.random() - 0.5, 1.4, p.z + Math.random() - 0.5, [0.35, -0.3, 0.1], 3.4, 0.9); }
    if (this.night > 0.5 && Math.random() < dt * 3) this.spark('fly', this.at.x + (Math.random() - 0.5) * 26, 0.4 + Math.random(), this.at.z + (Math.random() - 0.5) * 26, [0.2, 0.1, 0], 3, 0.8);
    this.drift(dt, t);
    const dark = this.night > 0.01; if (this.lights[0].visible !== dark) for (const l of this.lights) l.visible = dark;
    if (dark && (this.lk1 = (this.lk1 || 0) - dt) <= 0) { this.lk1 = 0.3; const near = this.lamps.map((p) => [Math.hypot(p[0] - this.at.x, p[2] - this.at.z), p]).sort((a, b) => a[0] - b[0]); this.lights.forEach((l, i) => { const p = near[i]?.[1]; l.intensity = p ? this.night * 2.6 : 0; if (p) l.position.set(...p); }); }
    this.busy1 = 0; this.ft2 = (this.ft2 || 0) - dt; let made = 0; if ((this.ft = (this.ft || 0) - dt) <= 0) { this.ft = 0.6; if (this.wear) this.fill(false); }
    for (const f of this.folk.values()) {
      f.t += dt; f.joy -= dt; f.hold = (f.hold || 0) - dt; let go = false;
      if (f.path.length && f.hold <= 0) { const [X, Y] = f.path[0], dx = X - f.x, dy = Y - f.y, l = Math.hypot(dx, dy), v = dt * 1.15; if (l <= v) { f.x = X; f.y = Y; f.path.shift(); if (!f.path.length) this.arrive(f); } else { f.x += (dx / l) * v; f.y += (dy / l) * v; f.go = Math.atan2(dx, dy); } go = true; } else if (!f.path.length && (f.wait -= dt) <= 0) { if (f.act) this.arrive(f); else this.plan(f); }
      const joy = f.joy > 0, sit = f.sit || 0, pose = f.pose, lie = pose === 'lie', soak = pose === 'soak', work = pose === 'work', at = f.act?.b, home = at && INSIDE[at.k] && this.occ.get(this.key(Math.round(f.x), Math.round(f.y))) === at ? F : 0, lively = pose && !joy && (at.k === 'stage' || at.k === 'run'), ez = (k, v, s = 9) => (f[k] = (f[k] ?? v) + (v - (f[k] ?? v)) * (1 - Math.exp(-dt * s))), ph = f.t * 9.5, sw = go ? Math.sin(ph) : 0, hop = sit ? 0 : lively ? Math.abs(Math.sin(f.t * 6 + f.side)) * 0.14 : joy ? Math.abs(Math.sin(f.t * 9)) * 0.28 : go ? Math.abs(sw) * 0.035 : 0; f.side ??= Math.random() < 0.5 ? -1 : 1;
      const want = joy && !sit && !work ? this.yaw : go ? f.go : (f.face ?? this.yaw + f.side * 0.55), da = Math.atan2(Math.sin(want - f.a), Math.cos(want - f.a)); f.a += da * (1 - Math.exp(-dt * 8));
      { const p = (this.v4 ??= new T.Vector3()).set(f.x + 0.5 - N / 2, 0.7, f.y + 0.5 - N / 2), on = (p.project(this.cam), Math.abs(p.x) < 1.25 && Math.abs(p.y) < 1.25); f.on = on; if (on && !f.m && made++ < 2) this.dressUp(f); if (f.m) { f.m.root.visible = on; if (!on) f.m.root.position.set(f.x + 0.5 - N / 2, 0, f.y + 0.5 - N / 2); } if (!on || !f.m) { if (f.s) f.s.visible = false; if (f.pin) f.pin.visible = false; continue; } } const { m } = f; // 画面の外の住民は、歩くだけで描かない
      const q = lie && !joy ? 1 : joy || soak || lively || (sit && ['cup', 'bowl', 'pop'].includes(f.has) && f.t % 7 > 4.6) ? 2 : f.t % 3.4 < 0.13 ? 1 : 0; m.eye.set(q === 1 ? 0.5 : 0, q === 2 ? -TILE / AH : 0); const X = f.x + 0.5 - N / 2, Z = f.y + 0.5 - N / 2, born = (f.born = Math.min(1, (f.born ?? 1) + dt * 4)), z = (f.id === 'mocha' ? 1.06 : 0.92) * (f.guest ? 0.35 + 0.65 * born : 1), b = Math.sin(f.t * 2.6) * 0.012, sy = ez('sy', soak ? -0.17 : lie ? sit + 0.15 * z : sit ? sit - 0.17 * z : home, 10), ly = ez('ly', lie ? 1 : 0, 7); m.root.position.set(X, hop + sy, Z); m.root.rotation.y = f.a; m.root.scale.set(z * (1 - b), z * (1 + b), z * (1 - b)); m.G.rotation.set(go ? 0.06 : -ly * 1.5, 0, go ? Math.sin(ph) * 0.04 : 0);
      const look = Math.max(-0.9, Math.min(0.9, Math.atan2(Math.sin(this.yaw - f.a), Math.cos(this.yaw - f.a)))) * (go ? 0.4 : 0.75), sip = sit && ['cup', 'bowl', 'pop'].includes(f.has) ? Math.max(0, Math.sin(f.t * 0.9)) ** 3 : 0, leg = ez('lg', sit && !lie && !soak ? 1 : 0, 9), busy = work || pose === 'type' || (pose === 'stand' && at.k === 'arcade'); m.H.rotation.set(-0.24 + (pose === 'stand' && home ? 0.12 : 0) + ly * 0.2 - sip * 0.12, ez('look', lie ? 0.25 : look, 6), joy ? Math.sin(f.t * 9) * 0.1 : 0);
      m.legs.forEach((e, n) => { e.rotation.x = (n ? -sw : sw) * 0.62 - leg * 1.4; }); m.arms.forEach((e, n) => { const r = n === 1, c = f.has && r; e.rotation.x = ez('ar' + n, joy || (lively && at.k === 'stage') ? -2.5 : lie ? -0.15 : c ? (['cup', 'bowl', 'pop'].includes(f.has) ? -1.05 - sip * 0.95 : -0.95) : busy ? -1.0 : sit ? -0.55 : 0, 10) + (busy && !joy ? Math.sin(f.t * 8 + n * 2.6) * 0.28 : c || joy ? 0 : (n ? sw : -sw) * 0.55); e.rotation.z = (n ? 1 : -1) * (joy || (lively && at.k === 'stage') ? 0.45 + Math.sin(f.t * 15) * 0.2 : c ? -0.25 : 0.24); });
      m.tail.rotation.set(lie ? 0.9 : sit ? -0.9 : -0.55, 0, Math.sin(f.t * (joy ? 14 : 2.6)) * 0.35); m.ears.forEach((e, n) => { e.rotation.x = f.t % 5 < 0.2 && n ? Math.sin(f.t * 40) * 0.12 : 0; });
      if (f.item !== f.has) { f.item = f.has; f.hg?.parent?.remove(f.hg); f.hg = null; if (f.has) { f.hg = new T.Group(); f.hg.position.set(0, -0.25, 0.02); f.hg.add(...HOLD[f.has](part)); m.arms[1].add(f.hg); } } if (f.hg) f.hg.rotation.x = -m.arms[1].rotation.x;
      f.s.position.set(X, home + 0.045, Z); f.s.visible = !sit; f.s.scale.setScalar(z * 0.8 * (1 - hop));
      if ((f.ck = (f.ck ?? Math.random()) - dt) <= 0) { f.ck = 0.25; f.hid = !sit && !f.act?.sat && !this.seen(f.x, f.y); } const pv = f.guest ? 0 : ez('pv', f.hid ? 1 : 0, 9); if (pv > 0.02 && !f.pin) { f.pin = this.badge(f.id, this.wear[f.id]); this.scene.add(f.pin); } if (f.pin) f.pin.visible = pv > 0.02; if (f.pin?.visible) { f.pin.position.set(X, 2.0 + Math.sin(f.t * 2.4) * 0.05, Z); f.pin.quaternion.copy(this.cam.quaternion); f.pin.scale.setScalar(pv * Math.max(0.95, this.sd * 0.03)); }
    }
    if (this.fog0 !== this.sd && this.scene.fog) { this.fog0 = this.sd; this.scene.fog.near = this.sd + 26; this.scene.fog.far = this.sd + 96; }
    this.draw();
  }
}
const discard = (m) => { m.root.traverse((o) => { if (o.isMesh && (o.material === paintMat || o.material === hairMat)) o.geometry.dispose(); }); m.maps.forEach((q) => q.dispose()); };
// 部品ひとつを写真にする（お話の顔に使う）
export const snapshot = (G, S, cam) => { picture('tree'); const c = document.createElement('canvas'), k = new T.PerspectiveCamera(20, 1, 0.1, 60); c.width = c.height = S; k.position.set(...cam[0]); k.lookAt(...cam[1]); snap.r.setSize(S, S); snap.s.add(G); snap.r.render(snap.s, k); snap.s.remove(G); c.getContext('2d').drawImage(snap.r.domElement, 0, 0, S, S); return c; };
export { Kit, toon, tex, cv, setup, pet3, part, fuse, discard };
