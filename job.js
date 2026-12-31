// アルバイト「おむかえ係」の画面。ルールは jam.js、3Dは lib/three.js。絵はすべてコードで作る
import * as T from './lib/three.js';
import { Game, GRID, LOT, LOOP, VIP, getJob, loopPoint, DIRS, scanPath } from './jam.js';
import { COLOR, INK } from './art.js';
import { play } from './sound.js';
const HUE = [...COLOR.map((c) => c.bg), '#a9754f'], HI = [...COLOR.map((c) => c.hi), '#e3bf9c'], ROAD = -LOT.hz - 0.85, PARK = ROAD - 2.05, SIDE = LOT.hx + 0.75;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, ease = (t) => t * t * (3 - 2 * t), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const slotX = (s) => (s === VIP ? -4.1 : -2.95 + s * 1.175);
// ---- 部品 ----
const round = (w, h, d, r, n = 3) => { // 角の丸い箱
  const g = new T.BoxGeometry(w, h, d, n * 2, n * 2, n * 2).toNonIndexed(), p = g.attributes.position, N = g.attributes.normal, X = w / 2 - r, Y = h / 2 - r, Z = d / 2 - r;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = clamp(x, -X, X), b = clamp(y, -Y, Y), c = clamp(z, -Z, Z), u = x - a, v = y - b, t = z - c, l = Math.hypot(u, v, t) || 1; p.setXYZ(i, a + (u / l) * r, b + (v / l) * r, c + (t / l) * r); N.setXYZ(i, u / l, v / l, t / l); }
  return g;
};
const fuse = (parts) => { // [形, 色, x, y, z] をひとつの形にまとめる
  const P = [], N = [], C = []; for (const [g0, col, x = 0, y = 0, z = 0] of parts) { const g = g0.index ? g0.toNonIndexed() : g0, p = g.attributes.position, n = g.attributes.normal, c = new T.Color(col); for (let i = 0; i < p.count; i++) { P.push(p.getX(i) + x, p.getY(i) + y, p.getZ(i) + z); N.push(n.getX(i), n.getY(i), n.getZ(i)); C.push(c.r, c.g, c.b); } }
  const g = new T.BufferGeometry(); for (const [k, a] of [['position', P], ['normal', N], ['color', C]]) g.setAttribute(k, new T.Float32BufferAttribute(a, 3)); return g;
};
const ball = (r, sx = 1, sy = 1, sz = 1, d = 2) => new T.IcosahedronGeometry(r, d).scale(sx, sy, sz), cone = (r, h) => new T.ConeGeometry(r, h, 10), tube = (r, h) => new T.CylinderGeometry(r, r, h, 14);
const flat = (pts, y) => { const g = new T.BufferGeometry(), v = [], n = []; for (const [x, z] of pts) { v.push(x, y, z); n.push(0, 1, 0); } g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); return g; };
const arrow = (y, s = 1) => flat([[0.52, 0], [0.12, -0.27], [0.12, 0.27], [0.14, -0.1], [-0.45, -0.1], [-0.45, 0.1], [0.14, -0.1], [-0.45, 0.1], [0.14, 0.1]].map(([x, z]) => [x * s, z * s]), y);
const picture = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
// 猫耳のおむかえ車。+x が前
const carShape = (len, col, top) => fuse([
  [round(len, 0.42, 0.88, 0.18), col, 0, 0.36, 0], [round(len * 0.8, 0.42, 0.78, 0.16), col, -len * 0.05, 0.68, 0], [round(len * 0.82, 0.2, 0.8, 0.06), '#50607a', -len * 0.05, 0.68, 0], [round(len * 0.72, 0.06, 0.66, 0.03), top, -len * 0.05, 0.9, 0], [round(0.09, 0.13, 0.62, 0.04), '#fffaf1', len / 2, 0.24, 0],
  ...[-1, 1].flatMap((k) => [[tube(0.17, 0.1).rotateX(Math.PI / 2), '#4a3d46', len * 0.3, 0.17, k * 0.42], [tube(0.17, 0.1).rotateX(Math.PI / 2), '#4a3d46', -len * 0.3, 0.17, k * 0.42], [ball(0.075, 0.6, 1, 1, 1), '#fff6c8', len / 2 - 0.01, 0.42, k * 0.28], [cone(0.15, 0.27), col, len * 0.29, 1.0, k * 0.24], [cone(0.085, 0.17), '#ffc2cb', len * 0.29 + 0.05, 0.99, k * 0.24], [ball(0.05, 1, 0.6, 1, 1), '#ff9aa5', len / 2 - 0.04, 0.33, k * 0.38]]),
  [ball(0.045, 0.7, 1, 1.3, 1), '#ff8597', len / 2 + 0.03, 0.35, 0],
]);
const catShape = (col, hi) => fuse([[ball(0.15, 1, 1.05, 0.9, 1), col, 0, 0.17, 0], [ball(0.19, 1.08, 0.94, 0.95, 2), col, 0, 0.43, 0], [ball(0.1, 1.15, 0.75, 0.6, 1), '#fffaf1', 0, 0.385, 0.12], ...[-1, 1].flatMap((k) => [[cone(0.075, 0.15), col, k * 0.115, 0.62, 0], [cone(0.04, 0.08), '#ffc2cb', k * 0.115, 0.61, 0.035], [ball(0.024, 1, 1.25, 0.6, 1), '#3f2d28', k * 0.08, 0.455, 0.175], [ball(0.05, 1, 1, 1, 1), hi, k * 0.08, 0.05, 0.05]]), [ball(0.018, 1.3, 1, 1, 0), '#ff8597', 0, 0.415, 0.19]]);

export class Job {
  // on: { coin(n,x,y), win(rank,cars), lose(), tip(text), hud() }
  constructor(canvas, on) {
    this.cv = canvas; this.on = on; const r = (this.r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })); r.outputColorSpace = T.SRGBColorSpace;
    this.scene = new T.Scene(); this.cam = new T.PerspectiveCamera(24, 1, 1, 90); this.scene.add(new T.HemisphereLight(0xffffff, 0xe2c4b4, 1.5)); const sun = new T.DirectionalLight(0xfff4e2, 1.65); sun.position.set(-5, 12, 6); this.scene.add(sun);
    const ramp = new T.DataTexture(new Uint8Array([150, 205, 255, 255]), 4, 1, T.RedFormat); ramp.minFilter = ramp.magFilter = T.NearestFilter; ramp.needsUpdate = true;
    this.toon = new T.MeshToonMaterial({ vertexColors: true, gradientMap: ramp }); this.white = new T.MeshBasicMaterial({ color: 0xffffff }); this.line = new T.MeshBasicMaterial({ color: new T.Color(INK), side: 1 }); this.dark = new T.MeshBasicMaterial({ color: 0x5b4660, transparent: true, opacity: 0.2, depthWrite: false });
    this.cars = {}; this.cats = HUE.map((c, i) => catShape(c, HI[i])); this.world = new T.Group(); this.scene.add(this.world); this.g = null; this.time = 0; this.pool = []; this.floor();
    canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); this.press(e.clientX, e.clientY); }); addEventListener('resize', () => this.fit()); new ResizeObserver(() => this.fit()).observe(canvas);
  }
  mesh(g, m, to = this.scene) { const q = new T.Mesh(g, m); to.add(q); return q; }
  floor() {
    const P = [], pad = (w, d, x, z, c, y, r = 0.3) => P.push([round(w, 0.1, d, 0.05), c, x, y - 0.05, z]);
    pad(30, 34, 0, -3, '#bfe3a6', -0.16); pad(SIDE * 2 + 1.7, LOT.hz * 2 + 3.6, 0, 0, '#b7abc4', -0.08); pad(LOT.hx * 2 + 0.5, LOT.hz * 2 + 0.4, 0, 0, '#ded3e6', -0.03);
    for (let i = -4; i <= 4; i++) P.push([round(0.5, 0.02, 0.07, 0.01), '#fffaf1', i * 1.15, 0.0, ROAD + 0.12]);
    pad(9.9, 2.5, 0, PARK, '#b3a7c0', -0.06); pad(9.6, 4.6, 0, LOOP.cz, '#ffe2c4', -0.05); pad(5.6, 1.7, 0, LOOP.cz, '#a5d98f', 0.02);
    for (const [x, z, s] of [[-1.8, 0, 1], [1.8, 0.05, 0.95], [0, -0.05, 1.2]]) P.push([tube(0.08, 0.3), '#a9754f', x, 0.15, LOOP.cz + z], [ball(0.36 * s, 1, 0.95, 1, 1), '#7cc47a', x, 0.55, LOOP.cz + z], [ball(0.22 * s, 1, 1, 1, 1), '#95d78d', x + 0.08, 0.78, LOOP.cz + z]);
    for (const k of [-1, 1]) for (let i = 0; i < 9; i++) P.push([ball(0.16, 1, 0.8, 1, 1), '#7cc47a', k * 5.5, 0.05, -11.6 + i * 0.6], [ball(0.06, 1, 1, 1, 0), i % 2 ? '#ff9aa5' : '#ffe066', k * 5.5, 0.2, -11.6 + i * 0.6]);
    P.push([round(1.5, 0.05, 0.5, 0.02), '#ff97a8', 0, 0.0, LOOP.cz + LOOP.r + 0.72]); this.mesh(fuse(P), this.toon);
  }
  fit() {
    const b = this.cv.getBoundingClientRect(); if (!b.width || !b.height) return; this.r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); this.r.setSize(b.width, b.height, false); const c = this.cam; c.aspect = b.width / b.height;
    const z = -4.0, a = 1.0, half = 5.35, tall = 7.75, t = Math.tan((c.fov * Math.PI) / 360), d = Math.max(half / (t * c.aspect), tall / t) + 1.5; c.position.set(0, Math.sin(a) * d, z + Math.cos(a) * d); c.lookAt(0, 0, z); c.updateProjectionMatrix();
  }
  start(n) {
    this.n = n; this.stage = getJob(n); const g = (this.g = new Game(this.stage)); this.done = false; this.tool = null; this.extra = 0; this.jobs = []; this.fly = []; this.bits?.forEach((b) => (b.q.visible = false)); this.shift = { L: 0, R: 0 }; this.world.clear(); this.pool = []; this.v = g.vehicles.map((v) => this.car(v)); this.pads = Array.from({ length: 8 }, (_, s) => this.pad(s)); this.idle = 0; this.fit(); this.on.hud();
  }
  car(v) {
    const len = v.len, key = len.toFixed(1) + v.color, G = new T.Group(); this.world.add(G); this.cars[key] ??= carShape(len, HUE[v.color], HI[v.color]); const body = new T.Group(); G.add(body);
    const shell = new T.Mesh(this.cars[key], this.toon), hull = new T.Mesh((this.cars['o' + len.toFixed(1)] ??= fuse([[round(len + 0.09, 0.5, 0.97, 0.22), '#000', 0, 0.36, 0], [round(len * 0.8 + 0.09, 0.5, 0.87, 0.2), '#000', -len * 0.05, 0.69, 0], ...[-1, 1].map((k) => [cone(0.2, 0.38), '#000', len * 0.29, 1.02, k * 0.24])])), this.line), top = new T.Mesh((this.cars.arrow ??= arrow(0.945, 0.92)), this.white), sh = new T.Mesh((this.cars['s' + len.toFixed(1)] ??= round(len + 0.2, 0.01, 1.05, 0.004)), this.dark); sh.position.y = 0.012; top.position.x = -len * 0.05; body.add(shell, hull, top); G.add(sh); G.position.set(v.x, 0, v.z); G.rotation.y = -v.ang;
    const o = { v, G, body, shell, top, sh, key, bump: 0, pop: 0, shake: 0 }; if (v.hidden) this.mask(o, true); return o;
  }
  mask(o, on) { const L = o.v.len, k = L.toFixed(1); if (on) { o.shell.geometry = this.cars['h' + k] ??= carShape(L, '#5b5468', '#78708a'); this.q ??= new T.MeshBasicMaterial({ map: picture(96, 96, (g) => { g.fillStyle = '#fff'; g.font = '900 88px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('？', 48, 54); }), transparent: true }); o.q = new T.Mesh((this.cars.q ??= new T.PlaneGeometry(0.62, 0.62).rotateX(-Math.PI / 2)), this.q); o.q.position.set(-L * 0.05, 0.96, 0); o.q.rotation.y = o.v.ang; o.body.add(o.q); o.top.visible = false; } else { o.shell.geometry = this.cars[o.key] ??= carShape(L, HUE[o.v.color], HI[o.v.color]); o.q?.removeFromParent(); o.top.visible = true; o.v.hidden = false; o.pop = 1; } }
  pad(s) {
    const c = document.createElement('canvas'); c.width = 96; c.height = 224; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const m = this.mesh(new T.PlaneGeometry(0.98, 2.3).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }), this.world); m.position.set(slotX(s), 0.03, PARK);
    const lc = document.createElement('canvas'); lc.width = 128; lc.height = 64; const lt = new T.CanvasTexture(lc); lt.colorSpace = T.SRGBColorSpace; const label = this.mesh(new T.PlaneGeometry(0.98, 0.49), new T.MeshBasicMaterial({ map: lt, transparent: true, depthTest: false }), this.world); label.renderOrder = 9; label.visible = false; return { s, c, t, lc, lt, m, label, sig: '', num: '' };
  }
  drawPad(p) {
    const g = this.g, open = p.s === VIP || p.s < g.open, sig = (open ? 'o' : 'x') + (p.s === VIP ? 'v' : ''); if (sig !== p.sig) { p.sig = sig; const c = p.c.getContext('2d'); c.clearRect(0, 0, 96, 224); c.lineWidth = 7; c.setLineDash(open ? [] : [16, 12]); c.strokeStyle = p.s === VIP ? '#ffd65c' : open ? '#fffaf1' : '#d5cbe0'; c.fillStyle = p.s === VIP ? 'rgba(255,224,102,.35)' : open ? 'rgba(255,255,255,.22)' : 'rgba(0,0,0,0)'; c.beginPath(); c.roundRect(6, 6, 84, 212, 22); c.fill(); c.stroke(); c.setLineDash([]); if (p.s === VIP) { c.fillStyle = '#fff3b0'; c.font = '900 30px "Zen Maru Gothic",sans-serif'; c.textAlign = 'center'; c.fillText('特別', 48, 122); } p.t.needsUpdate = true; } p.m.visible = open || p.s === g.open;
    const id = g.slots[p.s], v = id >= 0 ? g.vehicles[id] : null, num = v && v.state === 'parked' ? `${Math.max(0, v.cap - v.count - v.incoming)}` : ''; p.label.visible = !!num && num !== '0'; if (num && num !== p.num) { p.num = num; const c = p.lc.getContext('2d'); c.clearRect(0, 0, 128, 64); c.fillStyle = '#fffaf1'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.roundRect(6, 6, 116, 52, 24); c.fill(); c.stroke(); c.fillStyle = INK; c.font = '900 38px "Zen Maru Gothic",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('あと' + num, 64, 34, 104); p.lt.needsUpdate = true; } if (p.label.visible) { p.label.position.set(slotX(p.s), 1.35, PARK + 0.95); p.label.quaternion.copy(this.cam.quaternion); }
  }
  screen(x, y, z) { const v = new T.Vector3(x, y, z).project(this.cam), b = this.cv.getBoundingClientRect(); return [b.left + ((v.x + 1) / 2) * b.width, b.top + ((1 - v.y) / 2) * b.height]; }
  press(cx, cy) {
    if (!this.g || this.done || this.lock) return; const b = this.cv.getBoundingClientRect(), rc = (this.rc ??= new T.Raycaster()); rc.setFromCamera(new T.Vector2(((cx - b.left) / b.width) * 2 - 1, -((cy - b.top) / b.height) * 2 + 1), this.cam); const P = (h) => { const o = rc.ray.origin, d = rc.ray.direction, t = (h - o.y) / d.y; return [o.x + d.x * t, o.z + d.z * t]; };
    const [x, z] = P(0.55); if (Math.abs(x) > LOT.hx + 0.6 || Math.abs(z) > LOT.hz + 0.6) { const [px, pz] = P(0); if (Math.abs(pz - PARK) < 1.2 && Math.abs(px - slotX(this.g.open)) < 0.6 && this.g.open < 7) this.on.more(); return; }
    const v = this.g.vehicleAt(x, z); if (!v) return; this.tap(v.id);
  }
  tap(id) {
    this.idle = 0; const g = this.g, o = this.v[id]; if (this.tool === 'lift') { this.tool = null; if (!g.canLift()) return this.on.tip('待つ場所が、いっぱいだよ'); if (o.v.hidden) this.mask(o, false); const r = g.lift(id); this.drive(o, r.slot, true); this.on.used('lift'); return; }
    const r = g.tap(id);
    if (r.type === 'blocked') { o.bump = 0.42; o.far = Math.min(r.dist, 1.4) + 0.06; if (this.v[r.blocker]) this.v[r.blocker].shake = 0.35; play.no(); if (o.v.hidden) this.on.tip('道があくと、色が分かるよ'); }
    else if (r.type === 'noslot') { o.shake = 0.35; play.no(); this.on.tip('待つ場所が、いっぱいだよ'); }
    else if (r.type === 'go') { this.drive(o, r.slot); play.go(); }
  }
  drive(o, s, lift) {
    const v = o.v, [dx, dz] = DIRS[v.dir], X = slotX(s), path = [[v.x, v.z]]; o.lift = lift ? 0 : undefined; if (lift) { o.from = [v.x, v.z]; o.to = [X, PARK]; o.a0 = -v.ang; play.make(); return; }
    if (dz < 0) path.push([v.x, ROAD]); else if (dx) path.push([dx * SIDE, v.z], [dx * SIDE, ROAD]); else { const k = v.x < 0 ? -1 : 1; path.push([v.x, LOT.hz + 0.8], [k * SIDE, LOT.hz + 0.8], [k * SIDE, ROAD]); } path.push([X, ROAD], [X, PARK]);
    // 角を丸める
    const q = [path[0]]; for (let i = 1; i < path.length - 1; i++) { const [a, b, c] = [path[i - 1], path[i], path[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), M = Math.hypot(c[0] - b[0], c[1] - b[1]), r = Math.min(0.8, L / 2, M / 2); if (r < 0.05) continue; const A = [b[0] - ((b[0] - a[0]) / L) * r, b[1] - ((b[1] - a[1]) / L) * r], C = [b[0] + ((c[0] - b[0]) / M) * r, b[1] + ((c[1] - b[1]) / M) * r]; for (let k = 0; k <= 6; k++) { const t = k / 6; q.push([(1 - t) ** 2 * A[0] + 2 * t * (1 - t) * b[0] + t * t * C[0], (1 - t) ** 2 * A[1] + 2 * t * (1 - t) * b[1] + t * t * C[1]]); } } q.push(path.at(-1)); const d = [0]; for (let i = 1; i < q.length; i++) d.push(d[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); Object.assign(o, { path: q, d, run: 0, vel: 3, clearAt: v.len + 0.2 + (dx ? LOT.hx - dx * v.x : LOT.hz - dz * v.z) });
  }
  use(k) {
    if (this.done) return false; const g = this.g; if (k === 'slot') { if (!g.addSlot()) return this.on.tip('これ以上は、ふやせないよ'), false; play.make(); return true; }
    if (k === 'mix') { const c = g.shuffleColors(); if (!c.length) return this.on.tip('まぜられる車がないよ'), false; for (const id of c) { const o = this.v[id], v = o.v; o.key = v.len.toFixed(1) + v.color; o.pop = 1; if (!v.hidden) o.shell.geometry = this.cars[o.key] ??= carShape(v.len, HUE[v.color], HI[v.color]); } play.ring(); return true; }
    this.tool = this.tool === 'lift' ? null : 'lift'; if (this.tool) this.on.tip('つり上げる車をタップ'); return null;
  }
  resume() { this.done = false; }
  cat(i, c, x, y, z, s = 1, turn = 0) { let m = this.pool[i]; if (!m) { m = this.pool[i] = new T.Mesh(this.cats[c], this.toon); this.world.add(m); } m.visible = true; if (m.geometry !== this.cats[c]) m.geometry = this.cats[c]; m.position.set(x, y, z); m.scale.setScalar(s * 1.32); m.rotation.y = turn; return i + 1; }
  spark(x, y, z, cols, n = 10, v = 2.4) { this.bits ??= []; if (calm) n = 3; for (let i = 0; i < n; i++) { let b = this.bits.find((e) => e.l <= 0); if (!b) { if (this.bits.length > 90) return; b = { q: new T.Mesh((this.dot ??= new T.IcosahedronGeometry(0.08, 0)), new T.MeshBasicMaterial({ color: 0xffffff })) }; this.scene.add(b.q); this.bits.push(b); } const a = Math.random() * 6.28; b.l = b.L = 0.5 + Math.random() * 0.4; b.v = [Math.cos(a) * v * Math.random(), 2 + Math.random() * v, Math.sin(a) * v * Math.random()]; b.q.position.set(x, y, z); b.q.material.color.set(cols[i % cols.length]); b.q.visible = true; } }
  frame(dt) {
    const g = this.g; if (!g) return; this.time += dt; this.idle += dt; const t = this.time;
    if (!this.done && !this.lock) for (const e of g.update(dt)) { if (e.type === 'feed') { this.shift[e.side]++; continue; } const p = loopPoint(e.u); this.fly.push({ c: e.color, id: e.id, x: p.x, z: p.z + (e.lane - 0.5) * LOOP.laneW, t: 0 }); }
    for (const o of this.v) {
      const v = o.v; if (o.gone) continue; const G = o.G; let hop = 0, sx = 1, sy = 1;
      if (v.hidden && v.state === 'board' && g.canExit(v.id)) { this.mask(o, false); play.pop(3); this.spark(v.x, 1, v.z, ['#fff', HUE[v.color]], 8); }
      if (o.path) { const L = o.d.at(-1); o.vel = Math.min(15, o.vel + 26 * dt, 3 + Math.sqrt(Math.max(0, L - o.run)) * 6); o.run += o.vel * dt; if (o.run > o.clearAt) g.leftBoard(v.id); let i = 1; while (i < o.d.length - 1 && o.d[i] < o.run) i++; const u = clamp((o.run - o.d[i - 1]) / (o.d[i] - o.d[i - 1] || 1)), a = o.path[i - 1], b = o.path[i]; G.position.set(a[0] + (b[0] - a[0]) * u, 0, a[1] + (b[1] - a[1]) * u); const want = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); let q = want - G.rotation.y; q = Math.atan2(Math.sin(q), Math.cos(q)); G.rotation.y += q * Math.min(1, dt * 20); hop = Math.abs(Math.sin(o.run * 2.6)) * 0.05; if (o.run >= L) { o.path = null; G.rotation.y = Math.PI / 2; g.arrived(v.id); o.pop = 0.7; play.land(); } }
      else if (o.lift !== undefined) { o.lift += dt / 0.9; const u = ease(clamp(o.lift)); G.position.set(o.from[0] + (o.to[0] - o.from[0]) * u, Math.sin(clamp(o.lift) * Math.PI) * 3, o.from[1] + (o.to[1] - o.from[1]) * u); let q = Math.PI / 2 - o.a0; q = Math.atan2(Math.sin(q), Math.cos(q)); G.rotation.y = o.a0 + q * u; if (o.lift >= 1) { o.lift = undefined; G.position.y = 0; g.arrived(v.id); o.pop = 1; play.land(); } }
      else if (o.up !== undefined) { // 満員。風船で空へ
        o.up += dt; const u = clamp((o.up - 0.45) / 1.15); if (o.balloon) { const s = 0.2 + ease(clamp(o.up / 0.45)) * 0.8; o.balloon.scale.setScalar(s); } G.position.y = u * u * 13; G.position.x = o.x0 + Math.sin(u * 4) * 0.5 * u; G.rotation.z = Math.sin(o.up * 5) * 0.08; o.sh.visible = u < 0.05; if (u > 0.25 && v.state !== 'gone') g.departed(v.id); if (u >= 1) { o.gone = true; G.visible = false; } }
      if (o.bump > 0) { o.bump -= dt; const k = Math.sin(clamp(1 - o.bump / 0.42) * Math.PI) * o.far, [dx, dz] = DIRS[v.dir]; if (v.state === 'board') G.position.set(v.x + dx * k, 0, v.z + dz * k); if (o.bump <= 0 && v.state === 'board') G.position.set(v.x, 0, v.z); }
      if (o.pop > 0) { o.pop = Math.max(0, o.pop - dt * 3.2); const k = Math.sin((1 - o.pop) * 9) * o.pop * 0.16; sx = 1 + k; sy = 1 - k; } if (o.shake > 0) o.shake -= dt; o.body.position.set(o.shake > 0 ? Math.sin(o.shake * 60) * 0.05 : 0, hop, 0); o.body.scale.set(sx, sy, sx);
      if (this.tool === 'lift' && v.state === 'board') o.body.position.y += Math.abs(Math.sin(t * 6 + v.id)) * 0.1; else if (this.idle > 7 && !this.done && v.state === 'board' && g.canExit(v.id) && this.good(v)) o.body.position.y += Math.abs(Math.sin(t * 6)) * 0.16;
    }
    // お客さん
    let i = 0; const { lanes: K, N, sp } = LOOP; for (let k = 0; k < N; k++) for (let l = 0; l < K; l++) { const c = g.ring[l * N + k]; if (c < 0) continue; const p = loopPoint((k + g.offset) * sp), w = (l - (K - 1) / 2) * LOOP.laneW; i = this.cat(i, c, p.x + p.tz * -w, Math.abs(Math.sin(t * 9 + k * 1.7 + l)) * 0.07, p.z + p.tx * w, 1, Math.atan2(p.tx, p.tz) * 0.35); }
    for (const [side, from, to, k] of [['L', Math.max(g.feed, 0), g.split, -1], ['R', Math.max(g.feed, g.split), g.queue.length, 1]]) { this.shift[side] = Math.max(0, this.shift[side] - dt * Math.max(8, this.shift[side] * 8)); const e = loopPoint(k < 0 ? LOOP.entryL : LOOP.entryR); for (let j = 0; j < Math.min(24, to - from); j++) { const u = Math.max(0, (j >> 1) + this.shift[side] / 2) * 0.5, a = Math.min(u, 1.1), b = u - a, w = (j % 2 ? 1 : -1) * 0.25; i = this.cat(i, g.queue[from + j], e.x + k * (b + a * 0.55) + (b > 0 ? 0 : w), Math.abs(Math.sin(t * 3 + j)) * 0.03, e.z - 0.5 - a * 0.75 + (b > 0 ? w : 0)); } }
    for (const f of this.fly) { f.t += dt / 0.42; const o = this.v[f.id], u = clamp(f.t), P = o.G.position; i = this.cat(i, f.c, f.x + (P.x - f.x) * u, Math.sin(u * Math.PI) * 1.5 + u * 0.7, f.z + (P.z - f.z) * u, 1 - u * 0.25); if (f.t >= 1) { o.pop = Math.max(o.pop, 0.55); play.pop(Math.min(8, o.v.count)); if (g.boarded(f.id)) this.leave(o); } }
    this.fly = this.fly.filter((f) => f.t < 1); for (; i < this.pool.length; i++) this.pool[i].visible = false;
    for (const p of this.pads) this.drawPad(p); for (const b of this.bits || []) if (b.l > 0) { b.l -= dt; b.v[1] -= 9 * dt; b.q.position.x += b.v[0] * dt; b.q.position.y += b.v[1] * dt; b.q.position.z += b.v[2] * dt; b.q.scale.setScalar(Math.max(0.01, b.l / b.L)); if (b.l <= 0) b.q.visible = false; }
    if (!this.done && !this.fly.length) { const s = g.status(); if (s === 'clear' && this.v.every((o) => o.gone || o.up > 0.9)) { this.done = true; this.on.win(this.stage.rank, this.v.length); } else if (s === 'over') { this.done = true; this.on.lose(g.remaining); } }
    this.r.render(this.scene, this.cam);
  }
  good(v) { return this.g.ring.includes(v.color); }
  leave(o) { const v = o.v, G = o.G; this.g.depart(v.id); o.up = 0; o.x0 = G.position.x; const b = (o.balloon = new T.Mesh((this.cars.balloon ??= fuse([...[[-0.32, 2.5, '#ff9aa5'], [0.32, 2.55, '#ffe066'], [0, 2.85, '#8fd8cd']].flatMap(([x, y, c]) => [[ball(0.34, 1, 1.12, 1, 2), c, 0, y, x], [ball(0.07, 1, 1, 1, 1), '#fff', 0.2, y + 0.2, x + 0.12], [tube(0.014, y - 1.1), '#fffaf1', 0, (y + 0.9) / 2, x * 0.5]])])), this.toon)); G.add(b); b.scale.setScalar(0.2); play.full(); this.spark(G.position.x, 1.2, G.position.z, ['#ffe066', '#fff', HUE[v.color]], 14); this.on.coin(...this.screen(G.position.x, 1.2, G.position.z)); }
}
