// アルバイト（送迎の渋滞パズル）のルールと面づくり。画面には触れない。元は同じ作者の nyanko-jam
//  駐車場：矢印の向きに道があいていれば、車を出せる → 待機場所に入る
//  お客さん：輪は LOOP.N 個のマス。1マスに同じ色の4匹が入り、マスごと回る。空いたマスが列の入口に来たら、その列の先頭が入る。のりばの前で、同じ色の車に乗る。満員で出発
import { rng } from './engine.js';
import { SEEDS } from './jobs.js';
export const GRID = { w: 28, h: 28, cell: 0.44 }; // 駐車場のマス。画面では TURN だけ右へ傾けて見せる
export const LOT = { hx: GRID.w * GRID.cell / 2, hz: GRID.h * GRID.cell / 2, X: 5.05, Z: 4.75 }; // X,Z は車を置く範囲
export const TURN = 0.42;
export const spin = (x, z) => [x * Math.cos(TURN) - z * Math.sin(TURN), x * Math.sin(TURN) + z * Math.cos(TURN)], unspin = (x, z) => [x * Math.cos(TURN) + z * Math.sin(TURN), -x * Math.sin(TURN) + z * Math.cos(TURN)];
export const MAX_SLOTS = 7, VIP = 7; // スロット0..6＋特別スロット(7)
// 定員は4の倍数。お客さんは4匹で1列（同じ色）のまま動き、列ごと乗る
export const SIZES = { S: { len: 3, wid: 2, cap: 12 }, M: { len: 4, wid: 2, cap: 16 }, L: { len: 5, wid: 2, cap: 24 } };
export const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];      // 右・下(手前)・左・上(奥)
export const NCOLORS = 9;
// 輪。4列の道を、N個のマスがすき間なくつながって回る。1マスは、横一列にならんだ同じ色の4匹
export const LOOP = { cx: 0, cz: -13.1, hx: 1.85, r: 1.7, lanes: 4, N: 35, speed: 7 }; // speed=1秒に進むマス数
LOOP.P = 4 * LOOP.hx + 2 * Math.PI * LOOP.r;
LOOP.sp = LOOP.P / LOOP.N; // マスの大きさは、1周をちょうど等分した長さ（余りが出ると、すき間と、1周ごとの飛びになる）
LOOP.gateU = 3 * LOOP.hx + Math.PI * LOOP.r;
LOOP.entry = [4 * LOOP.hx + 1.7 * Math.PI * LOOP.r, 2 * LOOP.hx + 0.3 * Math.PI * LOOP.r]; // 左の列・右の列が入る所
export function loopPoint(u) {
  const { cx, cz, hx, r, P } = LOOP;
  u = ((u % P) + P) % P;
  const top = cz - r, bot = cz + r;
  if (u < 2 * hx) return { x: -hx + u, z: top, tx: 1, tz: 0 };
  u -= 2 * hx;
  if (u < Math.PI * r) { const a = u / r; return { x: hx + Math.sin(a) * r, z: cz - Math.cos(a) * r, tx: Math.cos(a), tz: Math.sin(a) }; }
  u -= Math.PI * r;
  if (u < 2 * hx) return { x: hx - u, z: bot, tx: -1, tz: 0 };
  u -= 2 * hx;
  const a = u / r; return { x: -hx - Math.sin(a) * r, z: cz + Math.cos(a) * r, tx: -Math.cos(a), tz: -Math.sin(a) };
}

// ---------- 車の形 ----------
export function footprint(v) { // マス単位の幅・高さ
  const { len, wid } = SIZES[v.size];
  return v.dir % 2 === 0 ? { w: len, h: wid } : { w: wid, h: len };
}
export function cellsOf(v) {
  const f = footprint(v), out = [];
  for (let x = v.gx; x < v.gx + f.w; x++) for (let z = v.gz; z < v.gz + f.h; z++) out.push([x, z]);
  return out;
}
export function inLot(x, z) { return x >= 0 && z >= 0 && x < GRID.w && z < GRID.h; }
export function worldOf(v) {
  const f = footprint(v), c = GRID.cell;
  return { x: (v.gx + f.w / 2) * c - LOT.hx, z: (v.gz + f.h / 2) * c - LOT.hz, ang: [0, Math.PI / 2, Math.PI, -Math.PI / 2][v.dir] };
}
// 進路を調べる：clear=駐車場の外まで出られる / steps=ぶつかるまでのマス数 / blocker=相手
export function scanPath(v, occ, self) {
  const f = footprint(v), [dx, dz] = DIRS[v.dir];
  let lanes, start, steps = 0;
  if (dx) { lanes = []; for (let i = 0; i < f.h; i++) lanes.push(v.gz + i); start = dx > 0 ? v.gx + f.w : v.gx - 1; }
  else { lanes = []; for (let i = 0; i < f.w; i++) lanes.push(v.gx + i); start = dz > 0 ? v.gz + f.h : v.gz - 1; }
  for (let p = start; ; p += dx || dz) {
    for (const l of lanes) {
      const x = dx ? p : l, z = dx ? l : p;
      if (!inLot(x, z)) return { clear: true, steps };
      const o = occ[z * GRID.w + x];
      if (o >= 0 && o !== self) return { clear: false, steps, blocker: o };
    }
    steps++;
  }
}
// 出庫で通るマス（出庫中は予約して他の車と重ならないようにする）
export function pathCells(v) {
  const out = [], f = footprint(v), [dx, dz] = DIRS[v.dir];
  if (dx) { for (let x = dx > 0 ? v.gx + f.w : v.gx - 1; x >= 0 && x < GRID.w; x += dx) for (let i = 0; i < f.h; i++) out.push([x, v.gz + i]); }
  else { for (let z = dz > 0 ? v.gz + f.h : v.gz - 1; z >= 0 && z < GRID.h; z += dz) for (let i = 0; i < f.w; i++) out.push([v.gx + i, z]); }
  return out;
}
export function buildOcc(vs, alive = () => true) {
  const occ = new Int16Array(GRID.w * GRID.h).fill(-1);
  vs.forEach((v, i) => { if (alive(v, i)) for (const [x, z] of cellsOf(v)) occ[z * GRID.w + x] = i; });
  return occ;
}

// ---------- ゲーム ----------
export class Game {
  constructor(stage) {
    this.stage = stage;
    this.id = stage.id;
    this.vehicles = stage.vehicles.map((v, i) => {
      const S = SIZES[v.size];
      return { id: i, gx: v.gx, gz: v.gz, dir: v.dir, size: v.size, color: v.color, cap: v.cap || S.cap, len: S.len * GRID.cell - 0.08, wid: S.wid * GRID.cell - 0.08, ...worldOf(v), hidden: !!v.hidden, state: 'board', left: false, slot: -1, count: 0, incoming: 0 };
    });
    this.occ = buildOcc(this.vehicles);
    this.side = stage.passengers.map((q) => q.slice()); // [左の列, 右の列]
    this.fed = [0, 0]; this.total = (this.side[0].length + this.side[1].length) * LOOP.lanes; // 中身は1つ＝同じ色の4匹の列
    this.qi = 0;                                    // 乗車が決まった人数
    this.slots = Array(8).fill(-1);
    this.open = stage.slots;
    this.itemsUsed = false;
    const N = LOOP.N;
    this.ring = new Int8Array(N).fill(-1);
    this.offset = 0;
    for (let k = N - 1; k >= 0; k--) { const s = this.may(0) ? 0 : 1; if (this.left(s)) this.ring[k] = this.next(s); } // はじめは全部のマスがうまっている
  }
  left(s) { return this.side[s].length - this.fed[s]; } // まだ待っている列の数
  // 空いたマスが入口に来たら、待っている猫がいれば必ず入る（ゆずり合いや人数の制限はない）
  may(s) { return this.left(s) > 0; }
  next(s) { return this.side[s][this.fed[s]++]; }
  get remaining() { return this.total - this.qi; }

  // ---- 駐車場 ----
  canExit(id) { const v = this.vehicles[id]; return v.state === 'board' && scanPath(v, this.occ, id).clear; }
  vehicleAtCell(cx, cz) { if (!inLot(cx, cz)) return null; const o = this.occ[cz * GRID.w + cx]; return o >= 0 && this.vehicles[o].state === 'board' ? this.vehicles[o] : null; }
  vehicleAt(x, z) { // ワールド座標 → 車（少しずれても拾う）
    const cx = Math.floor((x + LOT.hx) / GRID.cell), cz = Math.floor((z + LOT.hz) / GRID.cell);
    const v = this.vehicleAtCell(cx, cz); if (v) return v;
    let best = null, bd = 0.6;
    for (const u of this.vehicles) { if (u.state !== 'board') continue; const f = footprint(u); const dx = Math.max(0, Math.abs(x - u.x) - f.w * GRID.cell / 2), dz = Math.max(0, Math.abs(z - u.z) - f.h * GRID.cell / 2); const d = Math.hypot(dx, dz); if (d < bd) { bd = d; best = u; } }
    return best;
  }
  freeSlot() { for (let s = 0; s < this.open; s++) if (this.slots[s] < 0) return s; return -1; }
  tap(id) {
    const v = this.vehicles[id];
    if (!v || v.state !== 'board') return { type: 'busy' };
    const p = scanPath(v, this.occ, id);
    if (!p.clear) return { type: 'blocked', dist: p.steps * GRID.cell, blocker: p.blocker };
    const s = this.freeSlot();
    if (s < 0) return { type: 'noslot' };
    v.state = 'exiting'; v.slot = s; this.slots[s] = id;
    for (const [x, z] of pathCells(v)) this.occ[z * GRID.w + x] = id;  // 走り抜けるまで予約
    return { type: 'go', slot: s };
  }
  leftBoard(id) {
    const v = this.vehicles[id]; if (v.left) return; v.left = true;
    for (let i = 0; i < this.occ.length; i++) if (this.occ[i] === id) this.occ[i] = -1;
  }
  canLift() { return this.slots[VIP] < 0 || this.freeSlot() >= 0; }
  lift(id) { // 猫じゃらし：塞がれていても釣り上げて特別スロットへ
    const v = this.vehicles[id];
    if (!v || v.state !== 'board') return null;
    const s = this.slots[VIP] < 0 ? VIP : this.freeSlot();
    if (s < 0) return null;
    v.state = 'exiting'; v.slot = s; this.slots[s] = id; this.leftBoard(id); this.itemsUsed = true;
    return { type: 'go', slot: s };
  }
  arrived(id) { const v = this.vehicles[id]; this.leftBoard(id); v.state = 'parked'; }

  // ---- 乗客 ----
  seatFor(color) {
    for (let s = 0; s < 8; s++) {
      const id = this.slots[s]; if (id < 0) continue;
      const v = this.vehicles[id];
      if (v.state === 'parked' && v.color === color && v.count + v.incoming < v.cap) return v;
    }
    return null;
  }
  update(dt) {
    const K = LOOP.lanes, N = LOOP.N, ev = [];
    const step = LOOP.speed * dt, o0 = this.offset; 
    this.offset = (this.offset + step) % N;
    const crossed = (k, g) => ((((g - (k + o0)) % N) + N) % N) < step;
    const g = LOOP.gateU / LOOP.sp;
    for (let k = 0; k < N; k++) {
      if (crossed(k, g) && this.ring[k] >= 0) {
        const c = this.ring[k], v = this.seatFor(c);
        if (v) { v.incoming += K; this.qi += K; this.ring[k] = -1; for (let lane = 0; lane < K; lane++) ev.push({ type: 'board', id: v.id, color: c, lane, k, u: LOOP.gateU }); }
      }
      for (let s = 0; s < 2; s++) if (crossed(k, LOOP.entry[s] / LOOP.sp) && this.ring[k] < 0 && this.may(s)) { this.ring[k] = this.next(s); ev.push({ type: 'feed', side: s, k }); }
    }
    return ev;
  }
  boarded(id) { const v = this.vehicles[id]; v.incoming--; v.count++; return v.count >= v.cap; }
  depart(id) { this.vehicles[id].state = 'departing'; }
  departed(id) { const v = this.vehicles[id]; v.state = 'gone'; this.slots[v.slot] = -1; }

  // ---- アイテム ----
  addSlot() { if (this.open >= MAX_SLOTS) return false; this.open++; return true; }
  shuffleColors(rnd = Math.random) {
    const board = this.vehicles.filter(v => v.state === 'board');
    const changed = [];
    for (const cap of new Set(board.map(v => v.cap))) {
      const g = board.filter(v => v.cap === cap), cols = g.map(v => v.color);
      for (let i = cols.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [cols[i], cols[j]] = [cols[j], cols[i]]; }
      g.forEach((v, i) => { if (v.color !== cols[i]) changed.push(v.id); v.color = cols[i]; });
    }
    return changed;
  }

  // ---- 判定 ----
  ringCount() { let n = 0; for (const c of this.ring) if (c >= 0) n++; return n; }
  busy() { return this.vehicles.some(v => v.state === 'exiting' || v.state === 'departing' || v.incoming > 0 || (v.state === 'parked' && v.count >= v.cap)); }
  // 失敗＝スロットが満杯で、ループの猫も、これから合流できる猫も、どの待機中の車にも乗れない
  //（＝これ以上どんな操作をしても進めない状態）
  status() {
    if (this.qi >= this.total && this.vehicles.every(v => v.state === 'gone')) return 'clear';
    if (this.busy() || this.freeSlot() >= 0) return 'playing';
    const want = new Set();
    for (let s = 0; s < 8; s++) { const id = this.slots[s]; if (id >= 0) { const v = this.vehicles[id]; if (v.count + v.incoming < v.cap) want.add(v.color); } }
    for (const c of this.ring) if (c >= 0 && want.has(c)) return 'playing';
    const space = LOOP.N - this.ringCount();
    for (const s of [0, 1]) for (let i = 0; i < Math.min(this.left(s), space); i++) if (want.has(this.side[s][this.fed[s] + i])) return 'playing';
    return 'over';
  }
  progress() { return this.total ? this.qi / this.total : 0; }
}

// ---------- 駐車場の形 ----------
export const SHAPES = [
  () => true, (u, v) => u ** 4 + v ** 4 < 1.05, (u, v) => u * u + v * v < 1.12, (u, v) => Math.abs(u) + Math.abs(v) < 1.45,
  (u, v) => u * u + v * v > 0.055, (u, v) => Math.abs(u) > 0.1 || Math.abs(v) < 0.4, (u, v) => Math.abs(v) > 0.09 || Math.abs(u) < 0.45, (u, v) => v > -0.55 || Math.abs(Math.abs(u) - 0.62) < 0.36,
];
function inShape(shape, x, z) { const [a, b] = spin((x + 0.5) * GRID.cell - LOT.hx, (z + 0.5) * GRID.cell - LOT.hz), u = a / LOT.X, v = b / LOT.Z; return Math.abs(u) <= 1 && Math.abs(v) <= 1 && SHAPES[shape](u, v); }

// ---------- 出庫順（取り除くほど有利になるので貪欲法で完全に判定できる） ----------
// deep=いま道があいたばかりの車を続けて選ぶ割合。高いほど、奥の車を掘り出す順になり、手前に「まだいらない車」が残る
export function exitOrder(vs, rnd, deep = 0) {
  const alive = vs.map(() => true), order = []; let was = new Set();
  while (order.length < vs.length) {
    const occ = buildOcc(vs, (v, i) => alive[i]);
    const avail = [];
    vs.forEach((v, i) => { if (alive[i] && scanPath(v, occ, i).clear) avail.push(i); });
    if (!avail.length) return null;
    const fresh = avail.filter((i) => !was.has(i)), from = deep && order.length && fresh.length && rnd() < deep ? fresh : avail; was = new Set(avail);
    const pick = rnd ? [from[Math.floor(rnd() * from.length)]] : avail;
    for (const i of pick) { alive[i] = false; order.push(i); }
  }
  return order;
}

// ---------- 乗客の並び：クリアできる出庫順から作る ----------
export function buildPassengers(vs, order, window, rnd) {
  const q = [], active = [];
  let k = 0;
  while (k < order.length || active.length) {
    while (active.length < window && k < order.length) { const v = vs[order[k++]]; active.push({ v, left: SIZES[v.size].cap / 4 }); }
    const a = active[Math.floor(rnd() * active.length)], n = a.left <= 4 ? a.left : 3; // 同じ色がまとまって来る
    for (let j = 0; j < n; j++) q.push(a.v.color);
    a.left -= n;
    if (!a.left) active.splice(active.indexOf(a), 1);
  }
  const h = Math.ceil(q.length / 2); return [q.slice(0, h), q.slice(h)]; // のりばのすぐ先にある左の列が先に入り、なくなったら右の列
}

// ---------- 難易度 ----------
// 10面で1組。0=息抜き 1=ふつう 2=いそがしい 3=大いそがし
export const jobRank = (n) => (n < 6 ? 0 : [1, 1, 1, 2, 0, 1, 1, 2, 1, 3][(n - 1) % 10]);
export function params(n) {
  const k = jobRank(n), t = Math.min(1, n / 60);
  // span=同じころに呼ばれる色の数。少ないほど、先に出しすぎた車が場所をふさぐ
  return { rank: k, count: n < 4 ? 30 + n * 4 : Math.round(45 + t * 9 + k * 2), colors: n < 4 ? 7 : n < 15 ? 8 : 9, span: n < 3 ? 5 : [4, 3, 3, 3][k], turn: 1, deep: n < 3 ? 0 : [0.5, 0.8, 0.9, 0.9][k], slots: n < 3 ? 5 : k === 3 ? (n > 40 ? 2 : 3) : k === 2 ? (n > 40 ? 3 : 4) : 4, window: [2, 3, 3, 3][k], pL: n < 3 ? 0.08 : 0.14, pM: 0.32, shape: n < 4 ? n - 1 : n % SHAPES.length, hidden: n < 8 ? 0 : 0.08 + k * 0.06 };
}

// ---------- 生成 ----------
export function place(n, seed) {
  const rnd = rng(n * 7919 + 101 + seed * 104729), P = params(n), vs = [], occ = new Int16Array(GRID.w * GRID.h).fill(-1);
  // 中央から外へ、「今なら出られる」車をすき間なく足していく。だから必ず逆の順で全部出られる
  for (let t = 0; t < 700 && vs.length < P.count; t++) {
    let best = null, near = 1e9; // 候補をいくつか試し、いちばん中央に近い所へ。すき間なく詰まる
    for (let c = 0; c < 26; c++) {
      const q = rnd(), size = q < P.pL ? 'L' : q < P.pL + P.pM ? 'M' : 'S'; let gx, gz, dir;
      if (vs.length) {
        const o = vs[Math.floor(rnd() * vs.length)], fo = footprint(o); dir = rnd() < 0.5 ? o.dir : Math.floor(rnd() * 4); const f = footprint({ size, dir }), side = Math.floor(rnd() * 4), a = Math.floor(rnd() * 3) - 1;
        if (side === 0) { gx = o.gx + fo.w; gz = o.gz + a; } else if (side === 1) { gx = o.gx - f.w; gz = o.gz + a; } else if (side === 2) { gz = o.gz + fo.h; gx = o.gx + a; } else { gz = o.gz - f.h; gx = o.gx + a; }
      } else { dir = Math.floor(rnd() * 4); gx = (GRID.w >> 1) - 5 + Math.floor(rnd() * 8); gz = (GRID.h >> 1) - 5 + Math.floor(rnd() * 8); }
      const v = { gx, gz, dir, size }, cs = cellsOf(v); if (cs.some(([x, z]) => !inLot(x, z) || occ[z * GRID.w + x] >= 0 || !inShape(P.shape, x, z)) || !scanPath(v, occ, -2).clear) continue;
      const w = worldOf(v), d = Math.hypot(w.x, w.z) + rnd() * 0.8; if (d < near) [near, best] = [d, v];
    }
    if (!best) continue; vs.push(best); for (const [x, z] of cellsOf(best)) occ[z * GRID.w + x] = vs.length - 1;
  }
  const hue = [...Array(NCOLORS).keys()]; for (let i = hue.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [hue[i], hue[j]] = [hue[j], hue[i]]; }
  // 出る順に、呼ばれる色が少しずつ入れかわっていく。だから、まだ呼ばれていない色の車を出すと、待機場所がつまる
  const order = exitOrder(vs, rnd, P.deep); order.forEach((id, i) => { const lo = Math.floor((i / order.length) * P.colors * P.turn); vs[id].color = hue[(lo + Math.floor(rnd() * P.span)) % P.colors]; });
  vs.forEach((v, i) => { if (rnd() < P.hidden && !scanPath(v, occ, i).clear) v.hidden = true; }); // ？の車は、道があくまで色が分からない
  return { id: n, rank: P.rank, slots: P.slots, vehicles: vs, passengers: buildPassengers(vs, order, P.window, rnd), solution: order };
}

// ---------- 検証：実際にルールどおり遊ばせて最後までクリアできるか ----------
export function verify(stage, policy = 'solution', seed = 1) {
  const g = new Game(stage), order = (stage.solution || []).slice(), pend = [], rnd = rng(seed);
  let t = 0;
  while (t < 3000) {
    t += 0.05;
    for (const e of g.update(0.05)) if (e.type === 'board') pend.push([e.id, t + 0.4]);
    for (let i = pend.length - 1; i >= 0; i--) if (pend[i][1] <= t) { const id = pend[i][0]; pend.splice(i, 1); if (g.boarded(id)) { g.depart(id); g.departed(id); } }
    if (g.freeSlot() >= 0) {
      let id = null;
      const exitable = g.vehicles.filter(v => g.canExit(v.id));
      if (policy === 'solution') { while (order.length && g.vehicles[order[0]].state !== 'board') order.shift(); if (order.length && g.canExit(order[0])) id = order[0]; }
      else if (policy === 'random') { if (exitable.length) id = exitable[Math.floor(rnd() * exitable.length)].id; }
      else { // まわっている数が多い色から出す人
        const many = Array(NCOLORS).fill(0); for (const c of g.ring) if (c >= 0) many[c]++; for (const s of g.slots) if (s >= 0) { const v = g.vehicles[s]; many[v.color] -= v.cap - v.count; } exitable.sort((a, b) => many[b.color] - many[a.color] || rnd() - 0.5); if (exitable.length) id = exitable[0].id;
      }
      if (id != null && g.tap(id).type === 'go') g.arrived(id);
    }
    const st = g.status();
    if (st !== 'playing') return { result: st, time: t, boarded: g.qi, total: g.total };
  }
  return { result: 'timeout', boarded: g.qi, total: g.total };
}

// ---------- ステージ取得 ----------
export const JOBS = SEEDS.length;
export const getJob = (n) => { const b = n <= JOBS ? n : 101 + ((n - 101) % (JOBS - 100)); return { ...place(b, SEEDS[b - 1]), id: n }; };
