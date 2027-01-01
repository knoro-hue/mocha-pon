// かいぬし：もちゃと同じ絵柄の2頭身。クッションに座ってスマホを見て、もちゃが来るとなでる。歩く・ねる・着替えるもできる
import * as T from './lib/three.js';
import { toon, tex, cv, part } from './town.js';
const SKIN = '#ffe0cb', HAIR = '#8a7358', HAIR2 = '#a08a68', KNIT = '#5d423b', INK = '#5a3f36', UP = new T.Vector3(0, 1, 0);
const face = (mood) => cv(512, 512, (g) => {
  g.fillStyle = SKIN; g.fillRect(0, 0, 512, 512); g.lineCap = g.lineJoin = 'round';
  for (const k of [-1, 1]) {
    const c = g.createRadialGradient(256 + k * 128, 312, 4, 256 + k * 128, 312, 56); c.addColorStop(0, 'rgba(255,128,132,.62)'); c.addColorStop(1, 'rgba(255,128,132,0)'); g.fillStyle = c; g.fillRect(256 + k * 128 - 60, 250, 120, 124);
    const x = 256 + k * 80, y = 262; g.strokeStyle = INK;
    if (mood === 'open') {
      g.fillStyle = '#4a302a'; g.beginPath(); g.ellipse(x, y, 25, 33, 0, 0, 7); g.fill(); g.fillStyle = '#9a674c'; g.beginPath(); g.ellipse(x, y + 13, 17, 15, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 8, y - 12, 9, 0, 7); g.arc(x + 10, y + 12, 4.5, 0, 7); g.fill();
      g.lineWidth = 8; g.beginPath(); g.arc(x, y + 4, 34, Math.PI * 1.16, Math.PI * 1.84); g.stroke(); g.lineWidth = 6; g.beginPath(); g.moveTo(x + k * 31, y - 14); g.lineTo(x + k * 41, y - 23); g.stroke();
    } else { g.lineWidth = 9; g.beginPath(); if (mood === 'joy') g.arc(x, y + 16, 26, Math.PI * 1.12, Math.PI * 1.88); else g.arc(x, y - 6, 26, Math.PI * 0.12, Math.PI * 0.88); g.stroke(); }
    g.strokeStyle = '#8b6d58'; g.lineWidth = 8; g.beginPath(); g.moveTo(x - 23, 206 + (k < 0 ? 4 : 0)); g.quadraticCurveTo(x, 194, x + 23, 206 + (k > 0 ? 4 : 0)); g.stroke();
  }
  g.strokeStyle = '#e09a86'; g.lineWidth = 7; g.beginPath(); g.moveTo(249, 303); g.quadraticCurveTo(256, 309, 263, 303); g.stroke();
  g.strokeStyle = '#b35a58'; g.lineWidth = 7; g.beginPath(); if (mood === 'joy') { g.moveTo(230, 332); g.quadraticCurveTo(256, 372, 282, 332); g.closePath(); g.fillStyle = '#e8787c'; g.fill(); } else { g.moveTo(236, 336); g.quadraticCurveTo(256, 352, 276, 336); } g.stroke();
});
const front = (geo) => { const p = geo.attributes.position, u = geo.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, 0.5 + p.getX(i) * 0.5, 0.5 + p.getY(i) * 0.5); return geo; };
const stripes = (a, b, n) => tex(cv(512, 32, (g) => { g.fillStyle = a; g.fillRect(0, 0, 512, 32); g.fillStyle = b; for (let i = 0; i < n; i++) g.fillRect((i * 512) / n, 0, 256 / n, 32); }), 1);
function waffle0() { return waffle(); }
const waffle = () => { const t = tex(cv(64, 64, (g) => { g.fillStyle = '#fbf0dc'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#ecdcc0'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.beginPath(); g.roundRect(i * 16 + 4, j * 16 + 4, 9, 9, 3); g.fill(); } }), 1); t.repeat.set(9, 6); return t; };

// 服。[上の服の絵, えり・すその色, ズボン, 帽子のうね2色]。pj はパジャマ
const dots = (a, b, c) => () => { const t = tex(cv(128, 128, (g) => { g.fillStyle = a; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? b : c; g.beginPath(); g.arc(16 + i * 32, 16 + j * 32 + (i % 2) * 12, 6, 0, 7); g.fill(); } }), 1); t.repeat.set(4, 3); return t; };
const line = (a, b) => () => { const t = tex(cv(32, 64, (g) => { g.fillStyle = a; g.fillRect(0, 0, 32, 64); g.fillStyle = b; g.fillRect(0, 0, 32, 26); }), 1); t.repeat.set(1, 7); return t; };
const DRESS = { knit: [waffle0, '#f1e3c9', '#6b5a63', ['#6b4d45', KNIT], ['#74554c', KNIT]], mint: [line('#fffaf1', '#9fd6c0'), '#8cc9b2', '#7d8fb3', ['#5f8c84', '#517a73'], ['#6b9a91', '#517a73']], berry: [dots('#f3b4bd', '#fff6f2', '#e98b9b'), '#fff0ec', '#8a6a5a', ['#a85d6c', '#934e5d'], ['#b56a79', '#934e5d']], pj: [dots('#cfe3f7', '#ffffff', '#ffe08a'), '#fffdf8', '#cfe3f7', ['#a9c8ea', '#94b6dd'], ['#fffdf8', '#eef3fa']] };
export const LOOKS = ['knit', 'mint', 'berry'];
export const owner = () => {
  const S = new T.SphereGeometry(1, 32, 24), C = new T.CylinderGeometry(1, 1, 1, 32), P = (c, x, y, z, a, b, d) => part(S, c, x, y, z, a, b, d), all = new T.Group(), cushion = new T.Group(), root = new T.Group(), H = new T.Group(), knit = toon({ map: waffle() }), pants = toon({ color: '#6b5a63' }), trim = toon({ color: '#f1e3c9' }), seat = new T.Group(), stand = [new T.Group(), new T.Group()]; all.add(cushion, root);
  // クッションと足
  cushion.add(part(C, '#8fc7b4', 0, 0.09, 0, 0.92, 0.18, 0.8), part(C, '#a9d8c8', 0, 0.19, 0, 0.8, 0.05, 0.7));
  for (const k of [-1, 1]) { const l = P(pants, k * 0.36, 0.36, 0.42, 0.44, 0.2, 0.24); l.rotation.y = k * 0.38; seat.add(l, P('#fffaf1', -k * 0.18, 0.31, 0.66 + (k > 0 ? 0.06 : 0), 0.2, 0.12, 0.13)); }
  root.add(seat); stand.forEach((g, n) => { const k = n ? 1 : -1; g.position.set(k * 0.22, 0.36, 0); g.add(part(C, pants, 0, -0.32, 0, 0.19, 0.62, 0.19), P(pants, 0, -0.02, 0, 0.23, 0.2, 0.24), P('#fffaf1', 0, -0.68, 0.07, 0.17, 0.12, 0.24)); g.visible = false; root.add(g); });
  // ニット
  const body = P(knit, 0, 0.82, 0, 0.56, 0.62, 0.43); root.add(body); const hem = part(new T.TorusGeometry(1, 0.14, 10, 40), trim, 0, 0.4, 0.01, 0.48, 0.38, 0.5); hem.rotation.x = Math.PI / 2; root.add(hem);
  const col = part(new T.TorusGeometry(1, 0.2, 10, 32), trim, 0, 1.36, 0.02, 0.24, 0.21, 0.24); col.rotation.x = Math.PI / 2; root.add(col);
  // 頭
  const maps = ['open', 'shut', 'joy'].map((m) => tex(face(m))), mat = toon({ map: maps[0] }); H.position.set(0, 1.86, 0.03); H.add(part(front(new T.SphereGeometry(1, 40, 28)), mat, 0, 0, 0, 0.6, 0.54, 0.52));
  H.add(P(HAIR, 0, 0.02, -0.13, 0.65, 0.58, 0.5)); // 後ろ髪
  const lock = (x, y, z, w, h, r, c = HAIR) => { const m = P(c, x, y, z, w, h, w * 0.75); m.rotation.z = r; H.add(m); };
  for (const k of [-1, 1]) { lock(k * 0.57, -0.13, 0.16, 0.13, 0.4, k * 0.1); lock(k * 0.51, -0.1, 0.29, 0.085, 0.33, k * 0.05, HAIR2); lock(k * 0.62, -0.36, 0.03, 0.11, 0.2, k * 0.5, HAIR2); lock(k * 0.4, 0.17, 0.42, 0.07, 0.19, k * 0.42); }
  lock(-0.24, 0.23, 0.49, 0.075, 0.13, -0.6, HAIR2); lock(0.27, 0.24, 0.48, 0.07, 0.12, 0.6);
  // ニット帽。うねのある山形と、折り返し
  const pts = [[0.655, 0], [0.645, 0.18], [0.59, 0.34], [0.48, 0.49], [0.33, 0.61], [0.17, 0.69], [0, 0.72]].map(([x, y]) => new T.Vector2(x, y)), dome = new T.BufferGeometry(), v = [], uv = [], n = 48;
  for (let i = 0; i < n; i++) for (let j = 0; j < pts.length - 1; j++) { const q = (a, b) => { const w = (a / n) * Math.PI * 2, p = pts[b]; return [Math.sin(w) * p.x, p.y, Math.cos(w) * p.x * 0.88, a / n, b / 6]; }, A = q(i, j), B = q(i + 1, j), D = q(i + 1, j + 1), E = q(i, j + 1); for (const e of [A, B, D, A, D, E]) { v.push(e[0], e[1], e[2]); uv.push(e[3], e[4]); } }
  dome.setAttribute('position', new T.Float32BufferAttribute(v, 3)); dome.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); dome.computeVertexNormals(); const nn = dome.attributes.normal; for (let i = 0; i < nn.count; i++) { const x = v[i * 3], y = v[i * 3 + 1], z = v[i * 3 + 2], l = Math.hypot(x, y * 0.8, z) || 1; nn.setXYZ(i, x / l, (y * 0.8) / l, z / l); }
  const cap = new T.Group(); cap.position.set(0, 0.22, -0.02); cap.rotation.x = -0.1; const domeM = toon({ map: stripes('#6b4d45', KNIT, 44) }), foldM = toon({ map: stripes('#74554c', KNIT, 48) }); cap.add(new T.Mesh(dome, domeM)); const tip = new T.Group(); tip.add(P(domeM, 0.16, 0.6, -0.04, 0.36, 0.22, 0.34), P(domeM, 0.44, 0.52, -0.02, 0.22, 0.16, 0.2), P(domeM, 0.62, 0.36, 0.0, 0.13, 0.17, 0.13), P('#ffffff', 0.68, 0.16, 0.02, 0.14, 0.14, 0.14)); tip.visible = false; cap.add(tip); cap.add(part(new T.CylinderGeometry(1, 1.02, 1, 48, 1, false), foldM, 0, 0.11, 0, 0.68, 0.25, 0.6)); H.add(cap); root.add(H);
  // 腕。肩・ひじ・手の3点で決める
  const arm = () => { const a = { u: P(knit, 0, 0, 0, 0.19, 0.3, 0.19), f: P(knit, 0, 0, 0, 0.165, 0.26, 0.165), c: P(trim, 0, 0, 0, 0.13, 0.06, 0.13), h: P(SKIN, 0, 0, 0, 0.115, 0.125, 0.1) }; root.add(a.u, a.f, a.c, a.h); return a; }, L = arm(), R = arm(), d = new T.Vector3(), A = new T.Vector3(), B = new T.Vector3(), Q = new T.Vector3();
  const limb = (m, a, b, w) => { d.subVectors(b, a); const l = d.length() || 0.01; m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(w, l * 0.5 + w * 0.6, w); m.quaternion.setFromUnitVectors(UP, d.divideScalar(l)); };
  const bend = (a, s, e, h) => { A.set(...s); B.set(...e); Q.copy(h); limb(a.u, A, B, 0.19); limb(a.f, B, Q, 0.155); d.subVectors(Q, B).normalize(); a.c.position.copy(Q).addScaledVector(d, 0.0); a.c.quaternion.setFromUnitVectors(UP, d); a.h.position.copy(Q).addScaledVector(d, 0.11); };
  // 腕輪と、牛がらのスマホ
  const ring = part(new T.TorusGeometry(1, 0.13, 8, 28), '#dfe3ea', 0, 0, 0, 0.125); root.add(ring);
  const ph = new T.Group(), skin = toon({ map: tex(cv(96, 160, (g) => { g.fillStyle = '#fff6f0'; g.fillRect(0, 0, 96, 160); g.fillStyle = '#75493f'; for (const [x, y, a, b] of [[14, 60, 22, 16], [66, 78, 24, 20], [30, 128, 26, 18], [84, 140, 16, 14], [80, 26, 14, 18]]) { g.beginPath(); g.ellipse(x, y, a, b, x, 0, 7); g.fill(); } g.fillStyle = '#c9b6d6'; g.beginPath(); g.roundRect(6, 6, 42, 40, 10); g.fill(); g.fillStyle = '#3c3340'; g.beginPath(); g.arc(19, 18, 8, 0, 7); g.arc(33, 34, 8, 0, 7); g.fill(); })) }); ph.add(part(new T.BoxGeometry(0.24, 0.4, 0.035), '#75493f', 0, 0, 0)); const bk = new T.Mesh(new T.PlaneGeometry(0.23, 0.39), skin); bk.position.z = 0.02; ph.add(bk); root.add(ph);
  // 着替え
  const cache = {}; let look = ''; const wear = (k) => { if (look === k) return; look = k; const [m, c, p, a, b] = DRESS[k], q = (cache[k] ??= [m(), stripes(a[0], a[1], k === 'pj' ? 10 : 44), stripes(b[0], b[1], 48)]); knit.map = q[0]; domeM.map = q[1]; foldM.map = q[2]; trim.color.set(c); pants.color.set(p); tip.visible = k === 'pj'; };
  wear('knit'); const pose = (up) => { seat.visible = !up; stand.forEach((g) => (g.visible = up)); };
  const s = { l: new T.Vector3(0.42, 0.62, 0.5), r: new T.Vector3(-0.2, 1.0, 0.56), hy: 0, hx: 0.2, hz: 0 }, goal = new T.Vector3();
  // mood: phone=スマホを見る pet=なでる wave=手をふる watch=もちゃを見る。side は、もちゃのいる向き
  const step = (t, dt, mood, side) => {
    const k = 1 - Math.exp(-dt * 7), br = Math.sin(t * 1.9) * 0.012; body.scale.set(0.56 * (1 + br), 0.62 * (1 + br), 0.43 * (1 + br));
    const going = mood === 'walk', sw = going ? Math.sin(t * 7.5) : 0, free = going || mood === 'stand' || mood === 'sleep', high = mood === 'stretch'; ph.visible = !free && !high; ring.visible = look !== 'pj'; stand.forEach((g, n) => { g.rotation.x += ((n ? -sw : sw) * 0.55 - g.rotation.x) * Math.min(1, dt * 16); });
    if (free) goal.set(0.68, 0.55, 0.12 + sw * 0.34); else if (high) goal.set(0.62, 2.2 + Math.sin(t * 3) * 0.05, 0.1); else if (mood === 'pet') goal.set(1.0 + Math.sin(t * 5) * 0.12, 1.5, 0.52 + Math.cos(t * 5) * 0.05); else if (mood === 'wave') goal.set(0.86 + Math.sin(t * 11) * 0.13, 1.78, 0.34); else goal.set(0.4, 0.64, 0.52); s.l.lerp(goal, k);
    if (free) goal.set(-0.68, 0.55, 0.12 - sw * 0.34); else if (high) goal.set(-0.62, 2.2 - Math.sin(t * 3) * 0.05, 0.1); else goal.set(-0.17, mood === 'phone' ? 1.08 : 0.84, 0.6); s.r.lerp(goal, k); bend(L, [0.42, 1.18, 0.02], [high ? 0.72 : 0.66, high ? 1.7 : mood === 'wave' ? 1.12 : mood === 'pet' ? 1.1 : 0.8, 0.2], s.l); bend(R, [-0.42, 1.18, 0.02], [high ? -0.72 : -0.66, high ? 1.7 : 0.8, 0.24], s.r);
    ring.position.copy(L.c.position); ring.quaternion.copy(L.c.quaternion); ring.rotateX(Math.PI / 2); ph.position.set(s.r.x + 0.09, s.r.y + 0.13, s.r.z + 0.07); ph.rotation.set(-0.25, 0.1, -0.35);
    const hy = mood === 'phone' ? -0.12 + Math.sin(t * 0.5) * 0.06 : mood === 'wave' || free || high ? 0 : Math.max(-0.75, Math.min(0.75, side)), hx = mood === 'phone' ? 0.17 : mood === 'pet' ? 0.13 : 0.02; s.hy += (hy - s.hy) * k; s.hx += (hx - s.hx) * k; s.hz += ((mood === 'wave' ? Math.sin(t * 5) * 0.08 : mood === 'pet' ? -0.09 : 0) - s.hz) * k; H.rotation.set(s.hx, s.hy, s.hz);
    const m = maps[mood === 'sleep' ? 1 : mood === 'pet' || mood === 'wave' || high ? 2 : t % 4.3 < 0.14 ? 1 : 0]; if (mat.map !== m) mat.map = m;
  };
  return { root: all, man: root, cushion, step, wear, pose };
};
