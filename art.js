// 絵。猫は「出勤無双」の3Dモデルから描き出した画像、ほかはここで描く
export const COLOR = [
  { bg: '#f0604f', hi: '#ff8a78', lo: '#b63427', name: '三毛' },
  { bg: '#ffc42e', hi: '#ffdf74', lo: '#cf8a0c', name: '茶トラ' },
  { bg: '#3d97e8', hi: '#7cc0ff', lo: '#1d62ab', name: '青猫' },
  { bg: '#a55fe2', hi: '#cb97f8', lo: '#6c30a5', name: '黒猫' },
  { bg: '#4dbb58', hi: '#8ce08e', lo: '#257f34', name: '白猫' },
];
export const IMG = {};
export const load = () => Promise.all(['face', 'side', 'up', 'down', 'act'].map((n) => new Promise((ok, ng) => { const i = new Image(); i.onload = () => ok((IMG[n] = i)); i.onerror = () => ng(Error(n)); i.src = `img/${n}.webp`; })));
const INK = '#3a2419';
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const paw = (g, x, y, s, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y + s * 0.25, s * 0.42, s * 0.34, 0, 0, 7); for (const [a, b] of [[-0.48, -0.12], [-0.17, -0.42], [0.17, -0.42], [0.48, -0.12]]) { g.moveTo(x + a * s, y + b * s); g.ellipse(x + a * s, y + b * s, s * 0.15, s * 0.2, 0, 0, 7); } g.fill(); };
// すべて 1マス=1 の座標で描く。中心が原点
const plate = (g, c) => {
  g.fillStyle = c.lo; rr(g, -0.48, -0.46, 0.96, 0.95, 0.2); g.fill();
  const q = g.createLinearGradient(0, -0.48, 0, 0.42); q.addColorStop(0, c.hi); q.addColorStop(0.55, c.bg);
  g.fillStyle = q; rr(g, -0.48, -0.48, 0.96, 0.89, 0.2); g.fill();
};
const DRAW = {
  cat(g, p, shut) {
    const c = COLOR[p.c]; plate(g, c);
    g.save(); g.beginPath(); g.roundRect(-0.415, -0.6, 0.83, 0.935, [0, 0, 0.16, 0.16]); g.clip();
    g.drawImage(IMG.face, p.c * 176, shut ? 176 : 0, 176, 176, -0.49, -0.61, 0.98, 0.98); g.restore();
  },
  dash(g, p) {
    const c = COLOR[p.c ?? 0]; plate(g, { bg: '#fff1d2', hi: '#fffaf0', lo: c.lo });
    g.fillStyle = c.bg;
    const v = p.d === 'v';
    for (const k of [-1, 1]) { g.beginPath(); const P = (a, b) => (v ? [b, a * k] : [a * k, b]); g.moveTo(...P(0.45, -0.03)); g.lineTo(...P(0.27, -0.21)); g.lineTo(...P(0.27, 0.15)); g.fill(); }
    if (v) g.drawImage(IMG.down, 2 * 102, (p.c ?? 0) * 164, 102, 164, -0.31, -0.54, 0.62, 1.0); else g.drawImage(IMG.side, 3 * 205, (p.c ?? 0) * 128, 205, 128, -0.6, -0.42, 1.16, 0.725);
  },
  yarn(g, p) {
    const c = COLOR[p.c ?? 0]; g.fillStyle = 'rgba(20,40,55,.3)'; g.beginPath(); g.ellipse(0, 0.39, 0.36, 0.08, 0, 0, 7); g.fill();
    g.strokeStyle = c.lo; g.lineWidth = 0.06; g.lineCap = 'round'; g.beginPath(); g.moveTo(0.2, 0.34); g.bezierCurveTo(0.4, 0.46, 0.5, 0.36, 0.45, 0.24); g.stroke();
    const q = g.createRadialGradient(-0.14, -0.18, 0.04, 0, 0, 0.45); q.addColorStop(0, c.hi); q.addColorStop(0.75, c.bg); q.addColorStop(1, c.lo);
    g.fillStyle = q; g.beginPath(); g.arc(0, -0.02, 0.41, 0, 7); g.fill();
    g.save(); g.clip(); g.lineWidth = 0.034; g.strokeStyle = c.lo; g.globalAlpha = 0.75;
    for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(-0.42 + i * 0.05, -0.38, 0.2 + i * 0.11, 0.2 + i * 0.11, 0, 0, 7); g.stroke(); }
    g.strokeStyle = '#fff'; g.globalAlpha = 0.6; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(0.42, 0.3, 0.16 + i * 0.09, 0.28 + i * 0.09, 0.5, 0, 7); g.stroke(); } g.restore();
    paw(g, 0, 0, 0.3, '#fff');
  },
  bell(g, p) {
    const c = COLOR[p.c ?? 0]; g.fillStyle = c.bg; g.strokeStyle = c.lo; g.lineWidth = 0.03;
    for (const k of [-1, 1]) { g.beginPath(); g.moveTo(0, -0.3); g.bezierCurveTo(k * 0.15, -0.56, k * 0.46, -0.52, k * 0.42, -0.28); g.bezierCurveTo(k * 0.4, -0.12, k * 0.15, -0.2, 0, -0.3); g.fill(); g.stroke(); }
    const q = g.createRadialGradient(-0.13, -0.08, 0.03, 0, 0.08, 0.42); q.addColorStop(0, '#fff6c4'); q.addColorStop(0.4, '#ffd23f'); q.addColorStop(1, '#d68a10');
    g.fillStyle = q; g.strokeStyle = '#8f5608'; g.beginPath(); g.arc(0, 0.09, 0.36, 0, 7); g.fill(); g.stroke();
    g.lineWidth = 0.045; g.beginPath(); g.moveTo(-0.35, 0.05); g.quadraticCurveTo(0, 0.15, 0.35, 0.05); g.stroke();
    g.fillStyle = '#6a3f06'; g.beginPath(); g.arc(0, 0.22, 0.06, 0, 7); g.fill(); g.fillRect(-0.02, 0.24, 0.04, 0.17);
  },
  box(g, p) {
    const two = p.hp > 1; g.fillStyle = '#8f5a2a'; rr(g, -0.48, -0.44, 0.96, 0.92, 0.08); g.fill();
    g.fillStyle = '#d99b58'; rr(g, -0.48, -0.44, 0.96, 0.85, 0.08); g.fill(); g.fillStyle = '#eeb878'; rr(g, -0.48, -0.46, 0.96, 0.26, 0.08); g.fill();
    g.fillStyle = '#f8dfae'; g.fillRect(-0.09, -0.46, 0.18, 0.36); paw(g, 0, 0.12, 0.36, '#9c6230');
    if (two) { g.strokeStyle = '#d8402f'; g.lineWidth = 0.09; g.beginPath(); g.moveTo(-0.48, 0.02); g.lineTo(0.48, 0.02); g.moveTo(-0.24, -0.46); g.lineTo(-0.24, 0.41); g.stroke(); g.fillStyle = '#ff7260'; g.beginPath(); g.ellipse(-0.35, -0.06, 0.12, 0.08, 0.5, 0, 7); g.ellipse(-0.13, -0.06, 0.12, 0.08, -0.5, 0, 7); g.fill(); }
  },
  balloon(g) {
    g.strokeStyle = '#fff'; g.lineWidth = 0.03; g.beginPath(); g.moveTo(0, 0.3); g.quadraticCurveTo(0.1, 0.38, 0, 0.48); g.stroke();
    const q = g.createRadialGradient(-0.14, -0.22, 0.03, 0, -0.08, 0.44); q.addColorStop(0, '#fff'); q.addColorStop(0.25, '#ffb3d2'); q.addColorStop(1, '#ea4c8f');
    g.fillStyle = q; g.beginPath(); g.ellipse(0, -0.08, 0.37, 0.39, 0, 0, 7); g.moveTo(-0.07, 0.37); g.lineTo(0.07, 0.37); g.lineTo(0, 0.27); g.fill();
    g.strokeStyle = '#a82361'; g.lineWidth = 0.03; g.beginPath(); g.arc(-0.13, -0.08, 0.05, 3.5, 6); g.moveTo(0.18, -0.1); g.arc(0.13, -0.08, 0.05, 6, 3.5, true); g.moveTo(-0.08, 0.05); g.quadraticCurveTo(-0.04, 0.1, 0, 0.05); g.quadraticCurveTo(0.04, 0.1, 0.08, 0.05); g.stroke();
  },
  fish(g) {
    g.fillStyle = '#fff1d2'; g.strokeStyle = '#c99a54'; g.lineWidth = 0.03; g.beginPath(); g.ellipse(0, 0.22, 0.47, 0.2, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#e9573f'; g.strokeStyle = '#8c2417'; g.beginPath(); g.moveTo(-0.44, 0.02); g.bezierCurveTo(-0.26, -0.36, 0.1, -0.32, 0.24, -0.04); g.lineTo(0.47, -0.27); g.quadraticCurveTo(0.38, 0.03, 0.47, 0.25); g.lineTo(0.24, 0.08); g.bezierCurveTo(0.06, 0.32, -0.28, 0.3, -0.44, 0.02); g.fill(); g.stroke();
    g.fillStyle = '#ffd9b8'; g.beginPath(); g.moveTo(-0.4, 0.08); g.bezierCurveTo(-0.2, 0.3, 0.06, 0.26, 0.2, 0.09); g.quadraticCurveTo(-0.1, 0.16, -0.4, 0.08); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(-0.23, -0.05, 0.07, 0, 7); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(-0.24, -0.05, 0.036, 0, 7); g.fill();
    g.beginPath(); g.moveTo(-0.1, -0.13); g.quadraticCurveTo(-0.03, 0, -0.1, 0.1); g.stroke();
  },
  // 布団。猫の下半分にかかる
  mat(g, p) {
    const two = (p.n ?? 1) > 1, top = two ? -0.1 : 0.06; g.fillStyle = two ? '#b7324f' : '#2c8f8a'; rr(g, -0.5, top + 0.03, 1, 0.47 - top, 0.13); g.fill();
    g.fillStyle = two ? '#e4607a' : '#4fc0b6'; rr(g, -0.5, top, 1, 0.44 - top, 0.13); g.fill(); g.fillStyle = '#fff6e4'; rr(g, -0.5, top, 1, 0.12, 0.06); g.fill();
    g.fillStyle = 'rgba(255,255,255,.75)'; for (const [x, y] of [[-0.3, 0.27], [0, 0.32], [0.3, 0.27]]) { g.beginPath(); g.arc(x, y, 0.055, 0, 7); g.fill(); }
  },
  punch(g) { g.fillStyle = '#fffaf0'; g.strokeStyle = INK; g.lineWidth = 0.045; g.beginPath(); g.moveTo(-0.17, 0.48); g.lineTo(-0.2, 0.1); g.bezierCurveTo(-0.5, -0.05, -0.4, -0.45, 0, -0.44); g.bezierCurveTo(0.4, -0.45, 0.5, -0.05, 0.2, 0.1); g.lineTo(0.17, 0.48); g.fill(); g.stroke(); paw(g, 0, -0.14, 0.42, '#f08a90'); },
  lane(g) { DRAW.dash(g, { d: 'h', c: 0 }); },
  mix(g) { g.lineCap = 'round'; g.lineWidth = 0.12; g.strokeStyle = '#1f4a60'; for (const k of [0, Math.PI]) { g.save(); g.rotate(k); g.beginPath(); g.arc(0, 0, 0.33, 0.35, 2.6); g.stroke(); g.fillStyle = '#1f4a60'; g.beginPath(); g.moveTo(-0.46, 0.0); g.lineTo(-0.12, 0.14); g.lineTo(-0.4, 0.34); g.fill(); g.restore(); } paw(g, 0, 0, 0.26, '#ee5340'); },
  coin(g) { g.fillStyle = '#e39a12'; g.beginPath(); g.arc(0, 0, 0.44, 0, 7); g.fill(); g.fillStyle = '#ffc83a'; g.beginPath(); g.arc(0, 0, 0.35, 0, 7); g.fill(); paw(g, 0, 0, 0.36, '#b06c08'); },
};
export const draw = (g, p, x, y, s, shut) => { g.save(); g.translate(x, y); g.scale(s, s); DRAW[p.k](g, p, shut); g.restore(); };
// 盤で使う絵は、1マスの大きさに合わせて先に描いておく
let cache = new Map(), size = 0;
const key = (p, shut) => p.k + (p.c ?? '') + (p.d ?? '') + (p.hp ?? p.n ?? '') + (shut ? 's' : '');
export const resize = (px) => { if (px !== size) { size = px; cache = new Map(); } };
export const sprite = (p, shut) => {
  const k = key(p, shut);
  let c = cache.get(k);
  if (!c) { c = document.createElement('canvas'); c.width = c.height = Math.ceil(size * 1.3); draw(c.getContext('2d'), p, c.width / 2, c.height / 2, size, shut); cache.set(k, c); }
  return c;
};
export const icon = (p) => { const c = document.createElement('canvas'); c.width = c.height = 132; draw(c.getContext('2d'), p, 66, p.k === 'mat' ? 34 : 70, p.k === 'mat' ? 126 : 116); return c; };
export const drawPaw = paw;
// 背景：昼の町と瓦屋根
export const sky = () => {
  let a = 7; const r = () => ((a = (a * 16807) % 2147483647) / 2147483647);
  let s = `<defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3fb0cb"/><stop offset=".5" stop-color="#9adcd6"/><stop offset=".74" stop-color="#ffe6b8"/></linearGradient></defs><rect width="900" height="900" fill="url(#sk)"/><circle cx="660" cy="190" r="74" fill="#fff3cf"/>`;
  const cloud = (x, y, k, o) => `<g fill="#fff" opacity="${o}" transform="translate(${x} ${y}) scale(${k})"><ellipse cx="0" cy="0" rx="80" ry="26"/><circle cx="-28" cy="-18" r="28"/><circle cx="16" cy="-28" r="38"/><circle cx="52" cy="-10" r="24"/></g>`;
  s += cloud(260, 150, 1, 0.9) + cloud(560, 330, 1.25, 0.75) + cloud(330, 440, 0.8, 0.6) + cloud(730, 90, 0.7, 0.8);
  for (const [y, c, d, hh] of [[640, '#7fc3c4', '#a5dbd4', 150], [720, '#4b9aa8', '#ffe3a1', 130]]) for (let x = -20; x < 920; ) {
    const w = 46 + r() * 70, h = 50 + r() * hh, t = y - h, roof = r() < 0.5;
    s += `<path fill="${c}" d="M${x} 900V${t}${roof ? `L${x - 9} ${t}L${x + w / 2} ${t - 30}L${x + w + 9} ${t}L${x + w} ${t}` : `H${x + w}`}V900Z"/>`;
    for (let j = t + 16; j < y; j += 26) for (let i = x + 10; i < x + w - 14; i += 20) if (r() < 0.6) s += `<rect x="${i}" y="${j}" width="10" height="13" rx="2" fill="${d}" opacity=".7"/>`;
    x += w + 3;
  }
  s += '<g stroke="#2f6d80" stroke-width="7" fill="none"><path d="M176 900V500M146 520H206M152 544H200"/><path d="M738 900V470M708 490H768M714 514H762"/><path stroke-width="2.5" d="M-10 470Q90 560 150 520Q440 640 712 490Q820 540 910 470M-10 500Q90 590 156 544Q440 664 718 514Q820 566 910 500"/></g>';
  s += '<rect y="742" width="900" height="160" fill="#1f4a60"/><rect y="728" width="900" height="24" rx="10" fill="#2e6681"/>';
  for (let j = 0; j < 5; j++) for (let i = 0; i < 24; i++) s += `<path d="M${i * 40 - (j % 2) * 20} ${756 + j * 32}h38v14a19 19 0 0 1-38 0z" fill="${(i + j) % 3 ? '#285a74' : '#316a86'}"/>`;
  return s;
};
