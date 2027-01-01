// へや：かべ・ゆか・家具と、集めた友達。家具は指で動かせる
import { Pet, INK } from './art.js';
export const PALS = {
  tora: { name: 'ちゃちゃ' }, shiro: { name: 'もち' }, blue: { name: 'ソラ' }, kuro: { name: 'くろまめ' },
  kiji: { name: 'きなこ' }, siam: { name: 'ミルク' }, sabi: { name: 'カカオ' }, momo: { name: 'さくら' }, mint: { name: 'ミント' }, gin: { name: 'ギン' }, hachi: { name: 'ハチ' }, yuzu: { name: 'ゆず' }, anko: { name: 'あんこ' },
  mame: { name: 'まめ', dog: 1 }, koron: { name: 'ころん', dog: 1 }, moco: { name: 'モコ', dog: 1 }, yuki: { name: 'ゆき', dog: 1 }, buchi: { name: 'ぶち', dog: 1 }, goma: { name: 'ゴマ', dog: 1 },
  maro: { name: 'まろ' }, yuge: { name: 'ゆげ' }, lila: { name: 'リラ' }, pico: { name: 'ピコ' }, hina: { name: 'ひな' }, melo: { name: 'メロ' }, popo: { name: 'ポポ' }, kururi: { name: 'くるり' }, taiga: { name: 'たいが' }, neji: { name: 'ねじ' }, dango: { name: 'だんご' }, kaze: { name: 'かぜまる' }, kogane: { name: 'こがね' }, ebi: { name: 'エビ' }, hotaru: { name: 'ほたる' }, nami: { name: 'なみ' }, bell: { name: 'ベル' }, mou: { name: 'モウ' }, mimoza: { name: 'ミモザ' }, ichigo: { name: 'いちご' }, ramune: { name: 'ラムネ' }, rin: { name: 'リン' }, chiffon: { name: 'シフォン' }, aoi: { name: 'あおい' }, ouji: { name: 'おうじ' }, luna: { name: 'ルナ' }, ten: { name: 'てん' },
};
const P = (g, f, fn, s = INK, w = 0.05) => { g.beginPath(); fn(g); if (f) { g.fillStyle = f; g.fill(); } if (s) { g.strokeStyle = s; g.lineWidth = w; g.stroke(); } };
const R = (g, f, x, y, w, h, r = 0.1, s = INK, l = 0.05) => P(g, f, () => g.roundRect(x, y, w, h, r), s, l);
const O = (g, f, x, y, a, b, s = INK, l = 0.05) => P(g, f, () => g.ellipse(x, y, a, b, 0, 0, 7), s, l);
const L = (g, c, w, ...p) => P(g, null, () => p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)), c, w);
export const WALL = {
  cream: { name: 'クリーム', price: 0, c: '#fff3dc' }, sky: { name: 'そらいろ', price: 150, c: '#cdeaf7', p: (g, x, y) => { O(g, '#fff', x, y, 0.2, 0.09, null); O(g, '#fff', x - 0.05, y - 0.08, 0.1, 0.09, null); } },
  pink: { name: 'ハート', price: 200, c: '#ffe1e7', p: (g, x, y) => P(g, '#ffb9c6', () => { g.moveTo(x, y + 0.12); g.bezierCurveTo(x - 0.24, y - 0.04, x - 0.1, y - 0.18, x, y - 0.06); g.bezierCurveTo(x + 0.1, y - 0.18, x + 0.24, y - 0.04, x, y + 0.12); }, null) },
  mint: { name: 'しましま', price: 250, c: '#dcf3e6', stripe: '#c4e8d4' }, night: { name: 'ほしぞら', price: 400, c: '#5a6393', p: (g, x, y) => P(g, '#ffe58a', () => { for (let i = 0; i < 10; i++) { const a = i * 0.628 - 1.57, r = i % 2 ? 0.05 : 0.11; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); }, null) },
};
export const FLOOR = { wood: { name: 'もくめ', price: 0, c: '#e9bf8b', l: '#d3a46b' }, white: { name: 'しろい木', price: 150, c: '#f3e8d8', l: '#dccab0' }, tatami: { name: 'たたみ', price: 250, c: '#cfd79a', l: '#a9b56c', t: 1 }, check: { name: 'チェック', price: 300, c: '#ffd9df', l: '#fff6f2', k: 1 } };
// at は置き始めの場所（横, 縦）。wall:1 はかべに掛けるもの
const plain = (g) => { R(g, '#d9a878', -0.6, -0.9, 1.2, 0.9, 0.12); O(g, '#fff0cf', 0, -0.45, 0.26, 0.26, null); }; // 3Dが使えない時の、かわりの絵
export const GOODS = {
  window: { name: 'まど', price: 0, wall: 1, at: [0.24, 0.42], draw: (g) => { R(g, '#fffaf1', -0.85, -0.75, 1.7, 1.5, 0.14); P(g, '#a8def3', () => g.roundRect(-0.7, -0.6, 1.4, 1.2, 0.06)); O(g, '#fff', 0.2, 0.1, 0.3, 0.1, null); O(g, '#fff', 0.12, 0.02, 0.16, 0.13, null); L(g, INK, 0.05, [0, -0.6], [0, 0.6]); L(g, INK, 0.05, [-0.7, 0], [0.7, 0]); for (const k of [-1, 1]) P(g, '#ffc2cc', () => { g.moveTo(k * 0.9, -0.8); g.lineTo(k * 0.35, -0.8); g.quadraticCurveTo(k * 0.45, -0.1, k * 0.86, 0.3); g.closePath(); }); } },
  rug: { name: 'まるいラグ', price: 100, at: [0.5, 0.6], flat: 1, draw: (g) => { O(g, '#ffd6dd', 0, 0, 1.7, 0.6); O(g, null, 0, 0, 1.4, 0.46, '#fff', 0.07); O(g, '#ffb7c4', 0, 0.02, 0.26, 0.12, null); for (const [x, y] of [[-0.3, -0.14], [-0.1, -0.22], [0.1, -0.22], [0.3, -0.14]]) O(g, '#ffb7c4', x, y, 0.09, 0.06, null); } },
  bed: { name: 'ふかふかベッド', price: 180, at: [0.82, 0.55], draw: (g) => { O(g, '#8cc4ea', 0, -0.3, 1.05, 0.42); O(g, '#fffaf1', 0, -0.36, 0.78, 0.26); P(g, '#8cc4ea', () => { g.moveTo(-1.05, -0.32); g.bezierCurveTo(-1.05, 0.12, 1.05, 0.12, 1.05, -0.32); g.quadraticCurveTo(0, 0.06, -1.05, -0.32); }); } },
  tower: { name: 'キャットタワー', price: 350, at: [0.13, 0.28], draw: (g) => { R(g, '#e8c79a', -0.75, -0.14, 1.5, 0.14); for (const [x, h] of [[-0.45, -1.2], [0.42, -2.2]]) { R(g, '#f3dfbb', x - 0.13, h, 0.26, -h - 0.12, 0.04); for (let y = h + 0.16; y < -0.2; y += 0.16) L(g, '#d2ae78', 0.04, [x - 0.12, y], [x + 0.12, y - 0.04]); } R(g, '#ffb9c6', -0.85, -1.32, 0.95, 0.15, 0.07); R(g, '#ffb9c6', -0.1, -2.32, 1.0, 0.15, 0.07); L(g, INK, 0.035, [-0.72, -1.18], [-0.72, -0.82]); O(g, '#ffe066', -0.72, -0.74, 0.1, 0.1); } },
  plant: { name: 'かんようしょくぶつ', price: 120, at: [0.93, 0.2], draw: (g) => { for (const [a, l] of [[-0.9, 0.75], [-0.45, 1.05], [0, 1.2], [0.45, 1.05], [0.9, 0.75]]) { g.save(); g.translate(0, -0.55); g.rotate(a); P(g, '#7ec98a', () => { g.moveTo(0, 0); g.bezierCurveTo(-0.3, -l * 0.4, -0.16, -l * 0.9, 0, -l); g.bezierCurveTo(0.16, -l * 0.9, 0.3, -l * 0.4, 0, 0); }); g.restore(); } P(g, '#f2a479', () => { g.moveTo(-0.38, -0.6); g.lineTo(0.38, -0.6); g.lineTo(0.27, 0); g.lineTo(-0.27, 0); g.closePath(); }); R(g, '#f7b78f', -0.43, -0.68, 0.86, 0.18, 0.05); } },
  scratch: { name: 'つめとぎ', price: 90, at: [0.3, 0.9], draw: (g) => { P(g, '#e8b980', () => { g.moveTo(-0.7, 0); g.lineTo(-0.55, -0.3); g.lineTo(0.55, -0.3); g.lineTo(0.7, 0); g.closePath(); }); for (let i = -3; i < 4; i++) L(g, '#c98f55', 0.04, [i * 0.16, -0.26], [i * 0.19, -0.05]); } },
  ball: { name: 'けいとだま', price: 70, at: [0.66, 0.92], draw: (g) => { L(g, '#e4607a', 0.06, [0.2, -0.05], [0.55, -0.02], [0.7, -0.12]); O(g, '#ff9fb0', 0, -0.28, 0.3, 0.28); g.save(); g.beginPath(); g.arc(0, -0.28, 0.27, 0, 7); g.clip(); for (let i = 0; i < 4; i++) O(g, null, -0.3, -0.5, 0.18 + i * 0.12, 0.18 + i * 0.12, '#e4607a', 0.035); g.restore(); } },
  lamp: { name: 'ランプ', price: 160, at: [0.72, 0.12], draw: (g) => { g.save(); g.globalAlpha = 0.3; O(g, '#fff0a8', 0, -1.55, 0.95, 0.8, null); g.restore(); L(g, INK, 0.12, [0, -1.4], [0, -0.05]); O(g, '#f3dfbb', 0, -0.06, 0.34, 0.11); P(g, '#ffe58a', () => { g.moveTo(-0.28, -1.95); g.lineTo(0.28, -1.95); g.lineTo(0.5, -1.35); g.lineTo(-0.5, -1.35); g.closePath(); }); } },
  kotatsu: { name: 'こたつ', price: 420, at: [0.5, 0.42], draw: (g) => { P(g, '#f0808f', () => { g.moveTo(-0.95, -0.72); g.lineTo(0.95, -0.72); g.quadraticCurveTo(1.2, -0.2, 1.45, 0); g.quadraticCurveTo(0, 0.18, -1.45, 0); g.quadraticCurveTo(-1.2, -0.2, -0.95, -0.72); }); for (const [x, y] of [[-0.8, -0.22], [-0.3, -0.12], [0.3, -0.12], [0.8, -0.22], [0, -0.38], [-0.55, -0.45], [0.55, -0.45]]) O(g, '#ffe3e8', x, y, 0.07, 0.07, null); R(g, '#d99b58', -1.08, -0.9, 2.16, 0.2, 0.08); O(g, '#ffa23f', 0.1, -1.02, 0.17, 0.14); O(g, '#ffa23f', -0.2, -1.0, 0.17, 0.14); L(g, '#5aa860', 0.05, [0.1, -1.16], [0.16, -1.2]); } },
  shelf: { name: 'ほんだな', price: 300, at: [0.36, 0.08], draw: (g) => { R(g, '#d7a568', -0.7, -1.7, 1.4, 1.7, 0.07); for (const y of [-1.58, -1.05, -0.52]) { P(g, '#b5814a', () => g.rect(-0.6, y, 1.2, 0.42), INK, 0.035); ['#ff8597', '#ffce4a', '#62b4f3', '#6fcb80', '#ad87ea', '#fffaf1'].forEach((c, i) => { if ((i + Math.round(y * 9)) % 5) R(g, c, -0.55 + i * 0.18, y + 0.06, 0.15, 0.35, 0.02, INK, 0.03); }); } } },
  tank: { name: 'すいそう', price: 380, at: [0.18, 0.78], draw: (g) => { R(g, '#c99a6a', -0.8, -0.36, 1.6, 0.36, 0.06); R(g, '#bfe8f7', -0.75, -1.2, 1.5, 0.86, 0.08); O(g, '#f6dfae', 0, -0.4, 0.68, 0.07, null); L(g, '#6fbf7c', 0.07, [-0.5, -0.42], [-0.45, -0.65], [-0.53, -0.85]); for (const [x, y, c] of [[0.1, -0.86, '#ff9d7e'], [-0.18, -0.66, '#ffce4a'], [0.45, -0.64, '#ff8597']]) { O(g, c, x, y, 0.12, 0.075, INK, 0.03); P(g, c, () => { g.moveTo(x + 0.1, y); g.lineTo(x + 0.22, y - 0.08); g.lineTo(x + 0.22, y + 0.08); g.closePath(); }, INK, 0.03); } } },
  clock: { name: 'とけい', price: 110, wall: 1, at: [0.56, 0.3], draw: (g) => { for (const k of [-1, 1]) P(g, '#ffe066', () => { g.moveTo(k * 0.34, -0.22); g.lineTo(k * 0.36, -0.58); g.lineTo(k * 0.08, -0.4); g.closePath(); }); O(g, '#ffe066', 0, 0, 0.44, 0.44); O(g, '#fffaf1', 0, 0, 0.32, 0.32, INK, 0.035); const d = new Date(), h = (d.getHours() + d.getMinutes() / 60) * 0.5236, m = d.getMinutes() * 0.10472; L(g, INK, 0.05, [0, 0], [Math.sin(h) * 0.16, -Math.cos(h) * 0.16]); L(g, INK, 0.035, [0, 0], [Math.sin(m) * 0.25, -Math.cos(m) * 0.25]); } },
  art: { name: 'おさかなの絵', price: 140, wall: 1, at: [0.8, 0.4], draw: (g) => { R(g, '#d99b58', -0.62, -0.45, 1.24, 0.9, 0.05); R(g, '#e6f5fb', -0.5, -0.33, 1.0, 0.66, 0.02, INK, 0.035); P(g, '#ff9d7e', () => { g.moveTo(-0.32, 0.02); g.bezierCurveTo(-0.2, -0.22, 0.06, -0.2, 0.15, 0); g.lineTo(0.34, -0.15); g.lineTo(0.32, 0.18); g.lineTo(0.15, 0.04); g.bezierCurveTo(0.04, 0.22, -0.2, 0.22, -0.32, 0.02); }, INK, 0.035); } },
  garland: { name: 'はたかざり', price: 170, wall: 1, at: [0.5, 0.08], draw: (g) => { P(g, null, () => { g.moveTo(-2.4, -0.1); g.quadraticCurveTo(0, 0.55, 2.4, -0.1); }, INK, 0.045); ['#ff8597', '#ffce4a', '#62b4f3', '#6fcb80', '#ad87ea', '#ff8597', '#ffce4a'].forEach((c, i) => { const t = (i + 0.7) / 7.4, x = -2.4 + 4.8 * t, y = -0.1 + 1.3 * t * (1 - t); P(g, c, () => { g.moveTo(x - 0.2, y - 0.03); g.lineTo(x + 0.2, y - 0.03); g.lineTo(x, y + 0.36); g.closePath(); }, INK, 0.04); }); } },
  // ---- 3Dだけの家具。grade 1=ふつう 2=いいもの 3=高級 0=お話でもらう（絵は3Dから撮る） ----
  cushion: { name: 'まるクッション', price: 80, grade: 1, at: [0.149, 0.897], v3: 1, draw: plain },
  beans: { name: 'ビーズソファ', price: 260, grade: 1, at: [0.256, 0.94], v3: 1, draw: plain },
  flowers: { name: '花びんの台', price: 130, grade: 1, at: [0.019, 0.514], v3: 1, draw: plain },
  radio: { name: 'ラジカセ', price: 240, grade: 1, at: [0.05, 0.457], v3: 1, draw: plain },
  globe: { name: 'ちきゅうぎ', price: 280, grade: 1, at: [0.385, 0.202], v3: 1, draw: plain },
  toys: { name: 'おもちゃ箱', price: 220, grade: 1, at: [0.454, 0.954], v3: 1, draw: plain },
  wreath: { name: 'お花のリース', price: 150, grade: 1, wall: 1, at: [0.33, 0.45], v3: 1, draw: plain },
  rack: { name: 'かざり棚', price: 200, grade: 1, wall: 1, at: [0.18, 0.35], v3: 1, draw: plain },
  rocking: { name: 'ゆらゆらチェア', price: 1500, grade: 2, at: [0.164, 0.543], v3: 1, draw: plain },
  dresser: { name: 'ドレッサー', price: 1800, grade: 2, at: [0.347, 0.259], v3: 1, draw: plain },
  scope: { name: 'ぼうえんきょう', price: 2200, grade: 2, at: [0.073, 0.968], v3: 1, draw: plain },
  steps: { name: 'キャットウォーク', price: 2400, grade: 2, wall: 1, at: [0.2, 0.2], v3: 1, draw: plain },
  piano: { name: 'アップライトピアノ', price: 2600, grade: 2, at: [0.332, 0.479], v3: 1, draw: plain },
  bigrug: { name: 'ペルシャじゅうたん', price: 2800, grade: 2, flat: 1, at: [0.302, 0.741], v3: 1, draw: plain },
  juke: { name: 'ジュークボックス', price: 3200, grade: 2, at: [0.515, 0.457], v3: 1, draw: plain },
  hearth: { name: 'レンガのだんろ', price: 3800, grade: 2, at: [0.149, 0.457], v3: 1, draw: plain },
  bigtower: { name: '大きな木のタワー', price: 4200, grade: 2, at: [0.546, 0.585], v3: 1, draw: plain },
  portrait: { name: 'もちゃの肖像画', price: 9000, grade: 3, wall: 1, at: [0.42, 0.45], v3: 1, draw: plain },
  antique: { name: '大きな古時計', price: 11000, grade: 3, at: [0.576, 0.45], v3: 1, draw: plain },
  grand: { name: 'グランドピアノ', price: 12000, grade: 3, at: [0.21, 0.557], v3: 1, draw: plain },
  falls: { name: 'おへやの滝', price: 14000, grade: 3, at: [0.424, 0.514], v3: 1, draw: plain },
  canopy: { name: 'お姫さまベッド', price: 16000, grade: 3, at: [0.149, 0.84], v3: 1, draw: plain },
  crystal: { name: 'クリスタルランプ', price: 18000, grade: 3, at: [0.592, 0.656], v3: 1, draw: plain },
  bigtank: { name: '大水槽', price: 20000, grade: 3, at: [0.317, 0.472], v3: 1, draw: plain },
  throne: { name: '王さまのいす', price: 22000, grade: 3, at: [0.317, 0.585], v3: 1, draw: plain },
  carousel: { name: 'メリーゴーランド', price: 26000, grade: 3, at: [0.271, 0.727], v3: 1, draw: plain },
  goldcat: { name: '金のもちゃ像', price: 32000, grade: 3, at: [0.569, 0.528], v3: 1, draw: plain },
  carrier: { name: '思い出のキャリー', price: 0, grade: 0, gift: 1, at: [0.073, 0.855], v3: 1, draw: plain },
  memory: { name: 'ふたりの写真', price: 0, grade: 0, gift: 1, wall: 1, at: [0.3, 0.4], v3: 1, draw: plain },
  starlamp: { name: 'ながれ星のランプ', price: 0, grade: 0, gift: 1, at: [0.408, 0.883], v3: 1, draw: plain },
};
// 前の1部屋の時の置き場所を、広いリビング（手前）の中へうつす
const move = (k, [x, y]) => (GOODS[k]?.wall ? [0.5 + (x - 0.5) * 0.883, y] : [0.5 + ((x - 0.5) * 6.5 * 1.22) / 10.1, ((-2.15 + y * 4.3) * 1.05 + 2.75 + 5.05) / 10.1]).map((v) => +v.toFixed(3));
// 11×11 の間取りから、14×15（ろうかと玄関つき）の同じ部屋へうつす。ソファと重なる時は左へ
const move2 = (k, [u, v]) => { if (GOODS[k]?.wall) return [u, v]; let x = (u - 0.5) * 10.1, z = -5.05 + v * 10.1; if (z < -0.9) { x += x < -0.7 ? -1.3 : 1.3; z -= 2; } else { x = -6.2 + (x + 5.05) * 0.85; z = -0.8 + (z + 0.9) * 1.27; if (x > 0.9 && z > 1.4) x = 0.9; } return [x / 13.1 + 0.5, (z + 7.05) / 14.1].map((n) => +n.toFixed(3)); };
// おふろ場ができて動いたソファ・ろうかと、家具が重ならないように
const move3 = (k, [u, v]) => { if (GOODS[k]?.wall) return [u, v]; let x = (u - 0.5) * 13.1, z = v * 14.1 - 7.05; if (x > 1.1 && x < 3.5 && z > 2.9) x = 1.1; if (x >= 3.5 && z > -1.6 && z < 2.3) { x = 5.6; z = 2.8; } return [x / 13.1 + 0.5, (z + 7.05) / 14.1].map((n) => +n.toFixed(3)); };
const each = (r, f) => { r.items = Object.fromEntries(Object.entries(r.items).map(([k, v]) => [k, f(k, v)])); r.owner = f('owner', r.owner); };
export const widen = (r) => { if (r.ldk === 3) return false; if (!r.ldk) each(r, move); if (r.ldk !== 2) each(r, move2); each(r, move3); r.ldk = 3; return true; };
for (const k in GOODS) { GOODS[k].grade ??= 1; if (!GOODS[k].v3) GOODS[k].at = move3(k, move2(k, move(k, GOODS[k].at))); }
export const thumb = (kind, id) => { // 一覧に出す小さな絵
  const c = document.createElement('canvas'); c.width = c.height = 150; const g = c.getContext('2d'); g.lineCap = g.lineJoin = 'round';
  if (kind === 'wall') { const w = WALL[id]; g.scale(75, 75); g.save(); g.beginPath(); g.roundRect(0.15, 0.15, 1.7, 1.7, 0.3); g.clip(); paint(g, w, 2, 2, 0.6); g.restore(); R(g, null, 0.15, 0.15, 1.7, 1.7, 0.3, INK, 0.06); }
  else if (kind === 'floor') { g.scale(75, 75); g.save(); g.beginPath(); g.roundRect(0.15, 0.15, 1.7, 1.7, 0.3); g.clip(); g.translate(0, 0); ground(g, FLOOR[id], 2, 2); g.restore(); R(g, null, 0.15, 0.15, 1.7, 1.7, 0.3, INK, 0.06); }
  else { const d = GOODS[id], box = { rug: [1.8, 0], bed: [1.15, -0.3], tower: [1.25, -1.15], plant: [0.95, -0.9], lamp: [1.05, -1.1], kotatsu: [1.5, -0.5], shelf: [0.95, -0.85], tank: [0.9, -0.6], garland: [2.5, 0.2], window: [1, 0] }[id] || [0.75, d.wall ? 0 : -0.22], k = 70 / box[0]; g.translate(75, 75); g.scale(k, k); g.translate(0, -box[1]); d.draw(g); }
  return c;
};
export const paint = (g, w, W, H, step = 1.1) => { g.fillStyle = w.c; g.fillRect(0, 0, W, H); if (w.stripe) { g.fillStyle = w.stripe; for (let x = 0; x < W; x += 0.8) g.fillRect(x, 0, 0.4, H); } if (w.p) for (let j = 0, y = step * 0.45; y < H + 0.2; y += step * 0.75, j++) for (let x = (j % 2) * step * 0.5 + step * 0.3; x < W + 0.2; x += step) w.p(g, x, y); };
export const ground = (g, f, W, H) => { g.fillStyle = f.c; g.fillRect(0, 0, W, H); if (f.k) { g.fillStyle = f.l; for (let j = 0; j * 0.5 < H; j++) for (let i = j % 2; i * 0.7 < W; i += 2) g.fillRect(i * 0.7, j * 0.5, 0.7, 0.5); } else { g.strokeStyle = f.l; g.lineWidth = f.t ? 0.07 : 0.04; for (let y = 0.45, j = 0; y < H; y += f.t ? 0.95 : 0.45, j++) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); for (let x = (j % 2) * 1.1 + 0.6; x < W; x += 2.2) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - (f.t ? 0.95 : 0.45)); g.stroke(); } } } };
const HORIZON = 0.56;
export class Room {
  constructor(cv) { this.cv = cv; this.g = cv.getContext('2d'); this.cats = new Map(); this.hold = null; cv.addEventListener('pointerdown', (e) => this.down(e)); cv.addEventListener('pointermove', (e) => this.move(e)); for (const k of ['pointerup', 'pointercancel']) cv.addEventListener(k, () => this.up()); }
  fit() { const r = this.cv.getBoundingClientRect(); if (!r.width) return; this.d = Math.min(2, devicePixelRatio || 1); this.w = r.width; this.h = r.height; this.cv.width = r.width * this.d; this.cv.height = r.height * this.d; this.u = Math.min(r.width / 7.4, r.height / 6.2); }
  cheer(id) { const c = this.cats.get(id); c?.p.set('cheer', 2); c?.p.kick(1.5); }
  // ids はもちゃと友達、wear は猫ごとの服
  sync(ids, wear, state) { this.state = state; for (const k of [...this.cats.keys()]) if (!ids.includes(k)) this.cats.delete(k); ids.forEach((id, i) => { let c = this.cats.get(id); if (!c) { c = { p: new Pet(id, i + 1), x: id === 'mocha' ? 0.5 : 0.12 + ((i * 0.37) % 0.78), y: id === 'mocha' ? 0.72 : 0.25 + ((i * 0.29) % 0.65), wait: 1 + i * 0.7, f: 1 }; c.tx = c.x; c.ty = c.y; this.cats.set(id, c); } c.p.wear = wear[id]; }); }
  pos(id) { const d = GOODS[id], [x, y] = this.state.items[id], H = this.h * HORIZON; return [x * this.w, d.wall ? y * H : H + 6 + y * (this.h - H - 12)]; }
  ev(e) { const r = this.cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  down(e) {
    const [x, y] = this.ev(e), u = this.u; let hit = null;
    for (const [id, c] of [...this.cats].sort((a, b) => b[1].y - a[1].y)) { const [X, Y] = this.at(c), s = this.size(id); if (Math.abs(x - X) < s * 1.1 && y < Y + 6 && y > Y - s * 2) { c.p.set('cheer', 1.4); c.p.kick(1.4); this.onCat?.(id); hit = 1; break; } }
    if (hit) return;
    for (const id of Object.keys(this.state.items).sort((a, b) => this.pos(b)[1] - this.pos(a)[1] + (GOODS[a].flat ? 1e4 : 0) - (GOODS[b].flat ? 1e4 : 0))) { const [X, Y] = this.pos(id), d = GOODS[id], up = d.wall || d.flat ? 0.55 : 1.1; if (Math.abs(x - X) < u * (d.flat ? 1.5 : 0.85) && Math.abs(y - (Y - (d.wall || d.flat ? 0 : u * 0.7))) < u * up) { this.hold = { id, dx: X - x, dy: Y - y }; try { this.cv.setPointerCapture(e.pointerId); } catch { /* 済み */ } break; } }
  }
  move(e) { if (!this.hold) return; const [x, y] = this.ev(e), d = GOODS[this.hold.id], H = this.h * HORIZON, c = (v) => Math.max(0.02, Math.min(0.98, v)), X = x + this.hold.dx, Y = y + this.hold.dy; this.state.items[this.hold.id] = [c(X / this.w), c(d.wall ? Y / H : (Y - H - 6) / (this.h - H - 12))].map((v) => +v.toFixed(3)); }
  up() { if (this.hold) this.onMove?.(); this.hold = null; }
  at(c) { const H = this.h * HORIZON; return [c.x * this.w, H + 14 + c.y * (this.h - H - 20)]; }
  size(id) { return this.u * (id === 'mocha' ? 0.86 : 0.62); }
  frame(dt) {
    const { g, w, h, u, state } = this; if (!w) return this.fit(); g.setTransform(this.d, 0, 0, this.d, 0, 0); g.lineCap = g.lineJoin = 'round'; const H = h * HORIZON;
    g.save(); g.beginPath(); g.rect(0, 0, w, H); g.clip(); g.scale(u, u); paint(g, WALL[state.wall], w / u, H / u); g.restore(); g.save(); g.translate(0, H); g.beginPath(); g.rect(0, 0, w, h - H); g.clip(); g.scale(u, u); ground(g, FLOOR[state.floor], w / u, (h - H) / u); g.restore();
    g.fillStyle = '#fffaf1'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.rect(-5, H - u * 0.16, w + 10, u * 0.18); g.fill(); g.stroke();
    const list = [];
    for (const id of Object.keys(state.items)) { const [x, y] = this.pos(id), d = GOODS[id]; list.push({ z: d.wall ? -1e4 + y : d.flat ? -5e3 + y : y, f: () => { g.save(); g.translate(x, y); const k = u * (this.hold?.id === id ? 1.08 : 1); g.scale(k, k); if (this.hold?.id === id) g.globalAlpha = 0.85; d.draw(g); g.restore(); } }); }
    for (const [id, c] of this.cats) {
      const p = c.p; p.step(dt); c.wait -= dt; const dx = c.tx - c.x, dy = c.ty - c.y, l = Math.hypot(dx, dy * 0.5);
      if (l > 0.012 && c.wait < 0) { const v = dt * 0.12; c.x += (dx / l) * Math.min(v, l); c.y += (dy / l) * Math.min(v, l); c.f = dx < 0 ? 1 : -1; p.look(-0.8, 0); c.walk = (c.walk || 0) + dt; } else { c.walk = 0; if (c.wait < -0.2 && l <= 0.012) { c.wait = 2 + Math.random() * 5; c.tx = 0.1 + Math.random() * 0.8; c.ty = 0.08 + Math.random() * 0.88; if (Math.random() < 0.25) { p.set('sleep', 5); c.wait = 6; } } }
      const [x, y] = this.at(c), hop = c.walk ? Math.abs(Math.sin(c.walk * 8)) * u * 0.13 : 0; list.push({ z: y, f: () => { g.fillStyle = 'rgba(95,70,59,.18)'; g.beginPath(); g.ellipse(x, y, this.size(id) * 1.15, this.size(id) * 0.16, 0, 0, 7); g.fill(); p.draw(g, x, y - hop, this.size(id), 0, c.walk ? c.f : 1); } });
    }
    list.sort((a, b) => a.z - b.z).forEach((e) => e.f());
  }
}
