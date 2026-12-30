// 絵。すべてここで線と面から描く（画像ファイルなし）。猫は「出勤無双」のもちゃの柄を、ゆるい頭身に描き直したもの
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

// ---- 猫 ----
const COAT = {
  mocha: { top: '#a9765a', side: '#f3c28a', snow: '#fffaf1', tip: '#7a5142', mark: '#7f5545', blaze: 1 },
  tora: { top: '#ffc06a', side: '#ffc06a', snow: '#fff3dc', tip: '#ee9a45', mark: '#ee9a45' },
  blue: { top: '#a9bfd8', side: '#a9bfd8', snow: '#dfeaf5', tip: '#7f9bbb', mark: '#7f9bbb' },
  kuro: { top: '#6f6480', side: '#6f6480', snow: '#857a96', tip: '#564c66', mark: '#5c526c' },
  shiro: { top: '#fffaf1', side: '#fffaf1', snow: '#fffdf8', tip: '#f6d9bd', mark: '#f3dfc8' },
};
const LW = 0.075;
const headPath = (g) => { g.beginPath(); g.moveTo(-0.55, -0.74); g.bezierCurveTo(-0.3, -0.85, 0.3, -0.85, 0.55, -0.74); g.bezierCurveTo(0.98, -0.55, 1.12, -0.1, 1.07, 0.18); g.quadraticCurveTo(1.16, 0.25, 1.24, 0.27); g.quadraticCurveTo(1.14, 0.37, 1.04, 0.39); g.quadraticCurveTo(1.08, 0.5, 1.12, 0.54); g.quadraticCurveTo(0.97, 0.6, 0.84, 0.58); g.bezierCurveTo(0.55, 0.82, -0.55, 0.82, -0.84, 0.58); g.quadraticCurveTo(-0.97, 0.6, -1.12, 0.54); g.quadraticCurveTo(-1.08, 0.5, -1.04, 0.39); g.quadraticCurveTo(-1.14, 0.37, -1.24, 0.27); g.quadraticCurveTo(-1.16, 0.25, -1.07, 0.18); g.bezierCurveTo(-1.12, -0.1, -0.98, -0.55, -0.55, -0.74); g.closePath(); };
const ear = (g, k, C, tw) => {
  g.save(); g.scale(k, 1); g.translate(0.62, -0.55); g.rotate(tw);
  const P = (m) => { g.beginPath(); g.moveTo(-0.26 * m, -0.1); g.quadraticCurveTo(0.0, -0.56 * m, 0.2 * m, -0.66 * m); g.quadraticCurveTo(0.31 * m, -0.69 * m, 0.33 * m, -0.55 * m); g.quadraticCurveTo(0.4 * m, -0.2, 0.33 * m, 0.22); g.closePath(); };
  P(1); g.fillStyle = C.top; g.fill(); g.save(); g.clip(); oval(g, 0.27, -0.66, 0.3, 0.24, C.tip); g.restore(); P(1); g.stroke();
  g.save(); g.translate(0.07, -0.02); P(0.56); g.fillStyle = '#ffb3b5'; g.fill(); g.restore(); g.restore();
};
// 顔だけ。o: lx,ly 向き / open 目の開き / eye 'dot'|'joy'|'sleep'|'star' / mouth 0〜1 / ear 耳の傾き
export const drawHead = (g, coat, o = {}) => {
  const C = COAT[coat], lx = (o.lx || 0) * 0.13, ly = (o.ly || 0) * 0.08, t = o.ear || 0;
  g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = LW;
  ear(g, -1, C, t); ear(g, 1, C, t * 0.6);
  headPath(g); g.fillStyle = C.snow; g.fill(); g.save(); g.clip();
  if (C.blaze) {
    oval(g, -1.0, 0.3, 0.62, 0.62, C.side);
    g.fillStyle = C.top; g.beginPath(); g.moveTo(-1.4, -1); g.lineTo(1.4, -1); g.lineTo(1.4, -0.06); g.quadraticCurveTo(0.75 + lx, 0.2 + ly, 0.23 + lx, 0.05 + ly); g.quadraticCurveTo(0.1 + lx, -0.2, lx * 0.6, -0.56); g.quadraticCurveTo(-0.1 + lx, -0.2, -0.23 + lx, 0.05 + ly); g.quadraticCurveTo(-0.75 + lx, 0.25 + ly, -1.4, 0.08); g.fill();
  } else { g.fillStyle = C.top; g.fillRect(-1.4, -1, 2.8, 2); oval(g, lx, 0.48 + ly, 0.52, 0.36, C.snow); }
  g.strokeStyle = C.mark; g.lineWidth = 0.075;
  for (const k of C.blaze ? [-1, 1] : [-1, 0, 1]) { g.beginPath(); g.moveTo(k * 0.27 + lx * 0.6, -0.72); g.lineTo(k * 0.25 + lx * 0.7, k ? -0.46 : -0.4); if (k) { g.moveTo(k * 0.46 + lx * 0.6, -0.68); g.lineTo(k * 0.43 + lx * 0.7, -0.5); } g.stroke(); }
  g.restore(); headPath(g); g.strokeStyle = INK; g.lineWidth = LW; g.stroke();
  // ほっぺ
  g.globalAlpha *= 0.62; oval(g, -0.66 + lx, 0.32 + ly, 0.16, 0.095, '#ff8a92'); oval(g, 0.66 + lx, 0.32 + ly, 0.16, 0.095, '#ff8a92'); g.globalAlpha /= 0.62;
  const open = o.open ?? 1, eye = o.eye || 'dot', dark = coat === 'kuro' ? '#2e2638' : '#47322a';
  for (const k of [-1, 1]) {
    const x = k * 0.42 + lx * 1.15, y = 0.1 + ly;
    if (eye === 'joy' || eye === 'sleep' || open < 0.12) line(g, dark, 0.085, () => { const d = eye === 'joy' ? -1 : 1; g.moveTo(x - 0.15, y + (d < 0 ? 0.07 : 0)); g.quadraticCurveTo(x, y + d * 0.16 + (d < 0 ? 0.02 : 0), x + 0.15, y + (d < 0 ? 0.07 : 0)); });
    else { g.save(); g.translate(x, y); g.scale(1, open); oval(g, 0, 0, 0.145, 0.185, dark); oval(g, 0, 0.085, 0.095, 0.072, '#a5c653'); oval(g, 0, 0.03, 0.075, 0.075, dark); const m = eye === 'star' ? 1.35 : 1; oval(g, -0.045, -0.075, 0.056 * m, 0.064 * m, '#fff'); oval(g, 0.055, 0.075, 0.026 * m, 0.028 * m, '#fff'); g.restore(); }
  }
  oval(g, lx * 1.3, 0.25 + ly, 0.052, 0.036, '#e8848a');
  const m = o.mouth || 0, mx = lx * 1.3, my = 0.31 + ly;
  if (m > 0.06) { g.fillStyle = '#d9606a'; g.strokeStyle = dark; g.lineWidth = 0.05; g.beginPath(); g.moveTo(mx - 0.13, my); g.quadraticCurveTo(mx, my + 0.05, mx + 0.13, my); g.quadraticCurveTo(mx + 0.11, my + 0.1 + m * 0.2, mx, my + 0.1 + m * 0.2); g.quadraticCurveTo(mx - 0.11, my + 0.1 + m * 0.2, mx - 0.13, my); g.fill(); g.stroke(); }
  else line(g, dark, 0.05, () => { g.moveTo(mx - 0.13, my); g.quadraticCurveTo(mx - 0.07, my + 0.1, mx, my + 0.01); g.quadraticCurveTo(mx + 0.07, my + 0.1, mx + 0.13, my); });
  g.globalAlpha *= 0.6; line(g, INK, 0.03, () => { for (const k of [-1, 1]) for (const i of [0, 1]) { g.moveTo(k * 0.86 + lx, 0.2 + i * 0.13 + ly); g.lineTo(k * 1.2 + lx * 0.5, 0.14 + i * 0.19 + ly); } }); g.globalAlpha /= 0.6;
};
// 全身。足もとの中央が原点、高さは約2.9。armL/armR は 0=下 1=上、tail は揺れ
export const drawCat = (g, coat, o = {}) => {
  const C = COAT[coat], sq = o.squash || 0; g.save(); g.scale(1 + sq * 0.6, 1 - sq); g.lineJoin = g.lineCap = 'round';
  // しっぽ
  const w = o.tail || 0, T = () => { g.beginPath(); g.moveTo(0.4, -0.2); g.bezierCurveTo(1.0, -0.05, 1.25 + w * 0.12, -0.5, 1.15 + w * 0.3, -1.0); };
  T(); g.strokeStyle = INK; g.lineWidth = 0.5; g.stroke(); T(); g.strokeStyle = C.side; g.lineWidth = 0.35; g.stroke();
  g.save(); g.setLineDash([0.12, 0.2]); g.lineDashOffset = -0.35; g.lineCap = 'butt'; T(); g.strokeStyle = C.mark; g.lineWidth = 0.35; g.stroke(); g.restore();
  oval(g, 1.15 + w * 0.3, -1.04, 0.165, 0.15, C.tip);
  // 胴
  const B = () => { g.beginPath(); g.moveTo(-0.44, -1.0); g.bezierCurveTo(-0.78, -0.5, -0.76, 0, -0.4, 0); g.lineTo(0.4, 0); g.bezierCurveTo(0.76, 0, 0.78, -0.5, 0.44, -1.0); g.closePath(); };
  B(); g.fillStyle = C.side; g.fill(); g.save(); g.clip(); oval(g, 0, -0.35, 0.42, 0.5, C.snow); g.restore(); g.strokeStyle = INK; g.lineWidth = LW; g.stroke();
  for (const k of [-1, 1]) { g.beginPath(); g.ellipse(k * 0.28, -0.04, 0.23, 0.15, 0, 0, 7); g.fillStyle = C.snow; g.fill(); g.stroke(); }
  const arm = (k, a) => { const r = 0.45 + a * 2.15, x = k * 0.5, y = -0.78, X = x + k * Math.sin(r) * 0.42, Y = y + Math.cos(r) * 0.42, L = () => { g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); }; L(); g.strokeStyle = INK; g.lineWidth = 0.37; g.stroke(); L(); g.strokeStyle = C.snow; g.lineWidth = 0.23; g.stroke(); };
  const up = (a) => a > 0.45;
  if (!up(o.armL || 0)) arm(-1, o.armL || 0); if (!up(o.armR || 0)) arm(1, o.armR || 0);
  // 胸の毛
  g.fillStyle = C.snow; g.strokeStyle = INK; g.lineWidth = 0.055; g.beginPath(); g.moveTo(-0.46, -1.02); g.quadraticCurveTo(-0.44, -0.78, -0.27, -0.74); g.quadraticCurveTo(-0.2, -0.64, -0.1, -0.7); g.quadraticCurveTo(0, -0.56, 0.1, -0.7); g.quadraticCurveTo(0.2, -0.64, 0.27, -0.74); g.quadraticCurveTo(0.44, -0.78, 0.46, -1.02); g.fill(); g.stroke();
  g.save(); g.translate((o.lx || 0) * 0.05, -1.62 + (o.nod || 0)); g.rotate(o.tilt || 0); drawHead(g, coat, o); g.restore();
  if (up(o.armL || 0)) arm(-1, o.armL); if (up(o.armR || 0)) arm(1, o.armR);
  g.restore();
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
    const g = { ...S0, lx: this.want[0], ly: this.want[1], tilt: sin(t * 0.9) * 0.035, squash: sin(t * 2.4) * 0.014, armL: 0.02 + sin(t * 1.2) * 0.03, armR: 0.02 - sin(t * 1.2) * 0.03, mouth: this.talk };
    if (m === 'cheer') Object.assign(g, { armL: 0.92 + sin(t * 15) * 0.1, armR: 0.92 - sin(t * 15) * 0.1, hop: Math.abs(sin((t - this.from) * 7.5)) * 0.32, tilt: sin(t * 7.5) * 0.07, ear: 0.08 });
    else if (m === 'wow') Object.assign(g, { armL: 0.6, armR: 0.6, nod: -0.05, ear: -0.12 });
    else if (m === 'point') Object.assign(g, { armL: 0.72, tilt: -0.07 });
    else if (m === 'worry') Object.assign(g, { armL: 0.5 + sin(t * 11) * 0.04, armR: 0.5 + sin(t * 11) * 0.04, ear: 0.32, tilt: sin(t * 5) * 0.03, nod: 0.04 });
    else if (m === 'sad') Object.assign(g, { ear: 0.45, nod: 0.12, ly: 0.8, tilt: 0.06 });
    else if (m === 'sleep') Object.assign(g, { nod: 0.1 + sin(t * 1.5) * 0.025, tilt: 0.12, ear: 0.15, squash: sin(t * 1.5) * 0.025, lx: 0, ly: 0.5 });
    this.next -= dt; const blink = this.next < 0.13 && this.next > 0; if (this.next <= 0) this.next = 1.6 + ((t * 7.3) % 1) * 3; g.open = blink ? 0 : 1;
    const h = Math.min(dt, 0.05) / 3; // ばね。3回に分けて解き、コマ落ちしても暴れない
    for (const k in s) { const K = k === 'open' || k === 'mouth' ? 1400 : k === 'squash' ? 320 : k === 'hop' ? 900 : 130, D = 2 * Math.sqrt(K) * (k === 'squash' ? 0.32 : k === 'open' || k === 'mouth' || k === 'hop' ? 1 : 0.62); for (let i = 0; i < 3; i++) { this.v[k] += ((g[k] - s[k]) * K - this.v[k] * D) * h; s[k] += this.v[k] * h; } }
    s.squash = Math.max(-0.2, Math.min(0.24, s.squash));
  }
  draw(g, x, y, size, lean = 0, flip = 1) {
    const s = this.s, m = this.mood; g.save(); g.translate(x, y); g.rotate(lean); g.scale(size * flip, size); g.translate(0, -Math.max(0, s.hop));
    drawCat(g, this.coat, { ...s, open: Math.max(0.05, s.open), tail: Math.sin(this.t * (m === 'cheer' ? 7 : 1.9)), eye: m === 'cheer' ? 'joy' : m === 'sleep' ? 'sleep' : m === 'wow' || m === 'worry' ? 'star' : 'dot' });
    if (m === 'sleep') { g.fillStyle = INK; for (let i = 0; i < 2; i++) { const u = (this.t * 0.4 + i * 0.5) % 1; g.globalAlpha = Math.sin(u * Math.PI); g.font = `${0.3 + u * 0.18}px "Mochiy Pop One",sans-serif`; g.fillText('z', -0.95 - u * 0.5, -2.35 - u * 0.6); } }
    if (m === 'worry') { oval(g, 0.92, -2.1 + ((this.t * 0.8) % 1) * 0.3, 0.09, 0.14, '#8fd3f5'); }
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
  g.beginPath(); g.arc(-0.05, 0, 0.165, 0, 7); g.fillStyle = '#cfeeff'; g.fill(); g.save(); g.clip(); g.translate(-0.05, 0.035); g.rotate(-upright); g.scale(0.15, 0.15); drawHead(g, 'mocha', { eye: fire ? 'joy' : 'dot', mouth: fire ? 0.6 : 0 }); g.restore(); g.strokeStyle = INK; g.lineWidth = 0.045; g.beginPath(); g.arc(-0.05, 0, 0.165, 0, 7); g.stroke();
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
export const portrait = (coat, mood, w = 360, h = 330) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const p = new Pet(coat, 1); p.set(mood); for (let i = 0; i < 70; i++) p.step(1 / 60); p.s.open = 1; p.draw(c.getContext('2d'), w * 0.47, h * 0.96, h / 3.25); return c; };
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
